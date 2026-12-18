// DQC v3.6 P-03: the one registry of reference lists ("code lists").
//
// Every list that TNV-LEI stores as versioned data is defined here once: its name, where it
// comes from, its columns, its row key and its rules. The backend loader, the backend store, the
// admin screens and the validation rules all read this registry, so a list name or a column rule
// is never written in two places.
//
// Rows keep the column names of the source (the workbook header or the CSV header), so a row in
// the store looks exactly like the row GLEIF publishes.

import { checkListPattern } from "./listPatterns";
import { isKnownCheckDigitAlgorithm } from "../intake/checkDigits";
import { checkInputMask, fitsInputMask } from "../intake/inputMasks";
import {
  PUNCTUATION_LANGUAGE_CODE,
  parseLanguageAliases,
  parseUnicodeRanges,
} from "../intake/languages";

export type CodeListOwner = "GLEIF" | "TNV";
export type CodeListFormat = "xlsx" | "csv";

export type ColumnKind =
  | "text" // free text, kept exactly as written
  | "code" // short identifier text, trimmed
  | "country" // ISO 3166-1 alpha-2, for example NL
  | "subdivision" // ISO 3166-2, for example IN-MH
  | "jurisdiction" // country or subdivision
  | "ra" // RA code, RA plus six digits
  | "elf" // ELF code, four capital letters or digits
  | "lei" // 20 character LEI
  | "language" // ISO 639-1 (or 639-2) code, optionally with a script or region
  | "language3" // ISO 639-2/3 code, three lower-case letters
  | "pattern" // regular expression, compiled as a full match
  | "unicodeRanges" // "0041-005A, 00C1" style list of code point ranges
  | "integer"
  | "date" // YYYY-MM-DD
  | "enum";

export interface CodeListColumn {
  readonly name: string;
  readonly kind: ColumnKind;
  readonly required: boolean;
  readonly maxLength?: number;
  // For kind "enum": the allowed values, compared exactly.
  readonly values?: readonly string[];
}

export type CodeListProjection = "REGISTRATION_AUTHORITY" | "LEGAL_FORM" | "STATE";

export interface CodeListDefinition {
  readonly name: string;
  readonly title: string;
  readonly owner: CodeListOwner;
  // Worksheet titles look like "<sheetTitle> v<version>". Empty for lists not in the workbook.
  readonly sheetTitles: readonly string[];
  readonly formats: readonly CodeListFormat[];
  readonly columns: readonly CodeListColumn[];
  // Column names that together identify one row.
  readonly key: readonly string[];
  readonly allowEmpty: boolean;
  // A mandatory list must have an ACTIVE version before the rules that use it can run.
  readonly mandatory: boolean;
  readonly projection?: CodeListProjection;
  // false: not sent to browsers. true: sent as stored. { omit }: sent without these columns.
  readonly client: boolean | { readonly omit: readonly string[] };
  readonly maxRows: number;
  // Name used by the existing check rules for the same list (for example "Postal Codes").
  readonly validatorName?: string;
  readonly note?: string;
}

const DEFAULT_MAX_TEXT = 4000;

const col = (
  name: string,
  kind: ColumnKind,
  required = true,
  extra: Partial<CodeListColumn> = {},
): CodeListColumn => ({ name, kind, required, ...extra });

const workbook = ["xlsx", "csv"] as const;
const fileOnly = ["csv"] as const;
const yesNo = ["yes", "no"] as const;

export const CODE_LIST_DEFINITIONS: readonly CodeListDefinition[] = Object.freeze([
  // Guidance-defined GLEIF lists (P-03).
  {
    name: "POSTAL_CODES",
    title: "Postal Codes",
    owner: "GLEIF",
    sheetTitles: ["Postal Codes"],
    formats: workbook,
    columns: [col("country_code", "country"), col("regex", "pattern")],
    key: ["country_code"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 1000,
    validatorName: "Postal Codes",
  },
  {
    name: "REGION_CODE_HELPER",
    title: "Region Code Helper",
    owner: "GLEIF",
    sheetTitles: ["Region Code Helper"],
    formats: workbook,
    columns: [col("country_code", "country"), col("expected_subdivisions", "text")],
    key: ["country_code"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 1000,
    note: "Free text. It is shown to people and never run as a rule; see REGION_LEVELS.",
  },
  {
    name: "ISO_3166_2",
    title: "ISO 3166-2 subdivisions",
    owner: "GLEIF",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("code", "subdivision"),
      col("country_code", "country"),
      col("name", "text", true, { maxLength: 300 }),
      col("subdivision_type", "text", false, { maxLength: 100 }),
      col("parent_code", "subdivision", false),
    ],
    key: ["code"],
    allowEmpty: false,
    mandatory: true,
    projection: "STATE",
    // DQC F2 (A-03): not sent to browsers (thousands of rows). Browsers get the compact
    // countriesWithSubdivisions and the per-country /states options instead.
    client: false,
    maxRows: 10000,
    validatorName: "ISO 3166-2",
    note: "The authoritative source is still to be chosen (guidance A03).",
  },
  {
    name: "RA_FORMATS",
    title: "RA Formats",
    owner: "GLEIF",
    sheetTitles: ["RA Formats"],
    formats: workbook,
    columns: [col("registration_authority", "ra"), col("regex", "pattern")],
    key: ["registration_authority"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "RA Formats",
  },
  {
    name: "RA_NO_ENTITY_ID",
    title: "RA No Entity ID",
    owner: "GLEIF",
    sheetTitles: ["RA No Entity ID"],
    formats: workbook,
    columns: [
      col("RA_Code", "ra"),
      col("EntityID_available", "enum", true, { values: ["never", "sometimes"] }),
    ],
    key: ["RA_Code"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "RA No Entity ID",
    note: "An RA code that is not listed always has an entity ID.",
  },
  {
    name: "PLACEHOLDERS",
    title: "Placeholders",
    owner: "GLEIF",
    sheetTitles: ["Placeholders"],
    formats: workbook,
    columns: [
      col("Placeholders", "text", true, { maxLength: 500 }),
      col("Applicable_for_OtherLegalForm", "enum", true, { values: yesNo }),
    ],
    key: ["Placeholders"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "Placeholders",
  },
  {
    name: "INELIGIBLE_RA_FORMATS",
    title: "Ineligible RA Formats",
    owner: "GLEIF",
    sheetTitles: ["Ineligible RA Formats"],
    formats: workbook,
    // DQC F3 (E-08): one pattern per register (the key); several forms of one register go into
    // one pattern with alternatives, as RA000603 does. The columns are exactly the workbook's.
    columns: [col("registration_authority", "ra"), col("regex", "pattern")],
    key: ["registration_authority"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "Ineligible RA Formats",
  },
  {
    name: "ELF_ENTITY_ID_REGEX",
    title: "ELF Entity ID Regex",
    owner: "GLEIF",
    sheetTitles: ["ELF Entity ID Regex"],
    formats: workbook,
    columns: [
      col("ID", "integer"),
      col("country_code", "country"),
      col("regex_pattern", "pattern"),
      col("elf", "elf"),
      col("description", "text", false, { maxLength: 500 }),
    ],
    key: ["ID"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "ELF Entity ID Regex",
  },
  {
    name: "LANGUAGE_CHARACTERS",
    title: "Language Characters",
    owner: "GLEIF",
    sheetTitles: ["Language Characters"],
    formats: workbook,
    columns: [
      col("lang", "text", true, { maxLength: 200 }),
      // Mostly ISO 639-1 codes, plus "punct" for the shared punctuation characters.
      col("lang_code", "code", true, { maxLength: 20 }),
      col("lang_range", "text", true, { maxLength: 32767 }),
      col("unicode_range", "unicodeRanges", true, { maxLength: 32767 }),
    ],
    key: ["lang_code"],
    allowEmpty: false,
    mandatory: true,
    // The expanded characters are large (Chinese alone is about 21,000). Browsers get the ranges.
    client: { omit: ["lang_range"] },
    maxRows: 1000,
    validatorName: "Language Characters",
  },
  {
    name: "REGIONAL_LANGUAGES",
    title: "Regional Languages",
    owner: "GLEIF",
    sheetTitles: ["Regional Languages"],
    formats: workbook,
    columns: [col("jurisdiction", "jurisdiction"), col("language_alpha_3_code", "language3")],
    key: ["jurisdiction", "language_alpha_3_code"],
    allowEmpty: false,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "Regional Languages",
  },
  {
    name: "RA_LIST",
    title: "GLEIF Registration Authorities List",
    owner: "GLEIF",
    sheetTitles: [],
    formats: fileOnly,
    // The columns of the RA list file the repository already loads
    // (prisma/seedServices/seedFiles/RegistrationAuthorities.csv).
    columns: [
      col("ra_code", "ra"),
      col("Country", "text", false, { maxLength: 200 }),
      col("jurisdiction_code", "jurisdiction", false),
      col("jurisdiction", "text", false, { maxLength: 300 }),
      col("international_name_of_register", "text", false, { maxLength: 1000 }),
      col("local_name_of_register", "text", false, { maxLength: 1000 }),
      col("international_name_responsible_for_register", "text", false, { maxLength: 1000 }),
      col("local_name_responsible_for_register", "text", false, { maxLength: 1000 }),
      col("website", "text", false, { maxLength: 1000 }),
      col("Comments", "text", false),
    ],
    key: ["ra_code", "jurisdiction_code"],
    allowEmpty: false,
    mandatory: true,
    projection: "REGISTRATION_AUTHORITY",
    client: false,
    maxRows: 5000,
  },
  {
    name: "ELF_LIST",
    title: "GLEIF Entity Legal Forms List",
    owner: "GLEIF",
    sheetTitles: [],
    formats: fileOnly,
    // The columns of the ELF list file the repository already loads
    // (prisma/seedServices/seedFiles/EntityLegalForms.csv). ELF_id is the row identifier.
    columns: [
      col("ELF_id", "code", true, { maxLength: 50 }),
      col("ELF_code", "elf"),
      col("Country of formation", "text", false, { maxLength: 200 }),
      col("country", "country"),
      col("Jurisdiction of formation", "text", false, { maxLength: 300 }),
      col("Country sub-division code (ISO 3166-2)", "text", false, { maxLength: 20 }),
      col("entity_legal_form_name", "text", false, { maxLength: 1000 }),
      col("language", "text", false, { maxLength: 200 }),
      col("language_code", "text", false, { maxLength: 20 }),
      col("entity_legal_form_transliterated_name", "text", false, { maxLength: 1000 }),
      col("Abbreviations Local language", "text", false, { maxLength: 1000 }),
      col("Abbreviations transliterated", "text", false, { maxLength: 1000 }),
      col("Date created YYYY-MM-DD (ISO 8601)", "text", false, { maxLength: 30 }),
      col("ELF Status ACTV/INAC", "enum", true, { values: ["ACTV", "INAC"] }),
      col("Modification", "text", false),
      col("Modification date YYYY-MM-DD (ISO 8601)", "text", false, { maxLength: 30 }),
      col("Reason", "text", false),
    ],
    key: ["ELF_id"],
    allowEmpty: false,
    mandatory: true,
    projection: "LEGAL_FORM",
    client: false,
    maxRows: 20000,
  },
  {
    name: "OTHER_VALIDATION_AUTHORITY_ONLY",
    title: "Other Validation Authority Only (OVA Only)",
    owner: "GLEIF",
    sheetTitles: ["OVA Only"],
    formats: workbook,
    columns: [col("ra_code", "ra")],
    key: ["ra_code"],
    allowEmpty: true,
    mandatory: true,
    client: true,
    maxRows: 2000,
    validatorName: "OVA Only",
    note: "Used by C000528. An empty version is valid.",
  },
  // Other lists in the v3.6 Rule Setting workbook. Stored as versioned data only; no rule uses
  // them yet, so activating one changes no validation result.
  {
    name: "ELF_CHILDREN",
    title: "ELF Children",
    owner: "GLEIF",
    sheetTitles: ["ELF Children"],
    formats: workbook,
    columns: [
      col("entity_legal_form_code", "elf"),
      col("can_have_child", "code", true, { maxLength: 50 }),
    ],
    key: ["entity_legal_form_code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_CORROBORATION",
    title: "ELF Corroboration",
    owner: "GLEIF",
    sheetTitles: ["ELF Corroboration"],
    formats: workbook,
    columns: [
      col("entity_legal_form_code", "elf"),
      col("corroboration_compliance", "code", true, { maxLength: 100 }),
      col("effective_date", "text", false, { maxLength: 30 }),
      col("comment", "text", false),
    ],
    key: ["entity_legal_form_code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_FUNDS",
    title: "ELF Funds",
    owner: "GLEIF",
    sheetTitles: ["ELF Funds"],
    formats: workbook,
    columns: [
      col("ELF Code", "elf"),
      col("Country Code (ISO 3166-1)", "country"),
      col("Is used only for funds?", "code", true, { maxLength: 50 }),
      col("Is pension fund?", "code", true, { maxLength: 50 }),
    ],
    key: ["ELF Code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_GOVERNMENT_ENTITIES",
    title: "ELF Government Entities",
    owner: "GLEIF",
    sheetTitles: ["ELF Government Entities"],
    formats: workbook,
    columns: [
      col("entity_legal_form_code", "elf"),
      col("is_government_entity", "code", true, { maxLength: 50 }),
      col("sub_category", "text", false, { maxLength: 500 }),
    ],
    key: ["entity_legal_form_code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_PARENTS",
    title: "ELF Parents",
    owner: "GLEIF",
    sheetTitles: ["ELF Parents"],
    formats: workbook,
    columns: [
      col("entity_legal_form_code", "elf"),
      col("can_have_parent", "code", true, { maxLength: 50 }),
    ],
    key: ["entity_legal_form_code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_RA",
    title: "ELF RA",
    owner: "GLEIF",
    sheetTitles: ["ELF RA"],
    formats: workbook,
    columns: [col("elf_code", "elf"), col("registration_authority", "ra")],
    key: ["elf_code", "registration_authority"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "ELF_SOLE_PROPRIETORSHIP",
    title: "ELF Sole Proprietorship",
    owner: "GLEIF",
    sheetTitles: ["ELF Sole Proprietorship"],
    formats: workbook,
    columns: [
      col("ELFCode", "elf"),
      col("is_sole_proprietorship", "code", true, { maxLength: 50 }),
    ],
    key: ["ELFCode"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 20000,
  },
  {
    name: "FUND_PLACEHOLDERS",
    title: "Fund Placeholders",
    owner: "GLEIF",
    sheetTitles: ["Fund Placeholders"],
    formats: workbook,
    columns: [
      col("Placeholders", "text", true, { maxLength: 500 }),
      col("Applicable_for_OtherLegalForm", "enum", true, { values: yesNo }),
    ],
    key: ["Placeholders"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 2000,
  },
  {
    name: "RA_FUNDS",
    title: "RA Funds",
    owner: "GLEIF",
    sheetTitles: ["RA Funds"],
    formats: workbook,
    columns: [
      col("Registration_Authority_Code", "ra"),
      col("Country_Code", "text", false, { maxLength: 20 }),
      col("Financial_Supervisor", "code", false, { maxLength: 50 }),
      col("is_ValidationAuthority", "code", false, { maxLength: 50 }),
      col("Funds_Only_RA", "code", false, { maxLength: 50 }),
      col("Comment", "text", false),
    ],
    // One RA can cover several countries (for example RA000814 for BF, BJ, CI, ...).
    key: ["Registration_Authority_Code", "Country_Code"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 5000,
  },
  {
    name: "CITY_NAMES",
    title: "City Names",
    owner: "GLEIF",
    sheetTitles: ["City Names"],
    formats: workbook,
    columns: [
      col("PCODE", "text", false, { maxLength: 100 }),
      col("CITY_NAME", "text", false, { maxLength: 500 }),
      col("LOC_LANGUAGE", "text", false, { maxLength: 50 }),
      col("COUNTRY_CODE", "country"),
    ],
    key: ["COUNTRY_CODE", "PCODE", "CITY_NAME", "LOC_LANGUAGE"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 100000,
  },
  {
    name: "LOU_PREFIXES",
    title: "LOU Prefixes",
    owner: "GLEIF",
    sheetTitles: ["LOU Prefixes"],
    formats: workbook,
    columns: [
      col("LOU_LEI", "lei"),
      col("MARKETING_NAME", "text", false, { maxLength: 500 }),
      col("START_DATE", "text", false, { maxLength: 30 }),
      col("PREFIX", "code", true, { maxLength: 20 }),
    ],
    key: ["LOU_LEI", "PREFIX"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 2000,
  },
  // TNV-owned lists (guidance section 3.2). Storage and loading only; the rules that use them
  // belong to later packages. No rows are shipped for a list without an approved source.
  {
    name: "CHECK_DIGIT_REGISTERS",
    title: "Check digit registers",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("ra", "ra"),
      // Empty means "no local algorithm yet" (guidance E-02 step 1: algorithm is null until written).
      col("algorithm", "code", false, { maxLength: 50 }),
      col("proven", "enum", true, { values: ["true", "false"] }),
      col("fromCreationDate", "date", false),
    ],
    key: ["ra"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 2000,
  },
  {
    name: "ADDRESS_LANGUAGE_BY_COUNTRY",
    title: "Address language by country",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    // DQC F6 (T-05): optional local aliases of accepted languages, "ba=bak|cv=chv". Used only to
    // compare; a stored language tag is never converted.
    columns: [
      col("country", "country"),
      col("language", "language"),
      col("aliases", "text", false, { maxLength: 200 }),
    ],
    key: ["country"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 1000,
  },
  {
    name: "REGION_LEVELS",
    title: "Region levels",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("country", "country"),
      // Values separated by "|".
      col("allowedTypes", "text", true, { maxLength: 1000 }),
      col("allowedCodes", "text", false, { maxLength: 10000 }),
      // DQC F2 (A-04): the Region Code Helper text the row was read from, and the compliance
      // approval of this reading ("true" only after review). Optional, so files without them
      // still load; a missing approval means "not approved".
      col("helperText", "text", false, { maxLength: 1000 }),
      col("approved", "enum", false, { values: ["true", "false"] }),
    ],
    key: ["country"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 1000,
  },
  {
    name: "RA_INPUT_MASKS",
    title: "RA input masks",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("ra", "ra"),
      col("mask", "text", true, { maxLength: 200 }),
      col("example", "text", false, { maxLength: 200 }),
      col("nameKey", "code", false, { maxLength: 200 }),
    ],
    key: ["ra"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 2000,
  },
  {
    name: "POSTAL_CODE_EXAMPLES",
    title: "Postal code examples",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("country", "country"),
      col("example", "text", false, { maxLength: 100 }),
      col("descriptionKey", "code", false, { maxLength: 200 }),
      col("required", "enum", false, { values: ["true", "false"] }),
    ],
    key: ["country"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 1000,
  },
  {
    name: "TRANSLITERATION_OVERRIDES",
    title: "Transliteration overrides",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("from", "text", true, { maxLength: 4 }),
      col("to", "text", true, { maxLength: 8 }),
    ],
    key: ["from"],
    allowEmpty: false,
    mandatory: false,
    client: false,
    maxRows: 200,
  },
  {
    name: "INTAKE_SEVERITY",
    title: "Intake rule severity",
    owner: "TNV",
    sheetTitles: [],
    formats: fileOnly,
    columns: [
      col("rule", "code", true, { maxLength: 100 }),
      col("severity", "enum", true, { values: ["HARD", "WARN"] }),
    ],
    key: ["rule"],
    allowEmpty: false,
    mandatory: false,
    client: true,
    maxRows: 1000,
  },
] satisfies CodeListDefinition[]).map((definition) =>
  Object.freeze({
    ...definition,
    columns: Object.freeze(definition.columns.map((column) => Object.freeze(column))),
  }),
) as readonly CodeListDefinition[];

const byName = new Map(CODE_LIST_DEFINITIONS.map((definition) => [definition.name, definition]));

export const CODE_LIST_NAMES: readonly string[] = Object.freeze(
  CODE_LIST_DEFINITIONS.map((d) => d.name),
);

export function getCodeListDefinition(name: unknown): CodeListDefinition | undefined {
  return typeof name === "string" ? byName.get(name) : undefined;
}

// Version text: digits with dots, optionally followed by a short suffix (for example "1.5.3",
// "1.9", "2026-11-01" for a file date, "ovr1" for TNV lists).
export const CODE_LIST_VERSION_PATTERN = /^(?=.{1,40}$)[A-Za-z0-9][A-Za-z0-9._-]*$/;

// Reads "Postal Codes v1.5.3" or "ELF Entity ID Regex v.1.0.0" into a list name and version.
// Returns undefined for a sheet that is not a known list.
export function parseListSheetTitle(
  title: string,
): { readonly name: string; readonly version: string } | undefined {
  const match = /^(.+?)\s+v\.?\s*(\d+(?:\.\d+){0,3})$/.exec(title.trim());
  const base = match?.[1]?.trim();
  const version = match?.[2];
  if (base === undefined || version === undefined) return undefined;
  const definition = CODE_LIST_DEFINITIONS.find((d) => d.sheetTitles.includes(base));
  return definition ? { name: definition.name, version } : undefined;
}

export type CodeListRow = Readonly<Record<string, string>>;

export interface CodeListRowIssue {
  // 1-based data row number in the list (not the worksheet row), or 0 for the whole list.
  readonly row: number;
  readonly column?: string;
  readonly code:
    | "INVALID_SCHEMA"
    | "MISSING_COLUMN"
    | "UNKNOWN_COLUMN"
    | "REQUIRED_VALUE"
    | "INVALID_VALUE"
    | "VALUE_TOO_LONG"
    | "INVALID_REGEX"
    | "UNSAFE_REGEX"
    | "DUPLICATE_KEY"
    | "EMPTY_LIST"
    | "TOO_MANY_ROWS"
    | "INVALID_REFERENCE"
    | "DUPLICATE_ROW";
  readonly message: string;
}

export interface CodeListValidation {
  readonly valid: boolean;
  readonly rows: readonly CodeListRow[];
  readonly issues: readonly CodeListRowIssue[];
  // Problems that do not stop the list. Today only DUPLICATE_ROW: a row that repeats an earlier
  // row exactly (every column equal). Only the first copy is kept, and the warning says so.
  readonly warnings: readonly CodeListRowIssue[];
}

const MAX_ISSUES = 200;

const formats: Partial<Record<ColumnKind, RegExp>> = {
  country: /^[A-Z]{2}$/,
  subdivision: /^[A-Z]{2}-[A-Z0-9]{1,3}$/,
  jurisdiction: /^[A-Z]{2}(?:-[A-Z0-9]{1,3})?$/,
  ra: /^RA\d{6}$/,
  elf: /^[0-9A-Z]{4}$/,
  lei: /^[A-Z0-9]{18}[0-9]{2}$/,
  language: /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/,
  language3: /^[a-z]{3}$/,
  integer: /^(?:0|[1-9]\d{0,8})$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  unicodeRanges: /^[0-9A-F]{4,6}(?:-[0-9A-F]{4,6})?(?:\s*,\s*[0-9A-F]{4,6}(?:-[0-9A-F]{4,6})?)*$/,
};

// Codes and identifiers are trimmed; free text and patterns are kept exactly as written.
function normalizeValue(kind: ColumnKind, value: string): string {
  return kind === "text" || kind === "pattern" ? value : value.trim();
}

// Control characters other than tab, line feed and carriage return are refused.
const hasControl = {
  test(value: string): boolean {
    for (let index = 0; index < value.length; index++) {
      const code = value.charCodeAt(index);
      if ((code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) || code === 0x7f)
        return true;
    }
    return false;
  },
};

export function codeListRowKey(definition: CodeListDefinition, row: CodeListRow): string {
  // JSON keeps the parts apart even when a value contains the separator.
  return JSON.stringify(definition.key.map((column) => row[column] ?? ""));
}

// Checks rows against the list's schema. Returns the cleaned rows (only the defined columns,
// codes trimmed) and every problem found, up to 200.
export function validateCodeListRows(name: string, input: readonly unknown[]): CodeListValidation {
  const definition = getCodeListDefinition(name);
  const issues: CodeListRowIssue[] = [];
  const push = (issue: CodeListRowIssue) => {
    if (issues.length < MAX_ISSUES) issues.push(issue);
  };
  if (!definition) {
    return {
      valid: false,
      rows: [],
      issues: [{ row: 0, code: "INVALID_SCHEMA", message: "Unknown list." }],
      warnings: [],
    };
  }
  if (!Array.isArray(input)) {
    return {
      valid: false,
      rows: [],
      issues: [{ row: 0, code: "INVALID_SCHEMA", message: "The rows must be a list." }],
      warnings: [],
    };
  }
  if (input.length > definition.maxRows) {
    return {
      valid: false,
      rows: [],
      issues: [
        {
          row: 0,
          code: "TOO_MANY_ROWS",
          message: `The list has more than ${definition.maxRows} rows.`,
        },
      ],
      warnings: [],
    };
  }
  if (input.length === 0 && !definition.allowEmpty) {
    push({
      row: 0,
      code: "EMPTY_LIST",
      message: "The list has no rows. This list must not be empty.",
    });
  }
  const known = new Set(definition.columns.map((column) => column.name));
  const rows: CodeListRow[] = [];
  const warnings: CodeListRowIssue[] = [];
  const keys = new Map<string, { row: number; full: string }>();
  input.forEach((raw, index) => {
    const rowNumber = index + 1;
    if (
      !raw ||
      typeof raw !== "object" ||
      Array.isArray(raw) ||
      (Object.getPrototypeOf(raw) !== Object.prototype && Object.getPrototypeOf(raw) !== null)
    ) {
      push({
        row: rowNumber,
        code: "INVALID_SCHEMA",
        message: "The row is not a set of named values.",
      });
      return;
    }
    const source = raw as Record<string, unknown>;
    for (const column of Object.keys(source)) {
      if (!known.has(column)) {
        push({
          row: rowNumber,
          column,
          code: "UNKNOWN_COLUMN",
          message: `Column "${column}" is not part of this list.`,
        });
      }
    }
    const row: Record<string, string> = Object.create(null);
    for (const column of definition.columns) {
      const value = source[column.name];
      if (value !== undefined && value !== null && typeof value !== "string") {
        push({
          row: rowNumber,
          column: column.name,
          code: "INVALID_VALUE",
          message: "The value must be text.",
        });
        continue;
      }
      const text = normalizeValue(column.kind, value ?? "");
      if (text.trim() === "") {
        if (column.required) {
          push({
            row: rowNumber,
            column: column.name,
            code: "REQUIRED_VALUE",
            message: "A value is required.",
          });
        }
        row[column.name] = "";
        continue;
      }
      const max = column.maxLength ?? (column.kind === "text" ? DEFAULT_MAX_TEXT : 1024);
      if (text.length > max) {
        push({
          row: rowNumber,
          column: column.name,
          code: "VALUE_TOO_LONG",
          message: `The value is longer than ${max} characters.`,
        });
        continue;
      }
      if (hasControl.test(text)) {
        push({
          row: rowNumber,
          column: column.name,
          code: "INVALID_VALUE",
          message: "The value contains control characters.",
        });
        continue;
      }
      if (column.kind === "pattern") {
        const check = checkListPattern(text);
        if (!check.ok) {
          push({
            row: rowNumber,
            column: column.name,
            code: check.code === "PATTERN_UNSAFE" ? "UNSAFE_REGEX" : "INVALID_REGEX",
            message: check.message,
          });
          continue;
        }
      } else if (column.kind === "enum") {
        if (!column.values?.includes(text)) {
          push({
            row: rowNumber,
            column: column.name,
            code: "INVALID_VALUE",
            message: `The value must be one of: ${(column.values ?? []).join(", ")}.`,
          });
          continue;
        }
      } else {
        const format = formats[column.kind];
        if (format && !format.test(text)) {
          push({
            row: rowNumber,
            column: column.name,
            code: "INVALID_VALUE",
            message: `The value is not a valid ${column.kind} code.`,
          });
          continue;
        }
      }
      row[column.name] = text;
    }
    const frozen = Object.freeze({ ...row });
    const key = codeListRowKey(definition, frozen);
    const full = JSON.stringify(definition.columns.map((column) => frozen[column.name] ?? ""));
    const first = keys.get(key);
    if (first === undefined) {
      keys.set(key, { row: rowNumber, full });
      rows.push(frozen);
    } else if (first.full === full) {
      if (warnings.length < MAX_ISSUES) {
        warnings.push({
          row: rowNumber,
          column: definition.key.join(" + "),
          code: "DUPLICATE_ROW",
          message: `The row is an exact copy of row ${first.row}. Only the first copy is kept.`,
        });
      }
    } else {
      push({
        row: rowNumber,
        column: definition.key.join(" + "),
        code: "DUPLICATE_KEY",
        message: `The row repeats the key of row ${first.row} with different values.`,
      });
    }
  });
  if (definition.projection === "STATE") checkSubdivisionParents(rows, push);
  checkListSemantics(definition.name, rows, push);
  if (definition.name === "LANGUAGE_CHARACTERS" && rows.length) checkLanguageCharacters(rows, push);
  return {
    valid: issues.length === 0,
    rows: issues.length === 0 ? Object.freeze(rows) : [],
    issues: Object.freeze(issues),
    warnings: Object.freeze(warnings),
  };
}

// DQC F6 (T-06): every unicode_range must parse into valid code point ranges (no reversed range,
// nothing above U+10FFFF, no surrogates), and the punctuation row must be there. A list that
// fails cannot be staged as valid, so it can never become active.
function checkLanguageCharacters(
  rows: readonly CodeListRow[],
  push: (issue: CodeListRowIssue) => void,
) {
  let punctuation = 0;
  rows.forEach((row, index) => {
    const code = (row["lang_code"] ?? "").toLowerCase();
    if (code === PUNCTUATION_LANGUAGE_CODE) punctuation += 1;
    const parsed = parseUnicodeRanges(row["unicode_range"] ?? "");
    if (!parsed.ok) {
      push({
        row: index + 1,
        column: "unicode_range",
        code: "INVALID_VALUE",
        message: `The Unicode range is not valid (${parsed.problem}${parsed.token ? `: ${parsed.token}` : ""}).`,
      });
    }
  });
  if (punctuation !== 1) {
    push({
      row: 0,
      column: "lang_code",
      code: "INVALID_VALUE",
      message: 'The list must have exactly one punctuation row (lang_code "punct").',
    });
  }
}

// Checks that need more than one column. The rows keep their order, so row numbers match the file.
function checkListSemantics(
  name: string,
  rows: readonly CodeListRow[],
  push: (issue: CodeListRowIssue) => void,
) {
  rows.forEach((row, index) => {
    const rowNumber = index + 1;
    // DQC F6 (T-05): one plain language code per country, and well-formed aliases.
    if (name === "ADDRESS_LANGUAGE_BY_COUNTRY") {
      if (!/^[a-z]{2,3}$/.test(row["language"] ?? "")) {
        push({
          row: rowNumber,
          column: "language",
          code: "INVALID_VALUE",
          message: "The language must be a two- or three-letter language code.",
        });
      }
      if (parseLanguageAliases(row["aliases"] ?? "") === undefined) {
        push({
          row: rowNumber,
          column: "aliases",
          code: "INVALID_VALUE",
          message: 'Aliases must be pairs of language codes such as "ba=bak|cv=chv".',
        });
      }
    }
    if (name === "CHECK_DIGIT_REGISTERS") {
      const algorithm = row["algorithm"] ?? "";
      // The list may only name an algorithm that exists in the package. It never holds code.
      if (algorithm && !isKnownCheckDigitAlgorithm(algorithm)) {
        push({
          row: rowNumber,
          column: "algorithm",
          code: "INVALID_VALUE",
          message: `Check-digit algorithm "${algorithm}" does not exist in this package version.`,
        });
      }
      // "proven" without an algorithm would be meaningless.
      if (!algorithm && row["proven"] === "true") {
        push({
          row: rowNumber,
          column: "proven",
          code: "INVALID_VALUE",
          message: "A register without an algorithm cannot be proven.",
        });
      }
    }
    if (name === "RA_INPUT_MASKS") {
      const mask = row["mask"] ?? "";
      const problem = checkInputMask(mask);
      if (problem) {
        push({
          row: rowNumber,
          column: "mask",
          code: "INVALID_VALUE",
          message: `The mask is not valid (${problem}). Use # for a letter or digit and only the separators space . / - : ( ).`,
        });
      } else if (row["example"] && !fitsInputMask(mask, row["example"])) {
        push({
          row: rowNumber,
          column: "example",
          code: "INVALID_VALUE",
          message: "The example does not have the shape of the mask.",
        });
      }
    }
    // DQC F2 (A-03): a subdivision code always starts with its own country code (IT-MI is in
    // IT). A row that breaks this would put a region in the wrong country.
    if (name === "ISO_3166_2" && !(row["code"] ?? "").startsWith(`${row["country_code"] ?? ""}-`)) {
      push({
        row: rowNumber,
        column: "code",
        code: "INVALID_VALUE",
        message: "The subdivision code does not start with the country code of the row.",
      });
    }
    // DQC F2 (A-04): every allowed type must be named, and every allowed single code must be a
    // subdivision code of the row's own country.
    if (name === "REGION_LEVELS") {
      const country = row["country"] ?? "";
      const types = (row["allowedTypes"] ?? "").split("|").map((item) => item.trim());
      if (types.some((item) => !item)) {
        push({
          row: rowNumber,
          column: "allowedTypes",
          code: "INVALID_VALUE",
          message: "Allowed types must be names separated by |, with no empty entry.",
        });
      }
      const codes = (row["allowedCodes"] ?? "")
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean);
      if (
        codes.some(
          (code) => !/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(code) || !code.startsWith(`${country}-`),
        )
      ) {
        push({
          row: rowNumber,
          column: "allowedCodes",
          code: "INVALID_VALUE",
          message: "Allowed codes must be subdivision codes of the row's country, separated by |.",
        });
      }
    }
  });
}

// ISO 3166-2: a parent must be in the same list and country, and parents must not form a loop.
function checkSubdivisionParents(
  rows: readonly CodeListRow[],
  push: (issue: CodeListRowIssue) => void,
) {
  const byCode = new Map(rows.map((row, index) => [row["code"], { row, index }]));
  rows.forEach((row, index) => {
    const parent = row["parent_code"];
    if (!parent) return;
    const target = byCode.get(parent);
    if (!target || target.row["country_code"] !== row["country_code"] || parent === row["code"]) {
      push({
        row: index + 1,
        column: "parent_code",
        code: "INVALID_REFERENCE",
        message: "The parent subdivision is not in this list for the same country.",
      });
      return;
    }
    const seen = new Set<string>([row["code"] ?? ""]);
    let current: string | undefined = parent;
    while (current) {
      if (seen.has(current)) {
        push({
          row: index + 1,
          column: "parent_code",
          code: "INVALID_REFERENCE",
          message: "The parent subdivisions form a loop.",
        });
        return;
      }
      seen.add(current);
      current = byCode.get(current)?.row["parent_code"] || undefined;
    }
  });
}

// The rows a browser may receive for one list, or undefined when the list is staff-only.
export function clientRows(
  definition: CodeListDefinition,
  rows: readonly CodeListRow[],
): readonly CodeListRow[] | undefined {
  if (definition.client === false) return undefined;
  if (definition.client === true) return rows;
  const omit = new Set(definition.client.omit);
  return rows.map((row) =>
    Object.freeze(Object.fromEntries(Object.entries(row).filter(([column]) => !omit.has(column)))),
  );
}
