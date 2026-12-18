// DQC v3.6 A-03 and A-04 (F2): region (ISO 3166-2 subdivision) data for the intake rules.
//
// - The active ISO_3166_2 list is the only source of subdivision codes. The server has the full
//   list. The browser gets only `countriesWithSubdivisions` (the countries that have at least one
//   subdivision), so it can tell whether a region is required or must be hidden without
//   downloading thousands of rows. Region codes are checked against the full list on the server.
// - The active REGION_LEVELS list says which subdivision types (and single codes) GLEIF expects
//   for a country (our reading of GLEIF's Region Code Helper). A row is only a proposal until
//   compliance approves it (approved = "true"); see backend/Docs/dqc-f2-region-level-mapping.md.
// - A missing list is never read as "no subdivisions" or "no restriction": the answer is
//   undefined and the rules report NOT_EVALUATED.
//
// Pure functions. Indexes are built once per list version (the rows array is the cache key).

import type { IntakeListSnapshot } from "../referenceLists/referenceRules";

export interface Subdivision {
  readonly code: string;
  readonly country: string;
  readonly name: string;
  readonly type: string;
  readonly parent: string;
}

interface SubdivisionIndex {
  readonly version: string;
  readonly byCode: ReadonlyMap<string, Subdivision>;
  readonly byCountry: ReadonlyMap<string, readonly Subdivision[]>;
}

export interface SubdivisionCountries {
  readonly version: string;
  readonly countries: ReadonlySet<string>;
}

// GLEIF checks C000524 to C000526 do not require a region for Israel and Russia. STVR 2.7 still
// lists it as mandatory, so the form asks for it with a warning (REGION_RECOMMENDED).
export const REGION_RECOMMENDED_COUNTRIES: readonly string[] = Object.freeze(["IL", "RU"]);

const COUNTRY = /^[A-Z]{2}$/;
const SUBDIVISION = /^[A-Z]{2}-[A-Z0-9]{1,3}$/;
// The compact browser form has at most one entry per country.
export const MAX_SUBDIVISION_COUNTRIES = 300;

const cell = (row: Readonly<Record<string, string>>, name: string) =>
  typeof row[name] === "string" ? row[name].trim() : "";

const indexCache = new WeakMap<object, SubdivisionIndex>();

// The full ISO_3166_2 list, indexed by code and by country. Undefined when the list is missing.
export function subdivisionIndex(
  lists: IntakeListSnapshot | undefined,
): SubdivisionIndex | undefined {
  const list = lists?.lists?.["ISO_3166_2"];
  if (!list || !Array.isArray(list.rows)) return undefined;
  const cached = indexCache.get(list.rows);
  if (cached) return cached;
  const byCode = new Map<string, Subdivision>();
  const byCountry = new Map<string, Subdivision[]>();
  for (const row of list.rows) {
    const code = cell(row, "code");
    const country = cell(row, "country_code");
    // The list validator already refuses such rows; they are skipped here as a second guard.
    if (!SUBDIVISION.test(code) || !COUNTRY.test(country) || !code.startsWith(`${country}-`))
      continue;
    if (byCode.has(code)) continue;
    const item: Subdivision = Object.freeze({
      code,
      country,
      name: cell(row, "name"),
      type: cell(row, "subdivision_type"),
      parent: cell(row, "parent_code"),
    });
    byCode.set(code, item);
    const items = byCountry.get(country);
    if (items) items.push(item);
    else byCountry.set(country, [item]);
  }
  for (const items of byCountry.values()) items.sort((a, b) => (a.code < b.code ? -1 : 1));
  const index: SubdivisionIndex = { version: list.version, byCode, byCountry };
  indexCache.set(list.rows, index);
  return index;
}

const compactCache = new WeakMap<object, SubdivisionCountries | null>();

// The countries that have subdivisions: from the full list when it is there (server), otherwise
// from the compact `countriesWithSubdivisions` the browser receives. Undefined when neither is
// usable. A malformed compact entry makes the whole compact form unusable (never half used).
export function subdivisionCountries(
  lists: IntakeListSnapshot | undefined,
): SubdivisionCountries | undefined {
  const index = subdivisionIndex(lists);
  if (index) return { version: index.version, countries: new Set(index.byCountry.keys()) };
  const compact = lists?.countriesWithSubdivisions;
  if (!compact || typeof compact !== "object") return undefined;
  const cached = compactCache.get(compact);
  if (cached !== undefined) return cached ?? undefined;
  const { version, countries } = compact;
  const usable =
    typeof version === "string" &&
    version.length > 0 &&
    Array.isArray(countries) &&
    countries.length <= MAX_SUBDIVISION_COUNTRIES &&
    countries.every((code) => typeof code === "string" && COUNTRY.test(code));
  const result = usable ? { version, countries: new Set(countries) } : null;
  compactCache.set(compact, result);
  return result ?? undefined;
}

// The compact form the server sends to browsers. Built from the full list only.
export function buildCountriesWithSubdivisions(
  lists: IntakeListSnapshot | undefined,
): { readonly version: string; readonly countries: readonly string[] } | undefined {
  const index = subdivisionIndex(lists);
  if (!index) return undefined;
  return { version: index.version, countries: [...index.byCountry.keys()].sort() };
}

export type RegionRequirement = "REQUIRED" | "RECOMMENDED" | "NOT_EXPECTED";

// A-03: what the region of an address in this country must be. Undefined when the subdivision
// data is not available (never read as "no subdivisions").
export function regionRequirement(
  lists: IntakeListSnapshot | undefined,
  country: string,
): RegionRequirement | undefined {
  const known = subdivisionCountries(lists);
  if (!known) return undefined;
  if (!known.countries.has(country)) return "NOT_EXPECTED";
  return REGION_RECOMMENDED_COUNTRIES.includes(country) ? "RECOMMENDED" : "REQUIRED";
}

export interface RegionLevelConfig {
  readonly country: string;
  // Subdivision types as written in the ISO list, compared without case.
  readonly allowedTypes: readonly string[];
  // Single codes allowed whatever their type (for example a capital district).
  readonly allowedCodes: readonly string[];
  readonly helperText: string;
  // Compliance approval of this country's reading. Only an approved row can make REGION_LEVEL
  // a hard stop.
  readonly approved: boolean;
}

const levelCache = new WeakMap<object, Map<string, RegionLevelConfig>>();
const splitList = (value: string) =>
  value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

// A-04: the expected level for a country. null: the country has no row (no restriction is
// invented). undefined: the REGION_LEVELS list is not available.
export function regionLevelConfig(
  lists: IntakeListSnapshot | undefined,
  country: string,
): RegionLevelConfig | null | undefined {
  const list = lists?.lists?.["REGION_LEVELS"];
  if (!list || !Array.isArray(list.rows)) return undefined;
  let map = levelCache.get(list.rows);
  if (!map) {
    map = new Map();
    for (const row of list.rows) {
      const code = cell(row, "country");
      if (!COUNTRY.test(code) || map.has(code)) continue;
      map.set(
        code,
        Object.freeze({
          country: code,
          allowedTypes: Object.freeze(splitList(cell(row, "allowedTypes"))),
          allowedCodes: Object.freeze(splitList(cell(row, "allowedCodes"))),
          helperText: cell(row, "helperText"),
          approved: cell(row, "approved") === "true",
        }),
      );
    }
    levelCache.set(list.rows, map);
  }
  return map.get(country) ?? null;
}

export function regionLevelsVersion(lists: IntakeListSnapshot | undefined): string | undefined {
  const list = lists?.lists?.["REGION_LEVELS"];
  return list && Array.isArray(list.rows) ? list.version : undefined;
}

// True when the subdivision is at a level the configuration allows.
export function isExpectedRegionLevel(
  config: RegionLevelConfig,
  item: { readonly code: string; readonly type?: string | null },
): boolean {
  if (config.allowedCodes.includes(item.code)) return true;
  const type = (item.type ?? "").trim().toLowerCase();
  return type.length > 0 && config.allowedTypes.some((allowed) => allowed.toLowerCase() === type);
}

// An example of an allowed code, taken from the active list (never invented): first an allowed
// subdivision inside the given one (IT-25 Lombardia -> a province of Lombardy), otherwise the
// first allowed subdivision of the country. Undefined when none exists.
export function regionLevelExample(
  lists: IntakeListSnapshot | undefined,
  config: RegionLevelConfig,
  region: string,
): string | undefined {
  const items = subdivisionIndex(lists)?.byCountry.get(config.country) ?? [];
  const allowed = items.filter((item) => isExpectedRegionLevel(config, item));
  return (allowed.find((item) => item.parent === region) ?? allowed[0])?.code;
}

export type RegionOptionsReason =
  | "EXPECTED"
  | "ALL_REQUESTED"
  | "NO_MAPPING"
  | "MAPPING_MATCHES_NONE"
  | "LEVELS_UNAVAILABLE";

export interface RegionOptionsResult<T> {
  readonly options: readonly T[];
  // True when only the expected levels are returned.
  readonly filtered: boolean;
  readonly reason: RegionOptionsReason;
  readonly expectedTypes: readonly string[];
  readonly approved: boolean | null;
  readonly levelsVersion: string | null;
}

// A-04 rule 1: the region options for a form. "expected" keeps only the levels the active
// REGION_LEVELS row allows; "all" (staff review) keeps every option. The filter never returns an
// empty list by mistake: with no row, no usable list, or a row that matches no option, every
// option is returned and the reason says why, so the missing mapping can be reported.
export function filterRegionOptions<
  T extends { readonly code: string; readonly type?: string | null },
>(
  lists: IntakeListSnapshot | undefined,
  country: string,
  options: readonly T[],
  level: "expected" | "all",
): RegionOptionsResult<T> {
  const config = regionLevelConfig(lists, country);
  const base = {
    expectedTypes: config ? config.allowedTypes : [],
    approved: config ? config.approved : null,
    levelsVersion: regionLevelsVersion(lists) ?? null,
  };
  if (level === "all") return { ...base, options, filtered: false, reason: "ALL_REQUESTED" };
  if (config === undefined)
    return { ...base, options, filtered: false, reason: "LEVELS_UNAVAILABLE" };
  if (config === null) return { ...base, options, filtered: false, reason: "NO_MAPPING" };
  const kept = options.filter((item) => isExpectedRegionLevel(config, item));
  if (!kept.length) return { ...base, options, filtered: false, reason: "MAPPING_MATCHES_NONE" };
  return { ...base, options: kept, filtered: true, reason: "EXPECTED" };
}
