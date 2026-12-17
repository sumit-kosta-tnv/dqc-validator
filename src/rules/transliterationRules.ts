// DQC v3.6 C3 (T-02): the hard rules for a Latin-letter (transliterated) legal name or address.
// Pure, browser safe: no clock, no network, no storage. The caller gives the ORIGINAL and the
// CANDIDATE; the function returns every failed rule with the field it is about. An empty list
// means every rule passed. Missing context (no original, no language) is a finding, never a pass.
//
// Whether an evidence file really exists is checked by the backend. Here only the pure part is
// checked: an entity-supplied (PREFERRED) version must come with evidence.
//
// The backend keeps a copy (backend/src/intake/transliteration/transliterationRules.ts) until
// this package version is packed and installed; a backend parity test keeps both the same.

import { normalizeText } from "../utils/normalization";

export type TransliterationKind = "LEGAL_NAME" | "LEGAL_ADDRESS" | "HEADQUARTERS_ADDRESS";

export type TransliterationRule =
  | "TRANSLIT_ASCII_ONLY"
  | "TRANSLIT_REQUIRED_ELEMENTS"
  | "TRANSLIT_NOT_EQUAL_ORIGINAL"
  | "TRANSLIT_LANG"
  | "TRANSLIT_CODES_COPIED"
  | "TRANSLIT_PREFERRED_NEEDS_EVIDENCE";

export interface TransliterationRuleFinding {
  readonly rule: TransliterationRule;
  readonly field: string;
  readonly message: string;
}

// The original legal name ({ name, lang }) or original address (text elements, codes, lang).
export type TransliterationValue = Readonly<Record<string, unknown>>;

export interface TransliterationRuleOptions {
  readonly kind: TransliterationKind;
  // True when the caller has an evidence file id for the candidate.
  readonly evidencePresent?: boolean;
}

// Address text elements, in the order they are checked.
export const TRANSLITERATION_ADDRESS_TEXT_FIELDS = [
  "line1",
  "line2",
  "line3",
  "addressNumber",
  "addressNumberWithinBuilding",
  "mailRouting",
  "city",
  "postalCode",
] as const;

export const TRANSLITERATION_TYPES: Readonly<
  Record<TransliterationKind, { readonly auto: string; readonly preferred: string }>
> = {
  LEGAL_NAME: {
    auto: "AUTO_ASCII_TRANSLITERATED_LEGAL_NAME",
    preferred: "PREFERRED_ASCII_TRANSLITERATED_LEGAL_NAME",
  },
  LEGAL_ADDRESS: {
    auto: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS",
    preferred: "PREFERRED_ASCII_TRANSLITERATED_LEGAL_ADDRESS",
  },
  HEADQUARTERS_ADDRESS: {
    auto: "AUTO_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS",
    preferred: "PREFERRED_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS",
  },
};

export const TRANSLITERATION_RULE_MESSAGES: Readonly<Record<TransliterationRule, string>> = {
  TRANSLIT_ASCII_ONLY:
    "Use only plain Latin letters, digits, spaces and basic punctuation (no accents or other scripts).",
  TRANSLIT_REQUIRED_ELEMENTS: "This part is required in the Latin-letter version.",
  TRANSLIT_NOT_EQUAL_ORIGINAL: "The Latin-letter version must not be the same as the original.",
  TRANSLIT_LANG: "The language must be the language of the original.",
  TRANSLIT_CODES_COPIED: "The code must be the same as in the original.",
  TRANSLIT_PREFERRED_NEEDS_EVIDENCE:
    "A version supplied by the entity needs an evidence file from the entity.",
};

const PRINTABLE_ASCII = /^[\x20-\x7E]+$/;
const ADDRESS_REQUIRED = ["line1", "city"] as const;

// Reads only own string properties, so "__proto__" or inherited keys never count.
function read(value: TransliterationValue | null | undefined, key: string): string {
  if (!value || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key)) {
    return "";
  }
  const item = value[key];
  return typeof item === "string" ? normalizeText(item) : "";
}

export function validateTransliteration(
  original: TransliterationValue | null | undefined,
  candidate: TransliterationValue | null | undefined,
  options: TransliterationRuleOptions,
): TransliterationRuleFinding[] {
  const findings: TransliterationRuleFinding[] = [];
  const add = (rule: TransliterationRule, field: string, message?: string) => {
    if (!findings.some((finding) => finding.rule === rule && finding.field === field)) {
      findings.push({ rule, field, message: message ?? TRANSLITERATION_RULE_MESSAGES[rule] });
    }
  };
  const types = TRANSLITERATION_TYPES[options.kind] as
    | (typeof TRANSLITERATION_TYPES)[TransliterationKind]
    | undefined;
  if (!types) {
    add("TRANSLIT_REQUIRED_ELEMENTS", "kind", "The kind of Latin-letter version is not known.");
    return findings;
  }
  if (!original || typeof original !== "object") {
    add("TRANSLIT_REQUIRED_ELEMENTS", "original", "The original could not be read.");
    return findings;
  }
  if (!candidate || typeof candidate !== "object") {
    add("TRANSLIT_REQUIRED_ELEMENTS", "value", "The Latin-letter version is missing.");
    return findings;
  }

  const type = read(candidate, "type");
  if (type !== types.auto && type !== types.preferred) {
    add(
      "TRANSLIT_REQUIRED_ELEMENTS",
      "type",
      "The Latin-letter version must have the type of this name or address.",
    );
  }

  const isName = options.kind === "LEGAL_NAME";
  const textFields: readonly string[] = isName ? ["name"] : TRANSLITERATION_ADDRESS_TEXT_FIELDS;

  // TRANSLIT_ASCII_ONLY: every filled element is printable ASCII.
  for (const field of textFields) {
    const value = read(candidate, field);
    if (value && !PRINTABLE_ASCII.test(value)) add("TRANSLIT_ASCII_ONLY", field);
  }

  // TRANSLIT_REQUIRED_ELEMENTS: required elements, and every element filled in the original.
  const required = new Set<string>(isName ? ["name"] : [...ADDRESS_REQUIRED, "countryCode"]);
  for (const field of textFields) if (read(original, field)) required.add(field);
  for (const field of [...textFields, "countryCode"]) {
    if (required.has(field) && !read(candidate, field)) add("TRANSLIT_REQUIRED_ELEMENTS", field);
  }

  // TRANSLIT_NOT_EQUAL_ORIGINAL: the version must differ from the original.
  const filled = textFields.filter((field) => read(candidate, field));
  if (
    filled.length > 0 &&
    textFields.every((field) => read(candidate, field) === read(original, field))
  ) {
    add("TRANSLIT_NOT_EQUAL_ORIGINAL", isName ? "name" : "value");
  }

  // TRANSLIT_LANG: the language of the original, which must be known.
  const originalLang = read(original, "lang").toLowerCase();
  if (!originalLang) {
    add("TRANSLIT_LANG", "lang", "The language of the original is missing.");
  } else if (read(candidate, "lang").toLowerCase() !== originalLang) {
    add("TRANSLIT_LANG", "lang");
  }

  // TRANSLIT_CODES_COPIED: country and region codes exactly as in the original address.
  if (!isName) {
    if (!read(original, "countryCode")) {
      add("TRANSLIT_CODES_COPIED", "countryCode", "The country of the original is missing.");
    } else if (read(candidate, "countryCode") !== read(original, "countryCode")) {
      add("TRANSLIT_CODES_COPIED", "countryCode");
    }
    if (read(candidate, "subdivisionCode") !== read(original, "subdivisionCode")) {
      add("TRANSLIT_CODES_COPIED", "subdivisionCode");
    }
  }

  // TRANSLIT_PREFERRED_NEEDS_EVIDENCE: the pure part (the backend checks the file itself).
  if (type === types.preferred && options.evidencePresent !== true) {
    add("TRANSLIT_PREFERRED_NEEDS_EVIDENCE", "evidenceFileId");
  }

  return findings;
}
