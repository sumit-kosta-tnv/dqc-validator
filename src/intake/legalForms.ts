// DQC v3.6 F4: legal form helpers for L-01 (free text that is a listed legal form) and L-03
// (legal form that fits a UK or Indian register number). Pure functions: the reference data comes
// in as arguments, nothing is fetched or stored. Comparison values are never stored or shown
// instead of what the person typed.

import { compileListPattern, testListPattern } from "../referenceLists/listPatterns";
import type { IntakeListSnapshot } from "../referenceLists/referenceRules";
import { gleifNormalized } from "./normalise";

// ------------------------------------------------------------------------------- comparison

// L-01 comparison value: the GLEIF $NORMALIZED value (no spaces, punctuation or symbols; capital
// letters) without accents. Composed and decomposed input give the same result.
export function foldLegalForm(value: unknown): string {
  return gleifNormalized(value).normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
}

// "GmbH;GesmbH" -> ["GmbH", "GesmbH"]. Empty entries are left out. The stored value is kept as it
// is; only this list is used for comparison.
export function parseAbbreviations(value: unknown): string[] {
  if (typeof value !== "string" || !value) return [];
  return value
    .slice(0, 2000)
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

// exact: the abbreviation must be typed exactly as listed (only surrounding spaces are ignored).
// folded (default): case, spaces, punctuation and accents are ignored. Folded is stricter than
// the GLEIF check C000283, which compares abbreviations exactly. Any other value counts as
// folded, so a broken setting never relaxes the rule.
export type LegalFormAbbreviationMode = "exact" | "folded";
export function effectiveAbbreviationMode(value: unknown): LegalFormAbbreviationMode {
  return value === "exact" ? "exact" : "folded";
}

// ------------------------------------------------------------------------------- legal forms

// One legal form row. Two shapes are accepted: the ELF_LIST reference list (server) and the
// LegalFormCode rows of the legal form endpoint (browser).
export interface LegalFormEntry {
  readonly code: string;
  // The jurisdiction the row belongs to: a country ("DE") or a subdivision ("US-DE").
  readonly jurisdiction: string;
  readonly active: boolean;
  readonly localName: string;
  readonly transliteratedName: string;
  readonly localAbbreviations: readonly string[];
  readonly transliteratedAbbreviations: readonly string[];
}

const ELF_CODE = /^[A-Z0-9]{4}$/;
const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function entryFromRow(row: Readonly<Record<string, unknown>>): LegalFormEntry | undefined {
  const code = str(row["ELF_code"]);
  if (!ELF_CODE.test(code)) return undefined;
  const subdivision = str(row["Country sub-division code (ISO 3166-2)"]);
  const jurisdiction = (
    subdivision ||
    str(row["jurisdiction_code"]) ||
    str(row["country"])
  ).toUpperCase();
  const status = str(row["ELF Status ACTV/INAC"]) || str(row["elf_code_status"]) || "ACTV";
  return {
    code,
    jurisdiction,
    active: status === "ACTV" && row["isEnabled"] !== false,
    localName: str(row["entity_legal_form_name"]),
    transliteratedName: str(row["entity_legal_form_transliterated_name"]),
    localAbbreviations: parseAbbreviations(
      row["Abbreviations Local language"] ?? row["abbreviations_local_language"],
    ),
    transliteratedAbbreviations: parseAbbreviations(
      row["Abbreviations transliterated"] ?? row["abbreviations_transliterated"],
    ),
  };
}

// The legal forms of one jurisdiction, prepared once per rows array.
export interface LegalFormIndex {
  readonly entries: readonly LegalFormEntry[];
  // Every ELF code of the rows (any status). Complete only when built from the full ELF_LIST.
  readonly codes: ReadonlySet<string>;
  // True when the rows are the whole ELF list, so code membership is complete.
  readonly complete: boolean;
}

const indexCache = new WeakMap<object, LegalFormIndex>();

export function legalFormIndex(
  rows: readonly Readonly<Record<string, unknown>>[],
  complete: boolean,
): LegalFormIndex {
  const cached = indexCache.get(rows);
  if (cached && cached.complete === complete) return cached;
  const entries: LegalFormEntry[] = [];
  for (const row of rows.slice(0, 25000)) {
    if (!row || typeof row !== "object") continue;
    const entry = entryFromRow(row);
    if (entry) entries.push(entry);
  }
  const index = Object.freeze({
    entries: Object.freeze(entries),
    codes: new Set(entries.map((entry) => entry.code)),
    complete,
  });
  indexCache.set(rows, index);
  return index;
}

// The country part of a jurisdiction: "US-DE" -> "US".
export function countryPart(jurisdiction: unknown): string {
  return str(jurisdiction).toUpperCase().split("-")[0] ?? "";
}

// L-01 scope: active legal forms of the jurisdiction itself and of its country (for US-DE: the
// US-DE rows and the US rows; never the rows of another US state).
export function applicableLegalForms(
  index: LegalFormIndex,
  jurisdiction: unknown,
): LegalFormEntry[] {
  const own = str(jurisdiction).toUpperCase();
  if (!own) return [];
  const country = countryPart(own);
  return index.entries.filter(
    (entry) => entry.active && (entry.jurisdiction === own || entry.jurisdiction === country),
  );
}

export type LegalFormMatchType =
  | "SPECIAL_CODE"
  | "ELF_CODE"
  | "LOCAL_NAME"
  | "TRANSLITERATED_NAME"
  | "LOCAL_ABBREVIATION"
  | "TRANSLITERATED_ABBREVIATION";

export interface LegalFormTextMatch {
  readonly matchType: LegalFormMatchType;
  // Codes the person can choose instead (active and of this jurisdiction). May be empty: a code
  // that is retired or of another jurisdiction is never offered.
  readonly codes: readonly string[];
  readonly names: readonly string[];
}

export type LegalFormTextResult =
  | { readonly status: "NO_MATCH" }
  | { readonly status: "MATCH"; readonly match: LegalFormTextMatch }
  // The text has the shape of an ELF code, but code membership cannot be checked completely
  // (only the jurisdiction's rows are known, as in the browser). The server decides.
  | { readonly status: "UNKNOWN_CODE" };

const SPECIAL = new Set(["8888", "9999"]);

function unique(values: readonly string[]) {
  return [...new Set(values)];
}

// L-01: does the free legal form text name a listed legal form? Whole values only: "GmbH & Co.
// Familien-KG" does not match the abbreviation "GmbH".
export function findListedLegalForm(
  value: unknown,
  jurisdiction: unknown,
  index: LegalFormIndex,
  mode: LegalFormAbbreviationMode = "folded",
): LegalFormTextResult {
  const raw = str(value).slice(0, 2000);
  const folded = foldLegalForm(raw);
  if (!folded) return { status: "NO_MATCH" };
  if (SPECIAL.has(folded))
    return { status: "MATCH", match: { matchType: "SPECIAL_CODE", codes: [], names: [] } };

  const scope = applicableLegalForms(index, jurisdiction);
  const choose = (entries: readonly LegalFormEntry[], matchType: LegalFormMatchType) => ({
    status: "MATCH" as const,
    match: {
      matchType,
      codes: unique(entries.map((entry) => entry.code)).sort(),
      names: unique(entries.map((entry) => entry.localName || entry.transliteratedName)),
    },
  });

  // ELF code: any code on the list, whatever its status (C000283 has no status condition here).
  const codeShaped = ELF_CODE.test(folded);
  if (codeShaped && index.codes.has(folded))
    return choose(
      scope.filter((entry) => entry.code === folded),
      "ELF_CODE",
    );

  const byName = (pick: (entry: LegalFormEntry) => string) =>
    scope.filter((entry) => {
      const name = pick(entry);
      return name !== "" && foldLegalForm(name) === folded;
    });
  const local = byName((entry) => entry.localName);
  if (local.length) return choose(local, "LOCAL_NAME");
  const transliterated = byName((entry) => entry.transliteratedName);
  if (transliterated.length) return choose(transliterated, "TRANSLITERATED_NAME");

  const same = (abbreviation: string) =>
    mode === "exact" ? abbreviation === raw : foldLegalForm(abbreviation) === folded;
  const localAbbreviation = scope.filter((entry) => entry.localAbbreviations.some(same));
  if (localAbbreviation.length) return choose(localAbbreviation, "LOCAL_ABBREVIATION");
  const transliteratedAbbreviation = scope.filter((entry) =>
    entry.transliteratedAbbreviations.some(same),
  );
  if (transliteratedAbbreviation.length)
    return choose(transliteratedAbbreviation, "TRANSLITERATED_ABBREVIATION");
  // A code-like text that is not among the known codes: only a complete list can say "no".
  return codeShaped && !index.complete ? { status: "UNKNOWN_CODE" } : { status: "NO_MATCH" };
}

// ------------------------------------------------------------------- L-03 number -> legal form

interface EntityIdPattern {
  readonly id: string;
  readonly country: string;
  readonly elf: string;
  readonly description: string;
  readonly regex: RegExp | null;
}

const patternCache = new WeakMap<object, readonly EntityIdPattern[]>();

// Every row is kept: two rows may have the same pattern and different codes (LP/NL/SL -> 4HTX
// and ID30), so nothing is keyed by pattern.
function entityIdPatterns(rows: readonly Readonly<Record<string, unknown>>[]) {
  let patterns = patternCache.get(rows);
  if (!patterns) {
    patterns = rows.slice(0, 2000).map((row) => {
      let regex: RegExp | null = null;
      try {
        regex = compileListPattern(str(row["regex_pattern"]));
      } catch {
        regex = null;
      }
      return Object.freeze({
        id: str(row["ID"]),
        country: str(row["country_code"]).toUpperCase(),
        elf: str(row["elf"]),
        description: str(row["description"]),
        regex,
      });
    });
    patternCache.set(rows, patterns);
  }
  return patterns;
}

export type AllowedLegalForms =
  | { readonly status: "MISSING_INPUT" }
  | { readonly status: "NOT_IN_SCOPE" }
  | { readonly status: "NO_MATCH" }
  | { readonly status: "UNAVAILABLE"; readonly reason: string }
  | {
      readonly status: "MATCH";
      readonly codes: readonly string[];
      readonly names: readonly string[];
      readonly rowIds: readonly string[];
      readonly listVersion: string;
    };

// L-03: the legal forms that fit a registration number, from the active ELF_ENTITY_ID_REGEX list.
// Uses the country part of the legal jurisdiction (never an address country). The number is
// tested exactly as it will be stored: no case change, nothing removed.
export function getAllowedLegalFormsForEntityId(
  legalJurisdiction: unknown,
  registrationEntityId: unknown,
  snapshot: IntakeListSnapshot | undefined,
): AllowedLegalForms {
  const country = countryPart(legalJurisdiction);
  const value = typeof registrationEntityId === "string" ? registrationEntityId : "";
  if (!country || value.trim() === "") return { status: "MISSING_INPUT" };
  const list = snapshot?.lists?.["ELF_ENTITY_ID_REGEX"];
  if (!list || !Array.isArray(list.rows))
    return {
      status: "UNAVAILABLE",
      reason: "Reference list ELF_ENTITY_ID_REGEX is not available.",
    };
  const rows = entityIdPatterns(list.rows).filter((row) => row.country === country);
  if (!rows.length) return { status: "NOT_IN_SCOPE" };
  if (rows.some((row) => !row.regex || !ELF_CODE.test(row.elf)))
    return {
      status: "UNAVAILABLE",
      reason: `A row of ELF_ENTITY_ID_REGEX for ${country} cannot be used.`,
    };
  const matching = rows.filter((row) => testListPattern(row.regex as RegExp, value) === true);
  if (!matching.length) return { status: "NO_MATCH" };
  return {
    status: "MATCH",
    codes: unique(matching.map((row) => row.elf)).sort(),
    names: unique(matching.map((row) => row.description).filter(Boolean)),
    rowIds: matching.map((row) => row.id),
    listVersion: list.version,
  };
}

// ---------------------------------------------------------------- form guidance (browser/staff)

export interface LegalFormGuidance<O extends { readonly value: string }> {
  // MATCH: the number fits these legal forms only. Otherwise the normal options stay.
  readonly status: AllowedLegalForms["status"];
  readonly allowedCodes: readonly string[];
  // The code to put in an EMPTY legal form field (exactly one allowed and selectable code).
  readonly preselect?: string;
  // The options to show: only the allowed ones when the number fits a pattern; the current
  // value is always kept so a wrong stored choice stays visible.
  readonly options: readonly O[];
  // Allowed codes that are not among the selectable options (retired, missing from the ELF list,
  // or of another jurisdiction). A reference-list problem to report; never offered.
  readonly unavailableCodes: readonly string[];
  readonly messageKey?:
    | "intake.legalForm.entityIdSingleChoice"
    | "intake.legalForm.entityIdMultipleChoices";
  readonly params?: Readonly<Record<string, string>>;
}

// What the legal form field should offer for a register number. Never changes a value that is
// already selected; the caller applies `preselect` only when the field is empty.
export function legalFormGuidance<O extends { readonly value: string }>(
  legalJurisdiction: unknown,
  registrationEntityId: unknown,
  currentElf: unknown,
  options: readonly O[],
  snapshot: IntakeListSnapshot | undefined,
): LegalFormGuidance<O> {
  const allowed = getAllowedLegalFormsForEntityId(
    legalJurisdiction,
    registrationEntityId,
    snapshot,
  );
  if (allowed.status !== "MATCH")
    return { status: allowed.status, allowedCodes: [], options, unavailableCodes: [] };
  const current = str(currentElf);
  const offered = new Set(options.map((option) => option.value));
  const selectable = allowed.codes.filter((code) => offered.has(code));
  const unavailableCodes = allowed.codes.filter((code) => !offered.has(code));
  const keep = new Set([...selectable, ...(current ? [current] : [])]);
  // Only when the list names exactly one legal form; when it names two (one of them missing from
  // the options), the person still chooses.
  const preselect =
    !current && allowed.codes.length === 1 && selectable.length === 1 ? selectable[0] : undefined;
  return {
    status: "MATCH",
    allowedCodes: allowed.codes,
    options: options.filter((option) => keep.has(option.value)),
    unavailableCodes,
    ...(preselect ? { preselect } : {}),
    messageKey:
      allowed.codes.length === 1
        ? "intake.legalForm.entityIdSingleChoice"
        : "intake.legalForm.entityIdMultipleChoices",
    params: { codes: allowed.codes.join(", "), names: allowed.names.join("; ") },
  };
}
