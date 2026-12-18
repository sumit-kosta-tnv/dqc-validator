// DQC v3.6 P-03: form rules that read the active reference lists.
//
// The backend and every browser form call these functions with the same list snapshot
// (GET /api/v1/common/intake-lists), so a rule is written once and a new list version changes
// the result without a code change or a package release.
//
// A missing list never passes: the functions answer NOT_EVALUATED, and the caller decides what to
// do (the backend refuses, a form shows that the check could not run).

import type { ReferenceListCollection } from "../types/referenceList.types";
import { CODE_LIST_DEFINITIONS, type CodeListRow } from "./codeListRegistry";
import { compileListPattern, testListPattern } from "./listPatterns";

export interface IntakeListEntry {
  readonly version: string;
  readonly rows: readonly CodeListRow[];
}

// The shape served by GET /api/v1/common/intake-lists and kept by the backend cache.
export interface IntakeListSnapshot {
  readonly revision: number;
  readonly lists: Readonly<Record<string, IntakeListEntry | undefined>>;
  // DQC F2 (A-03): the compact form of ISO_3166_2 sent to browsers instead of the full list:
  // the countries that have at least one subdivision, and the ISO_3166_2 version it was built
  // from. The server builds it from the full list (buildCountriesWithSubdivisions).
  readonly countriesWithSubdivisions?: {
    readonly version: string;
    readonly countries: readonly string[];
  };
}

export type ListRuleStatus = "PASS" | "FAIL" | "NOT_APPLICABLE" | "NOT_EVALUATED";

// Turns the snapshot into the collection the check engine (validate) expects. Each list is
// available under its registry name and, when an existing check uses another name, under that
// name too (for example POSTAL_CODES and "Postal Codes").
export function toValidatorReferenceLists(
  snapshot: IntakeListSnapshot | undefined,
): ReferenceListCollection {
  const out: Record<string, { version: string; data: readonly CodeListRow[] }> =
    Object.create(null);
  if (!snapshot || typeof snapshot !== "object" || !snapshot.lists) return out;
  for (const definition of CODE_LIST_DEFINITIONS) {
    const entry = snapshot.lists[definition.name];
    if (!entry || typeof entry.version !== "string" || !Array.isArray(entry.rows)) continue;
    const list = Object.freeze({ version: entry.version, data: entry.rows });
    out[definition.name] = list;
    if (definition.validatorName) out[definition.validatorName] = list;
  }
  return Object.freeze(out);
}

function entry(
  snapshot: IntakeListSnapshot | undefined,
  name: string,
): IntakeListEntry | undefined {
  const list = snapshot?.lists?.[name];
  return list && Array.isArray(list.rows) ? list : undefined;
}

// One compiled pattern map per rows array, built on first use. Rows from the snapshot are frozen,
// so the map stays correct for as long as the array lives.
const patternCache = new WeakMap<object, Map<string, RegExp | null>>();

function patternsByKey(rows: readonly CodeListRow[], keyColumn: string, patternColumn: string) {
  let map = patternCache.get(rows);
  if (!map) {
    map = new Map();
    for (const row of rows) {
      const key = row[keyColumn];
      const source = row[patternColumn];
      if (!key || !source) continue;
      let regex: RegExp | null;
      try {
        regex = compileListPattern(source);
      } catch {
        // Stored lists were checked when staged. A pattern that still fails is treated as unusable.
        regex = null;
      }
      map.set(key, regex);
    }
    patternCache.set(rows, map);
  }
  return map;
}

// ---- Registration Entity ID (RA No Entity ID, Placeholders, RA Formats) ----

export const ENTITY_ID_ALWAYS = "always";
export const ENTITY_ID_SOMETIMES = "sometimes";
export const ENTITY_ID_NEVER = "never";
export type EntityIdAvailability =
  | typeof ENTITY_ID_ALWAYS
  | typeof ENTITY_ID_SOMETIMES
  | typeof ENTITY_ID_NEVER;

// No registration authority: the form hides the entity ID field for this code.
export const NO_REGISTRATION_AUTHORITY = "RA999999";
// Other registration authority: the entity ID box holds the name of the other register.
export const OTHER_REGISTRATION_AUTHORITY = "RA888888";

export const ENTITY_ID_PROBLEM = Object.freeze({
  MUST_BE_EMPTY: "MUST_BE_EMPTY",
  REQUIRED: "REQUIRED",
  PLACEHOLDER: "PLACEHOLDER",
  PUNCTUATION_ONLY: "PUNCTUATION_ONLY",
  FORMAT: "FORMAT",
} as const);
export type EntityIdProblem = (typeof ENTITY_ID_PROBLEM)[keyof typeof ENTITY_ID_PROBLEM];

// RA_NO_ENTITY_ID lists the registers that never, or only sometimes, issue an entity ID.
// A code that is not listed always has one. Returns undefined when the list is missing.
export function getEntityIdAvailability(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
): EntityIdAvailability | undefined {
  const list = entry(snapshot, "RA_NO_ENTITY_ID");
  if (!list) return undefined;
  const row = list.rows.find((item) => item["RA_Code"] === raCode);
  const value = row?.["EntityID_available"];
  return value === ENTITY_ID_NEVER || value === ENTITY_ID_SOMETIMES ? value : ENTITY_ID_ALWAYS;
}

const normalizePlaceholder = (value: unknown) =>
  String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

const placeholderCache = new WeakMap<object, { all: Set<string>; otherLegalForm: Set<string> }>();

// Placeholders: every row applies to the registration entity ID; only rows marked "yes" in
// Applicable_for_OtherLegalForm apply to the other legal form text. Comparison ignores case and
// repeated or surrounding spaces. Returns undefined when the list is missing.
export function isPlaceholderValue(
  snapshot: IntakeListSnapshot | undefined,
  value: unknown,
  // "address": DQC F2 (A-06, C000440). Every row applies, as for the registration entity ID.
  // "successorName": DQC F5 (N-01, C000462). Every row applies; the OtherLegalForm flag is only
  // for the legal form text.
  field: "registrationEntityId" | "otherLegalForm" | "address" | "successorName",
): boolean | undefined {
  const list = entry(snapshot, "PLACEHOLDERS");
  if (!list) return undefined;
  let sets = placeholderCache.get(list.rows);
  if (!sets) {
    sets = { all: new Set(), otherLegalForm: new Set() };
    for (const row of list.rows) {
      const text = normalizePlaceholder(row["Placeholders"]);
      if (!text) continue;
      sets.all.add(text);
      if (row["Applicable_for_OtherLegalForm"] === "yes") sets.otherLegalForm.add(text);
    }
    placeholderCache.set(list.rows, sets);
  }
  const normalized = normalizePlaceholder(value);
  return (field === "otherLegalForm" ? sets.otherLegalForm : sets.all).has(normalized);
}

const PUNCTUATION_ONLY = /^[\p{P}\p{S}\s]+$/u;
export const isPunctuationOnly = (value: unknown) => PUNCTUATION_ONLY.test(String(value ?? ""));

// RA Formats: the format of the entity ID for one register. NOT_APPLICABLE when the register has
// no format in the list; NOT_EVALUATED when the list is missing or the pattern is unusable.
export function checkEntityIdFormat(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
  value: string,
): ListRuleStatus {
  const list = entry(snapshot, "RA_FORMATS");
  if (!list) return "NOT_EVALUATED";
  const patterns = patternsByKey(list.rows, "registration_authority", "regex");
  if (!patterns.has(raCode)) return "NOT_APPLICABLE";
  const regex = patterns.get(raCode);
  if (!regex) return "NOT_EVALUATED";
  const result = testListPattern(regex, value);
  if (result === undefined) return "FAIL";
  return result ? "PASS" : "FAIL";
}

// The compiled RA_FORMATS pattern of a register (compiled once per list version). undefined: the
// list is missing; "NOT_LISTED": the register has no format; null: the pattern is unusable.
export function entityIdFormatPattern(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
): RegExp | null | "NOT_LISTED" | undefined {
  const list = entry(snapshot, "RA_FORMATS");
  if (!list) return undefined;
  const patterns = patternsByKey(list.rows, "registration_authority", "regex");
  if (!patterns.has(raCode)) return "NOT_LISTED";
  return patterns.get(raCode) ?? null;
}

export interface EntityIdCheck {
  readonly status: ListRuleStatus;
  readonly problem?: EntityIdProblem;
  readonly availability?: EntityIdAvailability;
  // The list versions the answer is based on.
  readonly listVersions: Readonly<Record<string, string>>;
}

function versionsOf(snapshot: IntakeListSnapshot | undefined, names: readonly string[]) {
  const versions: Record<string, string> = {};
  for (const name of names) {
    const list = entry(snapshot, name);
    if (list) versions[name] = list.version;
  }
  return Object.freeze(versions);
}

// The registration entity ID rules (GLEIF C000350 / C000375 and the placeholder check), the same
// rules the forms used before with a bundled list:
// - RA999999: no check. RA888888: a value is required and is not checked as an ID.
// - "never": the value must be empty. "sometimes": optional. Not listed: required.
// - An entered value must not be a placeholder, punctuation only, or break the RA's format.
export function checkRegistrationEntityId(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
  value: unknown,
): EntityIdCheck {
  const listVersions = versionsOf(snapshot, ["RA_NO_ENTITY_ID", "PLACEHOLDERS", "RA_FORMATS"]);
  const text = String(value ?? "");
  const entered = text.trim() !== "";
  if (raCode === NO_REGISTRATION_AUTHORITY) return { status: "NOT_APPLICABLE", listVersions };
  if (raCode === OTHER_REGISTRATION_AUTHORITY) {
    return entered
      ? { status: "PASS", listVersions }
      : { status: "FAIL", problem: ENTITY_ID_PROBLEM.REQUIRED, listVersions };
  }
  const availability = getEntityIdAvailability(snapshot, raCode);
  if (!availability) return { status: "NOT_EVALUATED", listVersions };
  if (availability === ENTITY_ID_NEVER) {
    return entered
      ? { status: "FAIL", problem: ENTITY_ID_PROBLEM.MUST_BE_EMPTY, availability, listVersions }
      : { status: "PASS", availability, listVersions };
  }
  if (!entered) {
    return availability === ENTITY_ID_SOMETIMES
      ? { status: "NOT_APPLICABLE", availability, listVersions }
      : { status: "FAIL", problem: ENTITY_ID_PROBLEM.REQUIRED, availability, listVersions };
  }
  const placeholder = isPlaceholderValue(snapshot, text, "registrationEntityId");
  if (placeholder === undefined) return { status: "NOT_EVALUATED", availability, listVersions };
  if (placeholder)
    return { status: "FAIL", problem: ENTITY_ID_PROBLEM.PLACEHOLDER, availability, listVersions };
  if (isPunctuationOnly(text)) {
    return {
      status: "FAIL",
      problem: ENTITY_ID_PROBLEM.PUNCTUATION_ONLY,
      availability,
      listVersions,
    };
  }
  const format = checkEntityIdFormat(snapshot, raCode, text);
  if (format === "FAIL")
    return { status: "FAIL", problem: ENTITY_ID_PROBLEM.FORMAT, availability, listVersions };
  if (format === "NOT_EVALUATED") return { status: "NOT_EVALUATED", availability, listVersions };
  return { status: "PASS", availability, listVersions };
}

// Is the RA code in the Other Validation Authority Only list (C000528)?
// ---- DQC F3 (E-06, E-07, E-08) ----

const raSetCache = new WeakMap<readonly CodeListRow[], ReadonlySet<string>>();
function codeSet(rows: readonly CodeListRow[], column: string): ReadonlySet<string> {
  let set = raSetCache.get(rows);
  if (!set) {
    set = new Set(rows.map((row) => row[column]).filter((code): code is string => !!code));
    raSetCache.set(rows, set);
  }
  return set;
}

// E-06: whether a register code is on the active GLEIF RA list (RA_LIST). undefined: the list is
// missing (never read as "not current"). The list has no retirement or replacement column, so a
// code that is not listed is simply "not current"; no replacement is ever guessed.
export function isCurrentRaCode(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
): boolean | undefined {
  const list = entry(snapshot, "RA_LIST");
  if (!list) return undefined;
  return codeSet(list.rows, "ra_code").has(raCode);
}

// E-08: does a registration number belong to a registration that cannot get an LEI?
// - undefined: INELIGIBLE_RA_FORMATS is missing;
// - NOT_LISTED: the register has no ineligible pattern;
// - UNUSABLE: the stored pattern cannot be used (never read as "eligible");
// - MATCH / NO_MATCH: the whole value matches (or not) the register's pattern. The value is used
//   exactly as it will be stored: no case change, nothing removed.
export type IneligibleCheck =
  | { readonly status: "NOT_LISTED" }
  | { readonly status: "UNUSABLE" }
  | { readonly status: "NO_MATCH" }
  | { readonly status: "MATCH"; readonly messageKey?: string };
export function checkIneligibleEntityId(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
  value: string,
): IneligibleCheck | undefined {
  const list = entry(snapshot, "INELIGIBLE_RA_FORMATS");
  if (!list) return undefined;
  const patterns = patternsByKey(list.rows, "registration_authority", "regex");
  if (!patterns.has(raCode)) return { status: "NOT_LISTED" };
  const regex = patterns.get(raCode);
  if (!regex) return { status: "UNUSABLE" };
  const result = testListPattern(regex, value);
  // Too long to test: such a value is no registration number of the listed forms.
  if (!result) return { status: "NO_MATCH" };
  const messageKey = INELIGIBLE_MESSAGE_KEYS[raCode];
  return messageKey ? { status: "MATCH", messageKey } : { status: "MATCH" };
}

// DQC F3 (E-08): a more specific message for a register whose ineligible forms are known. This
// only picks the wording; whether a number is ineligible comes from the INELIGIBLE_RA_FORMATS
// list alone. A register without an entry here gets the generic message
// "intake.entityId.ineligible", so a new list row needs no code change.
const INELIGIBLE_MESSAGE_KEYS: Readonly<Record<string, string>> = Object.freeze(
  Object.assign(Object.create(null) as Record<string, string>, {
    RA000603: "intake.entityId.ineligibleFlorida",
  }),
);

// E-06 / E-07: which register codes a form may offer for one role. The backend still checks
// every save; this only keeps the lists honest.
// - REGISTRATION_AUTHORITY and VALIDATION_AUTHORITY: OTHER_VALIDATION_AUTHORITY_ONLY codes are
//   left out (E-07). Without that list nothing is left out and `reason` says so.
// - OTHER_VALIDATION_AUTHORITY: RA999999 is left out, codes not on RA_LIST are left out when
//   RA_LIST is available (E-06), and `exclude` (codes already chosen in other rows) is left out.
//   OVA-only codes stay: they are exactly the registers meant for this role.
export type AuthorityRole =
  | "REGISTRATION_AUTHORITY"
  | "VALIDATION_AUTHORITY"
  | "OTHER_VALIDATION_AUTHORITY";
export interface AuthorityOptionsResult<T> {
  readonly options: T[];
  readonly removed: string[];
  readonly reason: "FILTERED" | "OVA_LIST_UNAVAILABLE" | "RA_LIST_UNAVAILABLE";
}
export function filterAuthorityOptions<T>(
  snapshot: IntakeListSnapshot | undefined,
  role: AuthorityRole,
  options: readonly T[],
  codeOf: (option: T) => string,
  exclude: readonly string[] = [],
): AuthorityOptionsResult<T> {
  const removed: string[] = [];
  const keep = (option: T, drop: boolean) => {
    if (drop) removed.push(codeOf(option));
    return !drop;
  };
  if (role !== "OTHER_VALIDATION_AUTHORITY") {
    const list = entry(snapshot, "OTHER_VALIDATION_AUTHORITY_ONLY");
    if (!list) return { options: [...options], removed, reason: "OVA_LIST_UNAVAILABLE" };
    const only = codeSet(list.rows, "ra_code");
    return {
      options: options.filter((option) => keep(option, only.has(codeOf(option)))),
      removed,
      reason: "FILTERED",
    };
  }
  const raList = entry(snapshot, "RA_LIST");
  const current = raList ? codeSet(raList.rows, "ra_code") : undefined;
  // RA777777 and RA888888 rows name a register in text, so they may repeat (E-05 checks them).
  const named = (code: string) => code === "RA777777" || code === "RA888888";
  const chosen = new Set(exclude.filter((code) => !named(code)));
  const filtered = options.filter((option) => {
    const code = codeOf(option);
    return keep(
      option,
      code === NO_REGISTRATION_AUTHORITY ||
        chosen.has(code) ||
        (current !== undefined && !named(code) && !current.has(code)),
    );
  });
  return {
    options: filtered,
    removed,
    reason: current ? "FILTERED" : "RA_LIST_UNAVAILABLE",
  };
}

// Returns undefined when the list is missing. An empty list is a valid answer (false).
export function isOtherValidationAuthorityOnly(
  snapshot: IntakeListSnapshot | undefined,
  raCode: string,
): boolean | undefined {
  const list = entry(snapshot, "OTHER_VALIDATION_AUTHORITY_ONLY");
  if (!list) return undefined;
  return list.rows.some((row) => row["ra_code"] === raCode);
}
