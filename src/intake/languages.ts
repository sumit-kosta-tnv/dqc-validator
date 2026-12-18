// DQC v3.6 F6: address languages (T-05) and the characters of the free-text legal form (T-06).
//
// Everything here is pure. The reference data comes in through the list snapshot:
// - ADDRESS_LANGUAGE_BY_COUNTRY (TNV): the expected administrative language of an address country,
//   with optional local aliases ("ba=bak|cv=chv").
// - REGIONAL_LANGUAGES (GLEIF): extra accepted languages per jurisdiction (RU: bak, chv).
// - LANGUAGE_CHARACTERS (GLEIF): the permitted Unicode ranges per language, plus the "punct" row.
//
// The Unicode ranges are never turned into a regular expression. Each range string is parsed
// with a strict grammar into numeric code point ranges, merged and kept in sorted arrays; a
// character is checked by binary search. Workbook text can therefore never be executed.

import type { IntakeListSnapshot } from "../referenceLists/referenceRules";

// ----------------------------------------------------------------------------- Unicode ranges

// Limits for one range string. The largest row of Language Characters v2.8.2 (Chinese and
// Japanese) has about 2,850 tokens in about 20,300 characters.
export const MAX_UNICODE_RANGE_LENGTH = 32767;
export const MAX_UNICODE_RANGE_TOKENS = 6000;
const MAX_CODE_POINT = 0x10ffff;
const TOKEN = /^([0-9A-F]{4,6})(?:-([0-9A-F]{4,6}))?$/;

export type UnicodeRangeProblem =
  | "EMPTY"
  | "TOO_LONG"
  | "TOO_MANY_TOKENS"
  | "INVALID_TOKEN"
  | "REVERSED_RANGE"
  | "ABOVE_MAXIMUM"
  | "SURROGATE";

export type UnicodeRangeParse =
  | {
      readonly ok: true;
      // Sorted, merged, inclusive [start, end] pairs.
      readonly starts: Uint32Array;
      readonly ends: Uint32Array;
      readonly tokenCount: number;
    }
  | { readonly ok: false; readonly problem: UnicodeRangeProblem; readonly token?: string };

const isSurrogateRange = (start: number, end: number) => start <= 0xdfff && end >= 0xd800;

// "0041-005A, 00C4, 0061-007A" -> merged numeric ranges. Every token must match the grammar; a
// bad token makes the whole string invalid (nothing is skipped silently).
export function parseUnicodeRanges(value: unknown): UnicodeRangeParse {
  if (typeof value !== "string" || value.trim() === "") return { ok: false, problem: "EMPTY" };
  if (value.length > MAX_UNICODE_RANGE_LENGTH) return { ok: false, problem: "TOO_LONG" };
  const tokens = value.split(",");
  if (tokens.length > MAX_UNICODE_RANGE_TOKENS) return { ok: false, problem: "TOO_MANY_TOKENS" };
  const pairs: [number, number][] = [];
  for (const raw of tokens) {
    const token = raw.trim();
    const match = TOKEN.exec(token);
    if (!match) return { ok: false, problem: "INVALID_TOKEN", token: token.slice(0, 20) };
    const start = parseInt(match[1] as string, 16);
    const end = match[2] === undefined ? start : parseInt(match[2], 16);
    if (start > MAX_CODE_POINT || end > MAX_CODE_POINT)
      return { ok: false, problem: "ABOVE_MAXIMUM", token };
    if (end < start) return { ok: false, problem: "REVERSED_RANGE", token };
    // Surrogate code points are not characters; a list that names them is malformed.
    if (isSurrogateRange(start, end)) return { ok: false, problem: "SURROGATE", token };
    pairs.push([start, end]);
  }
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const pair of pairs) {
    const last = merged[merged.length - 1];
    // Overlapping, duplicate and touching ranges are joined; membership does not change.
    if (last && pair[0] <= last[1] + 1) last[1] = Math.max(last[1], pair[1]);
    else merged.push([pair[0], pair[1]]);
  }
  return {
    ok: true,
    starts: Uint32Array.from(merged, (pair) => pair[0]),
    ends: Uint32Array.from(merged, (pair) => pair[1]),
    tokenCount: tokens.length,
  };
}

// One prepared character set. Immutable after preparation.
export interface CharacterSet {
  has(codePoint: number): boolean;
  readonly rangeCount: number;
}

function characterSet(starts: Uint32Array, ends: Uint32Array): CharacterSet {
  return Object.freeze({
    rangeCount: starts.length,
    has(codePoint: number) {
      let low = 0;
      let high = starts.length - 1;
      while (low <= high) {
        const middle = (low + high) >>> 1;
        if (codePoint < (starts[middle] as number)) high = middle - 1;
        else if (codePoint > (ends[middle] as number)) low = middle + 1;
        else return true;
      }
      return false;
    },
  });
}

// ------------------------------------------------------------------------ Language Characters

export const PUNCTUATION_LANGUAGE_CODE = "punct";

export interface PreparedLanguage {
  readonly code: string;
  readonly name: string;
  readonly characters: CharacterSet;
}

export interface PreparedLanguageCharacters {
  readonly version: string;
  // Lower-case language code -> prepared row. The punctuation row is kept apart.
  readonly languages: ReadonlyMap<string, PreparedLanguage>;
  readonly punctuation: CharacterSet;
}

export type LanguageCharactersPreparation =
  | { readonly ok: true; readonly prepared: PreparedLanguageCharacters }
  | {
      readonly ok: false;
      // MISSING: no list. INVALID: a row could not be prepared or the punctuation row is absent.
      readonly reason: "MISSING" | "INVALID";
      readonly problems: readonly string[];
    };

const preparedCache = new WeakMap<object, LanguageCharactersPreparation>();
const cellOf = (row: unknown, name: string): string => {
  if (!row || typeof row !== "object") return "";
  const value = Object.prototype.hasOwnProperty.call(row, name)
    ? (row as Record<string, unknown>)[name]
    : undefined;
  return typeof value === "string" ? value : "";
};

// Prepares every row of LANGUAGE_CHARACTERS once per list snapshot (cached on the rows array).
// Any unusable row makes the whole list unusable: the rule then reports NOT_EVALUATED and never
// treats a language as "not on the list" because its row could not be read.
export function prepareLanguageCharacters(
  lists: IntakeListSnapshot | undefined,
): LanguageCharactersPreparation {
  const list = lists?.lists?.["LANGUAGE_CHARACTERS"];
  if (!list || !Array.isArray(list.rows))
    return { ok: false, reason: "MISSING", problems: ["LANGUAGE_CHARACTERS is not available."] };
  const cached = preparedCache.get(list.rows);
  if (cached) return cached;
  const result = buildLanguageCharacters(list.version, list.rows);
  preparedCache.set(list.rows, result);
  return result;
}

export function buildLanguageCharacters(
  version: string,
  rows: readonly unknown[],
): LanguageCharactersPreparation {
  const problems: string[] = [];
  const languages = new Map<string, PreparedLanguage>();
  let punctuation: CharacterSet | undefined;
  rows.forEach((row, index) => {
    const code = cellOf(row, "lang_code").trim().toLowerCase();
    const parsed = parseUnicodeRanges(cellOf(row, "unicode_range"));
    if (!code) {
      problems.push(`Row ${index + 1}: the language code is empty.`);
      return;
    }
    if (!parsed.ok) {
      problems.push(`Row ${index + 1} (${code}): unicode_range is not valid (${parsed.problem}).`);
      return;
    }
    const characters = characterSet(parsed.starts, parsed.ends);
    if (code === PUNCTUATION_LANGUAGE_CODE) {
      if (punctuation) problems.push(`Row ${index + 1}: the punctuation row appears twice.`);
      punctuation = characters;
      return;
    }
    if (languages.has(code)) {
      problems.push(`Row ${index + 1}: language code ${code} appears twice.`);
      return;
    }
    languages.set(code, Object.freeze({ code, name: cellOf(row, "lang").trim(), characters }));
  });
  if (!punctuation) problems.push('The punctuation row (lang_code "punct") is missing.');
  if (problems.length || !punctuation) return { ok: false, reason: "INVALID", problems };
  return {
    ok: true,
    prepared: Object.freeze({ version, languages, punctuation }),
  };
}

// T-06: the characters of the free-text legal form against the legal address language.
export const MAX_LEGAL_FORM_SCRIPT_INPUT = 1000;
export const MAX_INVALID_CHARACTERS = 10;
const LETTER = /\p{L}/u;

export type LegalFormCharacterResult =
  | {
      readonly status: "NOT_APPLICABLE";
      readonly reason: "EMPTY" | "NO_LETTER" | "NO_LANGUAGE" | "LANGUAGE_NOT_LISTED";
    }
  | { readonly status: "PASS"; readonly language: PreparedLanguage }
  | {
      readonly status: "FAIL";
      readonly language: PreparedLanguage;
      // Distinct disallowed characters, in order of first appearance, at most 10.
      readonly invalidCharacters: readonly string[];
      readonly invalidCount: number;
    }
  | { readonly status: "NOT_EVALUATED"; readonly reason: "MISSING" | "INVALID" | "TOO_LONG" };

// The language code of an address, as compared with the list: trimmed and lower case. Region
// subtags are kept ("de-AT" is not "de"): the workbook tests the tag as written.
export const languageKey = (value: unknown) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

export function checkLegalFormCharacters(
  text: unknown,
  language: unknown,
  lists: IntakeListSnapshot | undefined,
): LegalFormCharacterResult {
  const form = typeof text === "string" ? text : "";
  if (!form.trim()) return { status: "NOT_APPLICABLE", reason: "EMPTY" };
  if (form.length > MAX_LEGAL_FORM_SCRIPT_INPUT)
    return { status: "NOT_EVALUATED", reason: "TOO_LONG" };
  if (!LETTER.test(form)) return { status: "NOT_APPLICABLE", reason: "NO_LETTER" };
  const key = languageKey(language);
  // A missing language is LANGUAGE_TAG_PRESENT's finding; English is never assumed.
  if (!key) return { status: "NOT_APPLICABLE", reason: "NO_LANGUAGE" };
  const preparation = prepareLanguageCharacters(lists);
  if (!preparation.ok) return { status: "NOT_EVALUATED", reason: preparation.reason };
  const prepared = preparation.prepared.languages.get(key);
  if (!prepared) return { status: "NOT_APPLICABLE", reason: "LANGUAGE_NOT_LISTED" };
  const punctuation = preparation.prepared.punctuation;
  const invalid: string[] = [];
  let invalidCount = 0;
  // for..of walks code points, so a supplementary character is one character. A lone surrogate
  // is its own code point (D800-DFFF), which no prepared range contains, so it is refused.
  for (const character of form) {
    const codePoint = character.codePointAt(0) as number;
    if (prepared.characters.has(codePoint) || punctuation.has(codePoint)) continue;
    invalidCount += 1;
    if (invalid.length < MAX_INVALID_CHARACTERS && !invalid.includes(character))
      invalid.push(character);
  }
  return invalidCount
    ? { status: "FAIL", language: prepared, invalidCharacters: invalid, invalidCount }
    : { status: "PASS", language: prepared };
}

// ------------------------------------------------------------------- address language policy

export interface AddressLanguagePolicy {
  readonly country: string;
  // The administrative language the form preselects.
  readonly expected: string;
  // Every accepted language code, lower case: the expected one, the jurisdiction's regional
  // languages, and the aliases of either. Used only for local comparison; values are never
  // rewritten.
  readonly accepted: readonly string[];
  // Regional languages only (for messages), as written in the lists.
  readonly regional: readonly string[];
}

export type AddressLanguageLookup =
  | {
      readonly status: "IN_SCOPE";
      readonly policy: AddressLanguagePolicy;
      readonly regionalAvailable: boolean;
    }
  | { readonly status: "OUT_OF_SCOPE" }
  | { readonly status: "UNAVAILABLE" };

const COUNTRY = /^[A-Z]{2}$/;
const LANGUAGE = /^[a-z]{2,3}$/;
const ALIAS = /^([a-z]{2,3})=([a-z]{2,3})$/;

// "ba=bak|cv=chv" -> pairs. Undefined when any part is malformed.
export function parseLanguageAliases(value: unknown): [string, string][] | undefined {
  if (typeof value !== "string" || value.trim() === "") return [];
  const pairs: [string, string][] = [];
  for (const part of value.split("|")) {
    const match = ALIAS.exec(part.trim());
    if (!match || match[1] === match[2]) return undefined;
    pairs.push([match[1] as string, match[2] as string]);
  }
  return pairs;
}

interface CountryRow {
  readonly expected: string;
  readonly aliases: readonly [string, string][];
}
const countryCache = new WeakMap<object, Map<string, CountryRow> | null>();
const regionalCache = new WeakMap<object, Map<string, string[]>>();

function countryRows(lists: IntakeListSnapshot | undefined) {
  const list = lists?.lists?.["ADDRESS_LANGUAGE_BY_COUNTRY"];
  if (!list || !Array.isArray(list.rows)) return undefined;
  const cached = countryCache.get(list.rows);
  if (cached !== undefined) return cached;
  let map: Map<string, CountryRow> | null = new Map();
  for (const row of list.rows) {
    const country = cellOf(row, "country").trim();
    const expected = cellOf(row, "language").trim().toLowerCase();
    const aliases = parseLanguageAliases(cellOf(row, "aliases"));
    // A malformed or repeated row makes the list unusable (never half used).
    if (!COUNTRY.test(country) || !LANGUAGE.test(expected) || !aliases || map.has(country)) {
      map = null;
      break;
    }
    map.set(country, { expected, aliases });
  }
  countryCache.set(list.rows, map);
  return map;
}

function regionalRows(lists: IntakeListSnapshot | undefined) {
  const list = lists?.lists?.["REGIONAL_LANGUAGES"];
  if (!list || !Array.isArray(list.rows)) return undefined;
  const cached = regionalCache.get(list.rows);
  if (cached) return cached;
  const map = new Map<string, string[]>();
  for (const row of list.rows) {
    const jurisdiction = cellOf(row, "jurisdiction").trim();
    const code = cellOf(row, "language_alpha_3_code").trim().toLowerCase();
    if (!jurisdiction || !code) continue;
    map.set(jurisdiction, [...(map.get(jurisdiction) ?? []), code]);
  }
  regionalCache.set(list.rows, map);
  return map;
}

// T-05: the language policy of one address country. UNAVAILABLE when ADDRESS_LANGUAGE_BY_COUNTRY
// is missing or unusable. regionalAvailable is false when REGIONAL_LANGUAGES is missing: then only
// the administrative language (and its aliases) is known to be accepted.
export function addressLanguageFor(
  lists: IntakeListSnapshot | undefined,
  country: unknown,
): AddressLanguageLookup {
  const rows = countryRows(lists);
  if (!rows) return { status: "UNAVAILABLE" };
  const code = typeof country === "string" ? country.trim().toUpperCase() : "";
  const row = code ? rows.get(code) : undefined;
  if (!row) return { status: "OUT_OF_SCOPE" };
  const regionalMap = regionalRows(lists);
  const regional = regionalMap?.get(code) ?? [];
  const accepted = new Set<string>([row.expected, ...regional]);
  // An alias pair counts only when one side is already accepted for this country.
  for (const [left, right] of row.aliases) {
    if (accepted.has(left) || accepted.has(right)) {
      accepted.add(left);
      accepted.add(right);
    }
  }
  return {
    status: "IN_SCOPE",
    regionalAvailable: regionalMap !== undefined,
    policy: Object.freeze({
      country: code,
      expected: row.expected,
      accepted: Object.freeze([...accepted].sort()),
      regional: Object.freeze([...regional]),
    }),
  };
}

// ------------------------------------------------------------------- language preselection

// Where the current language of an address came from, as the form knows it.
// AUTOMATIC: set by the form (a default or an earlier preselection). MANUAL: chosen by the user.
// LOADED: read from a saved record, draft or transfer; treated as intentional.
export type LanguageSelectionOrigin = "AUTOMATIC" | "MANUAL" | "LOADED";

export interface AddressLanguageRecommendation {
  // The language to recommend for this country, or undefined when there is none.
  readonly recommended?: string;
  readonly accepted: readonly string[];
  // True when the form should set `recommended` now.
  readonly preselect: boolean;
  // True when the current value is kept (chosen by hand, loaded, or already accepted).
  readonly preserveCurrent: boolean;
  // True when the reference data is missing: the form keeps the current value and waits.
  readonly unavailable: boolean;
}

// T-05 rule 2: the form preselects the administrative language when one of the configured
// countries is chosen, unless the user chose a language by hand or the value was loaded.
export function getAddressLanguageRecommendation(input: {
  readonly country: unknown;
  readonly currentLanguage: unknown;
  readonly selectionOrigin: LanguageSelectionOrigin;
  readonly referenceSnapshot: IntakeListSnapshot | undefined;
}): AddressLanguageRecommendation {
  const lookup = addressLanguageFor(input.referenceSnapshot, input.country);
  const current = languageKey(input.currentLanguage);
  if (lookup.status === "UNAVAILABLE")
    return { accepted: [], preselect: false, preserveCurrent: true, unavailable: true };
  if (lookup.status === "OUT_OF_SCOPE")
    return { accepted: [], preselect: false, preserveCurrent: true, unavailable: false };
  const { expected, accepted } = lookup.policy;
  const alreadyAccepted = current !== "" && accepted.includes(current);
  const mayChange = current === "" || input.selectionOrigin === "AUTOMATIC";
  const preselect = mayChange && !alreadyAccepted;
  return {
    recommended: expected,
    accepted,
    preselect,
    preserveCurrent: !preselect,
    unavailable: false,
  };
}
