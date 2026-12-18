// P-04: the one registry of intake rules. Full validation, field validation, batch validation
// and the stored-record check all run these definitions through the engine in engine.ts.
//
// Every rule here reuses logic that already existed (E1 list rules, the existing check engine,
// the D-08 year rule, the form's 8888/9999 rule). No new individual requirement is added here;
// later rule packages add their rules to this registry.

import { validateCheck } from "../core/validationEngine";
import { compileListPattern, testListPattern } from "../referenceLists/listPatterns";
import {
  ENTITY_ID_NEVER,
  ENTITY_ID_SOMETIMES,
  NO_REGISTRATION_AUTHORITY,
  OTHER_REGISTRATION_AUTHORITY,
  checkEntityIdFormat,
  checkIneligibleEntityId,
  entityIdFormatPattern,
  isCurrentRaCode,
  isOtherValidationAuthorityOnly,
  getEntityIdAvailability,
  isPlaceholderValue,
  isPunctuationOnly,
  type IntakeListSnapshot,
} from "../referenceLists/referenceRules";
import { entitySubmissionRuleRegistry } from "../rules/localRules";
import type { CheckStatus } from "../types/check.types";
import type { DqcEntityRecord, DqcStage } from "../types/entity.types";
import { hasFourDigitYear } from "../utils/fourDigitYear";
import { checkCreationDate, MAX_CREATION_DATE_FUTURE_DAYS } from "./creationDate";
import type { IntakeMessageKey } from "./messages";
import {
  checkElfRequestDate,
  elfConfirmationMatches,
  type ElfRequestEvidence,
} from "./elfEvidence";
import { gleifNormalized, normalisePostalCode, normaliseText } from "./normalise";
import {
  effectiveAbbreviationMode,
  findListedLegalForm,
  getAllowedLegalFormsForEntityId,
  legalFormIndex,
  type LegalFormIndex,
} from "./legalForms";
import { runCheckDigitAlgorithm } from "./checkDigits";
import {
  addressLanguageFor,
  checkLegalFormCharacters,
  languageKey,
  prepareLanguageCharacters,
} from "./languages";
import { applyInputMask, checkInputMask } from "./inputMasks";
import {
  isExpectedRegionLevel,
  regionLevelConfig,
  regionLevelExample,
  regionRequirement,
  subdivisionCountries,
  subdivisionIndex,
  type RegionRequirement,
} from "./regions";
import type {
  CanonicalAddress,
  CanonicalEntityPayload,
  CanonicalRelationshipPeriod,
  IntakeChannel,
  IntakeContext,
  IntakeSeverity,
  IntakeStage,
  IntakeUnavailable,
} from "./types";

export interface IntakeRuleIssue {
  readonly path: string;
  readonly messageKey: IntakeMessageKey;
  readonly value: string;
  readonly params?: Readonly<Record<string, string | number>>;
  readonly suggestion?: string;
  // The GLEIF checks for this one finding, when they depend on the field (for example C000310
  // for the registration authority and C000348 for the validation authority). Must be a subset
  // of the rule's checks.
  readonly checks?: readonly string[];
  // A rule may lower one finding to a warning (for example E-02 with an algorithm that is not
  // proven yet). A finding can never be raised above the rule's severity this way.
  readonly severity?: "WARN";
  // Overrides the default "warnings need staff acknowledgement".
  readonly needsStaffAck?: boolean;
  // Extra text that is part of the finding's identity (DQC F2: REGION_LEVEL adds the country's
  // REGION_LEVELS row, so an acknowledgement given under one mapping does not cover another).
  readonly identityKey?: string;
}

export interface IntakeRuleOutcome {
  readonly status: CheckStatus;
  readonly issues?: readonly IntakeRuleIssue[];
  readonly reason?: string;
  readonly unavailable?: IntakeUnavailable["reason"];
  readonly listVersions?: Readonly<Record<string, string>>;
}

export interface IntakeRunContext {
  readonly lists: IntakeListSnapshot | undefined;
  readonly context: IntakeContext;
  readonly now: Date;
  readonly record: () => DqcEntityRecord;
}

export interface IntakeRuleDefinition {
  readonly id: string;
  readonly version: string;
  readonly req: string;
  readonly checks: readonly string[];
  // Canonical field patterns the rule reports on; "[]" stands for any array index.
  readonly fields: readonly string[];
  // Other fields whose change can change the result (cross-field rules).
  readonly dependsOn: readonly string[];
  readonly stages: readonly IntakeStage[];
  readonly channels?: readonly IntakeChannel[];
  readonly lists: readonly string[];
  readonly evidence: readonly string[];
  readonly defaultSeverity: IntakeSeverity;
  // Only rules from "Should" requirements may be lowered to WARN by the INTAKE_SEVERITY list.
  readonly downgradable: boolean;
  readonly messageKeys: readonly IntakeMessageKey[];
  readonly evaluate: (payload: CanonicalEntityPayload, run: IntakeRunContext) => IntakeRuleOutcome;
}

const ALL_STAGES: readonly IntakeStage[] = [
  "DRAFT",
  "CLIENT_SUBMISSION",
  "FAST_TRACK_START",
  "VLA",
  "PRE_CHECK",
  "SUBMIT_TO_DQM",
  "ISSUE",
  "VALIDATE",
];
// Fast Track start has only the name, jurisdiction, entity type and register number.
const FULL_STAGES = ALL_STAGES.filter((stage) => stage !== "FAST_TRACK_START");

const text = (value: unknown): string => (typeof value === "string" ? value : "");
const present = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

function listOf(run: IntakeRunContext, name: string) {
  const list = run.lists?.lists?.[name];
  return list && Array.isArray(list.rows) ? list : undefined;
}

function versions(run: IntakeRunContext, names: readonly string[]) {
  const out: Record<string, string> = {};
  for (const name of names) {
    const list = listOf(run, name);
    if (list) out[name] = list.version;
  }
  return out;
}

const missingList = (name: string): IntakeRuleOutcome => ({
  status: "NOT_EVALUATED",
  unavailable: "MISSING_REFERENCE_LIST",
  reason: `Reference list ${name} is not available.`,
});

function outcome(
  issues: IntakeRuleIssue[],
  evaluated: number,
  listVersions: Record<string, string>,
  notEvaluated?: IntakeRuleOutcome,
): IntakeRuleOutcome {
  if (issues.length) return { status: "FAIL", issues, listVersions };
  if (notEvaluated) return { ...notEvaluated, listVersions };
  return { status: evaluated ? "PASS" : "NOT_APPLICABLE", listVersions };
}

// ---------------------------------------------------------------------------------------------
// A-01 Postal codes follow the country's format (C000402, C000539) and A-02 Postal code required
// where the country uses one (C000433).

interface AddressTarget {
  readonly path: string;
  readonly address: CanonicalAddress;
  // C000402 for the legal and headquarters addresses, C000539 for other and transliterated ones.
  readonly formatCheck: "C000402" | "C000539";
  readonly transliterated: boolean;
}

function addresses(payload: CanonicalEntityPayload): AddressTarget[] {
  const out: AddressTarget[] = [];
  const add = (
    path: string,
    address: unknown,
    formatCheck: AddressTarget["formatCheck"],
    transliterated: boolean,
  ) => {
    if (address && typeof address === "object" && !Array.isArray(address))
      out.push({ path, address: address as CanonicalAddress, formatCheck, transliterated });
  };
  add("legalAddress", payload.legalAddress, "C000402", false);
  add("headquartersAddress", payload.headquartersAddress, "C000402", false);
  (Array.isArray(payload.otherAddress) ? payload.otherAddress : []).forEach((address, index) =>
    add(`otherAddress.${index}`, address, "C000539", false),
  );
  (Array.isArray(payload.entityOtherTransliteratedAddress)
    ? payload.entityOtherTransliteratedAddress
    : []
  ).forEach((address, index) =>
    add(`entityOtherTransliteratedAddress.${index}`, address, "C000539", true),
  );
  return out;
}

type PostalLookup = Map<string, RegExp | null>;
const postalCache = new WeakMap<object, PostalLookup>();

// One pattern per country, compiled once per list version (the rows array is the cache key).
// A country listed twice, or with a pattern that cannot be compiled safely, cannot be checked
// (null): it is reported as not evaluated, never replaced by a weaker pattern.
export function postalPatterns(rows: readonly Readonly<Record<string, string>>[]): PostalLookup {
  let map = postalCache.get(rows);
  if (map) return map;
  map = new Map();
  for (const row of rows) {
    const country = row["country_code"];
    const source = row["regex"];
    if (!country) continue;
    if (map.has(country)) {
      map.set(country, null);
      continue;
    }
    try {
      map.set(country, source ? compileListPattern(source) : null);
    } catch {
      map.set(country, null);
    }
  }
  postalCache.set(rows, map);
  return map;
}

export const MAX_POSTAL_SUGGESTION_LENGTH = 32;

// A-01 rule 4 and the guidance order: try, in this order, and take the first candidate that
// matches the active pattern: (0) capitals and squeezed spaces, (1) remove all spaces,
// (2) remove hyphens, (3) insert one space at each position, (4) insert one hyphen at each
// position. At most 2 + 2 x 33 candidates. A candidate equal to the entered value is never
// offered. The suggestion is only offered; it is never applied.
export function postalSuggestion(value: string, pattern: RegExp): string | undefined {
  const base = normalisePostalCode(value);
  if (base.length === 0 || base.length > MAX_POSTAL_SUGGESTION_LENGTH) return undefined;
  const candidates: string[] = [base, base.replace(/ /g, ""), base.replace(/-/g, "")];
  for (const separator of [" ", "-"]) {
    for (let index = 1; index < base.length; index += 1) {
      candidates.push(base.slice(0, index) + separator + base.slice(index));
    }
  }
  for (const candidate of candidates) {
    if (candidate === value || candidate.length === 0) continue;
    if (testListPattern(pattern, candidate) === true) return candidate;
  }
  return undefined;
}

// The example for a country, only when the active pattern accepts it.
export function postalExampleFor(
  lists: IntakeListSnapshot | undefined,
  country: string,
): string | undefined {
  const postal = lists?.lists?.["POSTAL_CODES"];
  if (!postal || !Array.isArray(postal.rows)) return undefined;
  const pattern = postalPatterns(postal.rows).get(country);
  if (!pattern) return undefined;
  const examples = lists?.lists?.["POSTAL_CODE_EXAMPLES"];
  const row = Array.isArray(examples?.rows)
    ? examples.rows.find((item) => item["country"] === country)
    : undefined;
  const example = row?.["example"];
  // An example that the active pattern refuses would mislead people, so it is not shown.
  return example && testListPattern(pattern, example) === true ? example : undefined;
}

const postalFormat: IntakeRuleDefinition = {
  id: "POSTAL_FORMAT",
  version: "1.1.0",
  req: "A-01",
  checks: ["C000402", "C000539"],
  fields: [
    "legalAddress.postalCode",
    "headquartersAddress.postalCode",
    "otherAddress[].postalCode",
    "entityOtherTransliteratedAddress[].postalCode",
  ],
  dependsOn: [
    "legalAddress.country",
    "headquartersAddress.country",
    "otherAddress[].country",
    "entityOtherTransliteratedAddress[].country",
  ],
  stages: FULL_STAGES,
  lists: ["POSTAL_CODES"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.postal.format", "intake.postal.formatExample"],
  evaluate(payload, run) {
    const list = listOf(run, "POSTAL_CODES");
    const listVersions = versions(run, ["POSTAL_CODES", "POSTAL_CODE_EXAMPLES"]);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const { path, address, formatCheck } of addresses(payload)) {
      const country = text(address.country).trim().toUpperCase();
      const value = text(address.postalCode);
      // An empty postal code is A-02's concern, never a format problem.
      if (!country || !present(value)) continue;
      if (!list) return missingList("POSTAL_CODES");
      const patterns = postalPatterns(list.rows);
      if (!patterns.has(country)) continue;
      const pattern = patterns.get(country);
      if (!pattern) {
        notEvaluated = {
          status: "NOT_EVALUATED",
          unavailable: "UNUSABLE_REFERENCE_DATA",
          reason: `The postal code pattern for ${country} cannot be used.`,
        };
        continue;
      }
      evaluated += 1;
      if (testListPattern(pattern, value) === true) continue;
      const example = postalExampleFor(run.lists, country);
      const suggestion = postalSuggestion(value, pattern);
      issues.push({
        path: `${path}.postalCode`,
        messageKey: example ? "intake.postal.formatExample" : "intake.postal.format",
        value,
        params: example ? { country, example } : { country },
        checks: [formatCheck],
        ...(suggestion ? { suggestion } : {}),
      });
    }
    return outcome(issues, evaluated, listVersions, notEvaluated);
  },
};

// A-02: whether a country needs a postal code. Required when the country is on POSTAL_CODES and
// its POSTAL_CODE_EXAMPLES row does not say required = false (HK, JM and LB in the approved
// configuration). A country not on POSTAL_CODES never needs one. Undefined when a list the
// answer depends on is not available (never read as "not required").
export function postalCodeRequired(
  lists: IntakeListSnapshot | undefined,
  country: string,
): boolean | undefined {
  const postal = lists?.lists?.["POSTAL_CODES"];
  if (!postal || !Array.isArray(postal.rows)) return undefined;
  const code = country.trim().toUpperCase();
  if (!code) return false;
  if (!postal.rows.some((row) => row["country_code"] === code)) return false;
  const examples = lists?.lists?.["POSTAL_CODE_EXAMPLES"];
  if (!examples || !Array.isArray(examples.rows)) return undefined;
  const row = examples.rows.find((item) => item["country"] === code);
  return row?.["required"] !== "false";
}

// Legal, headquarters and other addresses. Transliterated addresses are covered by T-02 (every
// element of the original address must be in its transliteration).
const postalRequired: IntakeRuleDefinition = {
  id: "POSTAL_REQUIRED",
  version: "1.0.0",
  req: "A-02",
  checks: ["C000433"],
  fields: [
    "legalAddress.postalCode",
    "headquartersAddress.postalCode",
    "otherAddress[].postalCode",
  ],
  dependsOn: ["legalAddress.country", "headquartersAddress.country", "otherAddress[].country"],
  stages: FULL_STAGES,
  lists: ["POSTAL_CODES", "POSTAL_CODE_EXAMPLES"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.postal.required"],
  evaluate(payload, run) {
    const listVersions = versions(run, ["POSTAL_CODES", "POSTAL_CODE_EXAMPLES"]);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const { path, address, transliterated } of addresses(payload)) {
      if (transliterated) continue;
      const country = text(address.country).trim().toUpperCase();
      if (!country) continue;
      const required = postalCodeRequired(run.lists, country);
      if (required === undefined) {
        return missingList(listOf(run, "POSTAL_CODES") ? "POSTAL_CODE_EXAMPLES" : "POSTAL_CODES");
      }
      if (!required) continue;
      evaluated += 1;
      if (present(normalisePostalCode(text(address.postalCode)))) continue;
      issues.push({
        path: `${path}.postalCode`,
        messageKey: "intake.postal.required",
        value: "",
        params: { country },
      });
    }
    return outcome(issues, evaluated, listVersions);
  },
};

// ---------------------------------------------------------------------------------------------
// DQC F2: A-03 Region required and valid, A-04 Region at the expected level, A-06 No
// placeholders or punctuation-only values in addresses.
//
// Every address (legal, headquarters, other, transliterated) is checked with its OWN country,
// never the legal jurisdiction. A-05 (region matches the postal code, C000508 / C000529) has no
// local rule: GLEIF's mapping is not published, so only a real GLEIF Pre-Check can decide it.

const REGION_FIELDS = [
  "legalAddress.region",
  "headquartersAddress.region",
  "otherAddress[].region",
  "entityOtherTransliteratedAddress[].region",
];
const COUNTRY_FIELDS = [
  "legalAddress.country",
  "headquartersAddress.country",
  "otherAddress[].country",
  "entityOtherTransliteratedAddress[].country",
];

// GLEIF checks per address: region present (C000524 to C000526), region is an ISO 3166-2 code
// (Report checks C000075, C000351, C000464) and region level (C000508, C000529).
function regionChecks(path: string) {
  if (path === "legalAddress") return { required: "C000524", valid: "C000075", level: "C000508" };
  if (path === "headquartersAddress")
    return { required: "C000525", valid: "C000351", level: "C000508" };
  return { required: "C000526", valid: "C000464", level: "C000529" };
}

const countryOf = (address: CanonicalAddress) => text(address.country).trim().toUpperCase();
const regionOf = (address: CanonicalAddress) => text(address.region).trim();
// A value shown inside a message is kept short; the finding's value keeps the full text.
const shortText = (value: string) => (value.length > 20 ? `${value.slice(0, 20)}…` : value);

function subdivisionVersions(run: IntakeRunContext) {
  const out = versions(run, ["ISO_3166_2", "REGION_LEVELS"]);
  const countries = subdivisionCountries(run.lists);
  if (countries && !out["ISO_3166_2"]) out["ISO_3166_2"] = countries.version;
  return out;
}

const fullListNeeded: IntakeRuleOutcome = {
  status: "NOT_EVALUATED",
  unavailable: "MISSING_REFERENCE_LIST",
  reason: "The full ISO_3166_2 list is needed to check region codes (the server checks them).",
};

// A-03: runs `issueFor` on every address whose country has the wanted requirement.
function regionPresence(
  payload: CanonicalEntityPayload,
  run: IntakeRunContext,
  wanted: RegionRequirement,
  issueFor: (target: AddressTarget, country: string, region: string) => IntakeRuleIssue | null,
): IntakeRuleOutcome {
  const listVersions = subdivisionVersions(run);
  const issues: IntakeRuleIssue[] = [];
  let evaluated = 0;
  for (const target of addresses(payload)) {
    const country = countryOf(target.address);
    if (!country) continue;
    const requirement = regionRequirement(run.lists, country);
    // Unknown is never read as "this country has no subdivisions".
    if (requirement === undefined) return missingList("ISO_3166_2");
    if (requirement !== wanted) continue;
    evaluated += 1;
    const issue = issueFor(target, country, regionOf(target.address));
    if (issue) issues.push(issue);
  }
  return outcome(issues, evaluated, listVersions);
}

const regionRequired: IntakeRuleDefinition = {
  id: "REGION_REQUIRED",
  version: "1.0.0",
  req: "A-03",
  checks: ["C000524", "C000525", "C000526"],
  fields: REGION_FIELDS,
  dependsOn: COUNTRY_FIELDS,
  stages: FULL_STAGES,
  lists: ["ISO_3166_2"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.region.required"],
  evaluate: (payload, run) =>
    regionPresence(payload, run, "REQUIRED", ({ path }, country, region) =>
      region
        ? null
        : {
            path: `${path}.region`,
            messageKey: "intake.region.required",
            value: "",
            params: { country },
            checks: [regionChecks(path).required],
          },
    ),
};

// IL and RU: GLEIF does not require the region, STVR 2.7 does. A warning that needs no staff
// acknowledgement; the client can continue.
const regionRecommended: IntakeRuleDefinition = {
  id: "REGION_RECOMMENDED",
  version: "1.0.0",
  req: "A-03",
  checks: [],
  fields: REGION_FIELDS,
  dependsOn: COUNTRY_FIELDS,
  stages: FULL_STAGES,
  lists: ["ISO_3166_2"],
  evidence: [],
  defaultSeverity: "WARN",
  downgradable: true,
  messageKeys: ["intake.region.recommended"],
  evaluate: (payload, run) =>
    regionPresence(payload, run, "RECOMMENDED", ({ path }, country, region) =>
      region
        ? null
        : {
            path: `${path}.region`,
            messageKey: "intake.region.recommended",
            value: "",
            params: { country },
            needsStaffAck: false,
          },
    ),
};

// STVR 2.7: no region for a country without subdivisions. The form hides the field; this rule
// refuses a region sent directly (API, bulk, old stored data at the staff gates).
const regionNotExpected: IntakeRuleDefinition = {
  id: "REGION_NOT_EXPECTED",
  version: "1.0.0",
  req: "A-03",
  checks: [],
  fields: REGION_FIELDS,
  dependsOn: COUNTRY_FIELDS,
  stages: FULL_STAGES,
  lists: ["ISO_3166_2"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.region.notExpected"],
  evaluate: (payload, run) =>
    regionPresence(payload, run, "NOT_EXPECTED", ({ path }, country, region) =>
      region
        ? {
            path: `${path}.region`,
            messageKey: "intake.region.notExpected",
            value: region,
            params: { country },
          }
        : null,
    ),
};

// The code exists in the ACTIVE ISO_3166_2 list (a subdivision removed from the list is no
// longer valid) and belongs to the address's own country. A code of the right shape that is not
// in the list fails too: only the list decides.
const regionValid: IntakeRuleDefinition = {
  id: "REGION_VALID",
  version: "1.0.0",
  req: "A-03",
  checks: ["C000075", "C000351", "C000464", "C000460"],
  fields: REGION_FIELDS,
  dependsOn: COUNTRY_FIELDS,
  stages: FULL_STAGES,
  lists: ["ISO_3166_2"],
  evidence: [],
  defaultSeverity: "HARD",
  // Report checks: GLEIF refuses the record, so this can never be only a warning.
  downgradable: false,
  messageKeys: ["intake.region.invalid", "intake.region.wrongCountry"],
  evaluate(payload, run) {
    const listVersions = subdivisionVersions(run);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const { path, address } of addresses(payload)) {
      const country = countryOf(address);
      const region = regionOf(address);
      if (!country || !region) continue;
      const requirement = regionRequirement(run.lists, country);
      if (requirement === undefined) return missingList("ISO_3166_2");
      // REGION_NOT_EXPECTED reports a region for a country without subdivisions.
      if (requirement === "NOT_EXPECTED") continue;
      const index = subdivisionIndex(run.lists);
      if (!index) {
        notEvaluated = fullListNeeded;
        continue;
      }
      evaluated += 1;
      const item = index.byCode.get(region);
      if (item?.country === country) continue;
      if (item) {
        issues.push({
          path: `${path}.region`,
          messageKey: "intake.region.wrongCountry",
          value: region,
          params: { region: shortText(region), country },
          checks: ["C000460"],
        });
        continue;
      }
      // "it-mi" -> "IT-MI" is offered (never applied) when the capitalised code is valid here.
      const upper = region.toUpperCase();
      const fixed = upper !== region ? index.byCode.get(upper) : undefined;
      issues.push({
        path: `${path}.region`,
        messageKey: "intake.region.invalid",
        value: region,
        params: { region: shortText(region), country },
        checks: [regionChecks(path).valid],
        ...(fixed?.country === country ? { suggestion: upper } : {}),
      });
    }
    return outcome(issues, evaluated, listVersions, notEvaluated);
  },
};

// A-04: a valid code of a level GLEIF does not expect for the country. A warning that VLA
// acknowledges (E2 lifecycle). It becomes a hard stop only when INTAKE_SEVERITY says HARD AND the
// country's REGION_LEVELS row is approved; an unapproved row always stays a warning, so a global
// severity change cannot enforce an unreviewed reading. A country without a row gets no
// restriction. The example comes from the active list; nothing is replaced automatically.
const regionLevel: IntakeRuleDefinition = {
  id: "REGION_LEVEL",
  version: "1.0.0",
  req: "A-04",
  checks: ["C000508", "C000529"],
  fields: REGION_FIELDS,
  dependsOn: COUNTRY_FIELDS,
  stages: FULL_STAGES,
  lists: ["ISO_3166_2", "REGION_LEVELS"],
  evidence: [],
  defaultSeverity: "WARN",
  downgradable: true,
  messageKeys: ["intake.region.level", "intake.region.levelExample"],
  evaluate(payload, run) {
    const listVersions = subdivisionVersions(run);
    const issues: IntakeRuleIssue[] = [];
    const unapproved = new Set<string>();
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const { path, address } of addresses(payload)) {
      const country = countryOf(address);
      const region = regionOf(address);
      if (!country || !region) continue;
      const index = subdivisionIndex(run.lists);
      if (!index) {
        notEvaluated = fullListNeeded;
        continue;
      }
      const item = index.byCode.get(region);
      // Unknown or wrong-country codes are REGION_VALID's findings.
      if (item?.country !== country) continue;
      const config = regionLevelConfig(run.lists, country);
      if (config === undefined) return missingList("REGION_LEVELS");
      if (config === null) continue;
      evaluated += 1;
      if (isExpectedRegionLevel(config, item)) continue;
      const example = regionLevelExample(run.lists, config, item.code);
      if (!config.approved) unapproved.add(country);
      issues.push({
        path: `${path}.region`,
        messageKey: example ? "intake.region.levelExample" : "intake.region.level",
        value: region,
        params: {
          country,
          region,
          regionType: (item.type || "subdivision").toLowerCase(),
          expectedTypes: config.allowedTypes.map((type) => type.toLowerCase()).join(", "),
          mappingApproved: config.approved ? "true" : "false",
          ...(example ? { example } : {}),
        },
        checks: [regionChecks(path).level],
        needsStaffAck: true,
        ...(config.approved ? {} : { severity: "WARN" as const }),
        identityKey: JSON.stringify([
          country,
          [...config.allowedTypes].sort(),
          [...config.allowedCodes].sort(),
        ]),
      });
    }
    const result = outcome(issues, evaluated, listVersions, notEvaluated);
    return unapproved.size
      ? {
          ...result,
          reason: `REGION_LEVELS mapping not approved for ${[...unapproved].sort().join(", ")}: the finding stays a warning.`,
        }
      : result;
  },
};

// STVR 2.7: the content of one address element is not repeated in another. The city, the
// region's name or the postal code found again as whole words in an address line. Values
// shorter than four characters (after GLEIF normalisation) are not compared, to avoid noise.
// One warning per line, no staff acknowledgement needed; nothing is removed automatically.
const MIN_REPEATED_LENGTH = 4;
const WORD_SEPARATOR = /[^\p{L}\p{N}]+/u;
const wordsOf = (value: string) =>
  value.slice(0, 2000).normalize("NFC").toUpperCase().split(WORD_SEPARATOR).filter(Boolean);

function containsWords(line: readonly string[], words: readonly string[]) {
  if (!words.length || words.length > line.length) return false;
  for (let start = 0; start + words.length <= line.length; start += 1) {
    if (words.every((word, offset) => line[start + offset] === word)) return true;
  }
  return false;
}

const LINE_FIELDS = ["line1", "line2", "line3"] as const;

const addressElementRepeated: IntakeRuleDefinition = {
  id: "ADDRESS_ELEMENT_REPEATED",
  version: "1.0.0",
  req: "A-03",
  checks: [],
  fields: [
    ...LINE_FIELDS.map((line) => `legalAddress.${line}`),
    ...LINE_FIELDS.map((line) => `headquartersAddress.${line}`),
    ...LINE_FIELDS.map((line) => `otherAddress[].${line}`),
    ...LINE_FIELDS.map((line) => `entityOtherTransliteratedAddress[].${line}`),
  ],
  dependsOn: [
    ...["city", "region", "postalCode"].flatMap((field) => [
      `legalAddress.${field}`,
      `headquartersAddress.${field}`,
      `otherAddress[].${field}`,
      `entityOtherTransliteratedAddress[].${field}`,
    ]),
  ],
  stages: FULL_STAGES,
  lists: ["ISO_3166_2"],
  evidence: [],
  defaultSeverity: "WARN",
  downgradable: true,
  messageKeys: ["intake.address.repeatedElement"],
  evaluate(payload, run) {
    const listVersions = subdivisionVersions(run);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const { path, address } of addresses(payload)) {
      const elements: string[] = [text(address.city).trim(), text(address.postalCode).trim()];
      const region = regionOf(address);
      if (region) {
        const index = subdivisionIndex(run.lists);
        const item = index?.byCode.get(region);
        if (!index) notEvaluated = fullListNeeded;
        else if (item?.country === countryOf(address)) elements.push(item.name);
      }
      const compared = elements
        .filter((value) => gleifNormalized(value).length >= MIN_REPEATED_LENGTH)
        .map((value) => ({ value, words: wordsOf(value) }));
      if (!compared.length) continue;
      evaluated += 1;
      for (const line of LINE_FIELDS) {
        const value = text(address[line]);
        if (!present(value)) continue;
        const words = wordsOf(value);
        const repeated = compared.filter((element) => containsWords(words, element.words));
        if (!repeated.length) continue;
        issues.push({
          path: `${path}.${line}`,
          messageKey: "intake.address.repeatedElement",
          value,
          params: {
            value: repeated.map((element) => shortText(element.value)).join(", "),
            normalized: repeated.map((element) => element.words.join(" ")).join(", "),
          },
          needsStaffAck: false,
        });
      }
    }
    return outcome(issues, evaluated, listVersions, notEvaluated);
  },
};

// A-06 (C000440). Placeholders: the additional lines, city, postal code and mail routing, never
// the first line ("Rua das Flores, S/N" is a real address). Whole-value comparison without case,
// with the active PLACEHOLDERS list. A punctuation-only value is ADDRESS_PUNCT_ONLY's finding,
// so one value never gets both.
const PLACEHOLDER_FIELDS = ["line2", "line3", "city", "postalCode", "mailRouting"] as const;
const PUNCTUATION_FIELDS = ["line1", ...PLACEHOLDER_FIELDS] as const;
const addressFieldPatterns = (fields: readonly string[]) =>
  fields.flatMap((field) => [
    `legalAddress.${field}`,
    `headquartersAddress.${field}`,
    `otherAddress[].${field}`,
    `entityOtherTransliteratedAddress[].${field}`,
  ]);

const PLACEHOLDER_MESSAGE: Readonly<Record<(typeof PLACEHOLDER_FIELDS)[number], IntakeMessageKey>> =
  {
    line2: "intake.address.placeholder",
    line3: "intake.address.placeholder",
    mailRouting: "intake.address.placeholder",
    city: "intake.address.requiredValue",
    postalCode: "intake.address.postalPlaceholder",
  };

const addressPlaceholder: IntakeRuleDefinition = {
  id: "ADDRESS_PLACEHOLDER",
  version: "1.0.0",
  req: "A-06",
  checks: ["C000440"],
  fields: addressFieldPatterns(PLACEHOLDER_FIELDS),
  dependsOn: [],
  stages: FULL_STAGES,
  lists: ["PLACEHOLDERS"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: [
    "intake.address.placeholder",
    "intake.address.requiredValue",
    "intake.address.postalPlaceholder",
  ],
  evaluate(payload, run) {
    const listVersions = versions(run, ["PLACEHOLDERS"]);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const { path, address, transliterated } of addresses(payload)) {
      for (const field of PLACEHOLDER_FIELDS) {
        const value = text(address[field]);
        if (!present(value) || isPunctuationOnly(value)) continue;
        const placeholder = isPlaceholderValue(run.lists, value, "address");
        if (placeholder === undefined) return missingList("PLACEHOLDERS");
        evaluated += 1;
        if (!placeholder) continue;
        // Workbook C000440 3.3.1: "NA" is accepted as the city of a transliterated address in
        // Norway.
        if (
          transliterated &&
          field === "city" &&
          countryOf(address) === "NO" &&
          value.trim().toUpperCase() === "NA"
        )
          continue;
        issues.push({
          path: `${path}.${field}`,
          messageKey: PLACEHOLDER_MESSAGE[field],
          value,
          checks: ["C000440"],
        });
      }
    }
    return outcome(issues, evaluated, listVersions);
  },
};

// A-06 (C000440): any populated address field made only of punctuation or symbols, the first
// line included. Letters and digits of any script are accepted.
const addressPunctOnly: IntakeRuleDefinition = {
  id: "ADDRESS_PUNCT_ONLY",
  version: "1.0.0",
  req: "A-06",
  checks: ["C000440"],
  fields: addressFieldPatterns(PUNCTUATION_FIELDS),
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.address.punctuationOnly"],
  evaluate(payload) {
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const { path, address } of addresses(payload)) {
      for (const field of PUNCTUATION_FIELDS) {
        const value = text(address[field]);
        if (!present(value)) continue;
        evaluated += 1;
        if (!isPunctuationOnly(value)) continue;
        issues.push({
          path: `${path}.${field}`,
          messageKey: "intake.address.punctuationOnly",
          value,
          checks: ["C000440"],
        });
      }
    }
    return outcome(issues, evaluated, {});
  },
};

// ---------------------------------------------------------------------------------------------
// Registration entity ID (E-01, E-03, E-04), from the E1 list rules.
//
// Each authority is a "slot": the registration authority, the primary validation authority and
// every other validation authority. The same rule runs on each slot independently, and each
// finding names the GLEIF check of its own slot.

type SlotKind = "RA" | "VA" | "OTHER_VA";

interface AuthoritySlot {
  readonly kind: SlotKind;
  readonly prefix: string;
  readonly ra: string;
  readonly value: string;
}

// GLEIF checks per slot: [required, placeholder or punctuation, never issued].
const SLOT_CHECKS: Readonly<Record<SlotKind, { present: string; never: string }>> = {
  RA: { present: "C000310", never: "C000350" },
  VA: { present: "C000348", never: "C000375" },
  OTHER_VA: { present: "C000349", never: "C000376" },
};

function allAuthoritySlots(payload: CanonicalEntityPayload): AuthoritySlot[] {
  const slots: AuthoritySlot[] = [
    {
      kind: "RA",
      prefix: "",
      ra: text(payload.registrationAuthorityId).trim(),
      value: text(payload.registrationEntityId),
    },
  ];
  const main = payload.validationAuthority;
  if (main && typeof main === "object") {
    slots.push({
      kind: "VA",
      prefix: "validationAuthority.",
      ra: text(main.registrationAuthorityId).trim(),
      value: text(main.registrationEntityId),
    });
  }
  (Array.isArray(payload.otherValidationAuthority) ? payload.otherValidationAuthority : []).forEach(
    (item, index) => {
      if (!item || typeof item !== "object") return;
      slots.push({
        kind: "OTHER_VA",
        prefix: `otherValidationAuthority.${index}.`,
        ra: text(item.registrationAuthorityId).trim(),
        value: text(item.registrationEntityId),
      });
    },
  );
  return slots;
}

// RA777777 is "another validation authority", named in its own field; it has no register
// number rules, so the slot is not checked by the entity ID rules.
const authoritySlots = (payload: CanonicalEntityPayload) =>
  allAuthoritySlots(payload).filter((slot) => slot.ra !== OTHER_VALIDATION_AUTHORITY);

const OTHER_VALIDATION_AUTHORITY = "RA777777";

const ENTITY_ID_FIELDS = [
  "registrationEntityId",
  "validationAuthority.registrationEntityId",
  "otherValidationAuthority[].registrationEntityId",
];
const ENTITY_ID_DEPENDS = [
  "registrationAuthorityId",
  "validationAuthority.registrationAuthorityId",
  "otherValidationAuthority[].registrationAuthorityId",
];

// A slot with a register that is neither "none" (RA999999) nor "other" (RA888888).
const listedRegister = (slot: AuthoritySlot) =>
  !!slot.ra && slot.ra !== NO_REGISTRATION_AUTHORITY && slot.ra !== OTHER_REGISTRATION_AUTHORITY;

type SlotCheck = (
  slot: AuthoritySlot,
  run: IntakeRunContext,
  payload: CanonicalEntityPayload,
) => IntakeRuleOutcome | IntakeRuleIssue | null;

function entityIdRule(
  id: string,
  req: string,
  checks: readonly string[],
  stages: readonly IntakeStage[],
  lists: readonly string[],
  messageKeys: readonly IntakeMessageKey[],
  check: SlotCheck,
  downgradable = false,
  defaultSeverity: IntakeSeverity = "HARD",
): IntakeRuleDefinition {
  return {
    id,
    version: "1.0.0",
    req,
    checks,
    fields: ENTITY_ID_FIELDS,
    dependsOn: ENTITY_ID_DEPENDS,
    stages,
    lists,
    evidence: [],
    defaultSeverity,
    downgradable,
    messageKeys,
    evaluate(payload, run) {
      const issues: IntakeRuleIssue[] = [];
      let evaluated = 0;
      let notEvaluated: IntakeRuleOutcome | undefined;
      for (const slot of authoritySlots(payload)) {
        const answer = check(slot, run, payload);
        if (answer === null) continue;
        if ("status" in answer) {
          if (answer.status === "NOT_EVALUATED") notEvaluated = answer;
          else if (answer.status !== "NOT_APPLICABLE") evaluated += 1;
          continue;
        }
        evaluated += 1;
        issues.push(answer);
      }
      return outcome(issues, evaluated, versions(run, lists), notEvaluated);
    },
  };
}

const PASS: IntakeRuleOutcome = { status: "PASS" };
const PRESENT_CHECKS = ["C000310", "C000348", "C000349"];
const NEVER_CHECKS = ["C000350", "C000375", "C000376"];

const slotIssue = (
  slot: AuthoritySlot,
  messageKey: IntakeMessageKey,
  check: "present" | "never",
): IntakeRuleIssue => ({
  path: `${slot.prefix}registrationEntityId`,
  messageKey,
  value: check === "never" || present(slot.value) ? slot.value : "",
  checks: [SLOT_CHECKS[slot.kind][check]],
  params: { authority: slot.ra },
});

// E-03: a register that always issues numbers needs one. The name of an RA888888 register is
// checked by the OTHER_RA_* rules below.
const entityIdRequired = entityIdRule(
  "ENTITY_ID_REQUIRED",
  "E-03",
  PRESENT_CHECKS,
  FULL_STAGES,
  ["RA_NO_ENTITY_ID"],
  ["intake.entityId.required"],
  (slot, run) => {
    if (!listedRegister(slot)) return null;
    if (present(slot.value)) return PASS;
    const availability = getEntityIdAvailability(run.lists, slot.ra);
    if (!availability) return missingList("RA_NO_ENTITY_ID");
    if (availability !== "always") return { status: "NOT_APPLICABLE" };
    return slotIssue(slot, "intake.entityId.required", "present");
  },
);

// E-04: a register that never issues numbers must not have one. The backend refuses the value;
// it never removes it on its own.
const entityIdNotIssued = entityIdRule(
  "ENTITY_ID_NOT_ISSUED",
  "E-04",
  NEVER_CHECKS,
  FULL_STAGES,
  ["RA_NO_ENTITY_ID"],
  ["intake.entityId.notIssued"],
  (slot, run) => {
    if (!listedRegister(slot) || !present(slot.value)) return null;
    const availability = getEntityIdAvailability(run.lists, slot.ra);
    if (!availability) return missingList("RA_NO_ENTITY_ID");
    if (availability !== ENTITY_ID_NEVER) return PASS;
    return slotIssue(slot, "intake.entityId.notIssued", "never");
  },
);

// E-03: a register that sometimes issues numbers, with an empty number, on a corroborated
// record that is not a fund: a staff warning that the VLA must review (fill in or acknowledge).
const CORROBORATED = new Set(["FULLY_CORROBORATED", "PARTIALLY_CORROBORATED"]);
const STAFF_STAGES: readonly IntakeStage[] = [
  "VLA",
  "PRE_CHECK",
  "SUBMIT_TO_DQM",
  "ISSUE",
  "VALIDATE",
];

const entityIdSometimesMissing = entityIdRule(
  "ENTITY_ID_SOMETIMES_MISSING",
  "E-03",
  PRESENT_CHECKS,
  STAFF_STAGES,
  ["RA_NO_ENTITY_ID"],
  ["intake.entityId.sometimesMissing"],
  (slot, run, payload) => {
    if (!listedRegister(slot) || present(slot.value)) return null;
    const sources = text(payload.registrationInfo?.validationSources).trim().toUpperCase();
    if (!CORROBORATED.has(sources)) return null;
    if (text(payload.entityCategory).trim().toUpperCase() === "FUND") return null;
    const availability = getEntityIdAvailability(run.lists, slot.ra);
    if (!availability) return missingList("RA_NO_ENTITY_ID");
    if (availability !== ENTITY_ID_SOMETIMES) return { status: "NOT_APPLICABLE" };
    return slotIssue(slot, "intake.entityId.sometimesMissing", "present");
  },
  false,
  "WARN",
);

// Placeholder and punctuation checks also run at Fast Track start, where no register is known.
const checksValueText = (slot: AuthoritySlot) =>
  present(slot.value) &&
  slot.ra !== NO_REGISTRATION_AUTHORITY &&
  slot.ra !== OTHER_REGISTRATION_AUTHORITY;

const entityIdPlaceholder = entityIdRule(
  "ENTITY_ID_PLACEHOLDER",
  "E-03",
  PRESENT_CHECKS,
  ALL_STAGES,
  ["PLACEHOLDERS"],
  ["intake.entityId.placeholder"],
  (slot, run) => {
    if (!checksValueText(slot)) return null;
    const placeholder = isPlaceholderValue(run.lists, slot.value, "registrationEntityId");
    if (placeholder === undefined) return missingList("PLACEHOLDERS");
    if (!placeholder) return PASS;
    return slotIssue(slot, "intake.entityId.placeholder", "present");
  },
);

const entityIdPunctuation = entityIdRule(
  "ENTITY_ID_PUNCTUATION",
  "E-03",
  PRESENT_CHECKS,
  ALL_STAGES,
  [],
  ["intake.entityId.punctuation"],
  (slot) => {
    if (!checksValueText(slot)) return null;
    if (!isPunctuationOnly(slot.value)) return PASS;
    return slotIssue(slot, "intake.entityId.punctuation", "present");
  },
);

// E-01 (C000276 registration, C000346 validation, C000347 other validation authority).
const FORMAT_CHECK: Readonly<Record<SlotKind, string>> = {
  RA: "C000276",
  VA: "C000346",
  OTHER_VA: "C000347",
};
export const MAX_ENTITY_ID_SUGGESTION_INPUT = 64;
const upperAscii = (value: string) => value.replace(/[a-z]/g, (char) => char.toUpperCase());

function inputMaskRow(lists: IntakeListSnapshot | undefined, ra: string) {
  const rows = lists?.lists?.["RA_INPUT_MASKS"]?.rows;
  if (!Array.isArray(rows)) return undefined;
  const row = rows.find((item) => item["ra"] === ra);
  return row && !checkInputMask(row["mask"]) ? row : undefined;
}

// The RA_INPUT_MASKS example of a register, only when the active RA pattern accepts it.
export function entityIdExampleFor(
  lists: IntakeListSnapshot | undefined,
  ra: string,
): string | undefined {
  const pattern = entityIdFormatPattern(lists, ra);
  const example = inputMaskRow(lists, ra)?.["example"];
  if (!example || !(pattern instanceof RegExp)) return undefined;
  return testListPattern(pattern, example) === true ? example : undefined;
}

// Guidance E-01 step 2: generic corrections first (remove spaces, capitals, remove punctuation),
// then the register's input mask. Only a candidate that fully matches the active pattern is
// offered, and never the entered value itself. No letter or digit is ever added or replaced;
// only ASCII letters are put in capitals.
export function entityIdSuggestion(
  value: string,
  pattern: RegExp,
  mask: string | undefined,
): string | undefined {
  if (value.length === 0 || value.length > MAX_ENTITY_ID_SUGGESTION_INPUT) return undefined;
  const noSpaces = value.replace(/\s+/g, "");
  const candidates = [
    noSpaces,
    upperAscii(value),
    upperAscii(noSpaces),
    upperAscii(noSpaces).replace(/[\p{P}\p{S}]/gu, ""),
  ];
  if (mask) {
    const masked = applyInputMask(mask, value);
    if (masked) candidates.push(masked);
  }
  for (const candidate of candidates) {
    if (candidate === value || candidate.length === 0) continue;
    if (testListPattern(pattern, candidate) === true) return candidate;
  }
  return undefined;
}

// A value that an E-03 or E-04 rule already reports (placeholder, punctuation only, a number
// for a register that never issues one) gets no format or check-digit finding as well.
function reportedByPrerequisite(slot: AuthoritySlot, run: IntakeRunContext): boolean {
  if (isPunctuationOnly(slot.value)) return true;
  // E-08 runs first: a number that cannot get an LEI gets no format or check-digit finding.
  if (
    slot.kind === "RA" &&
    checkIneligibleEntityId(run.lists, slot.ra, slot.value)?.status === "MATCH"
  )
    return true;
  if (isPlaceholderValue(run.lists, slot.value, "registrationEntityId") === true) return true;
  return getEntityIdAvailability(run.lists, slot.ra) === ENTITY_ID_NEVER;
}

// E-08 (C000535): a registration number of a registration that cannot get an LEI (for example
// Florida fictitious name or trademark numbers, RA000603). Primary registration authority only;
// the validation authorities are not checked. The value is matched exactly as it will be stored.
// No suggestion is ever made: changing a letter or a digit would name another registration.
const entityIdIneligible = entityIdRule(
  "ENTITY_ID_INELIGIBLE",
  "E-08",
  ["C000535"],
  FULL_STAGES,
  ["INELIGIBLE_RA_FORMATS"],
  ["intake.entityId.ineligible", "intake.entityId.ineligibleFlorida"],
  (slot, run) => {
    if (slot.kind !== "RA" || !listedRegister(slot) || !present(slot.value)) return null;
    const result = checkIneligibleEntityId(run.lists, slot.ra, slot.value);
    if (!result) return missingList("INELIGIBLE_RA_FORMATS");
    if (result.status === "NOT_LISTED") return { status: "NOT_APPLICABLE" };
    if (result.status === "UNUSABLE")
      return {
        status: "NOT_EVALUATED",
        unavailable: "UNUSABLE_REFERENCE_DATA",
        reason: `The ineligible pattern of register ${slot.ra} cannot be used.`,
      };
    if (result.status === "NO_MATCH") return PASS;
    return {
      path: "registrationEntityId",
      messageKey:
        result.messageKey === "intake.entityId.ineligibleFlorida"
          ? "intake.entityId.ineligibleFlorida"
          : "intake.entityId.ineligible",
      value: slot.value,
      checks: ["C000535"],
      params: { authority: slot.ra },
    };
  },
);

const entityIdFormat = entityIdRule(
  "ENTITY_ID_FORMAT",
  "E-01",
  ["C000276", "C000346", "C000347"],
  FULL_STAGES,
  ["RA_FORMATS"],
  ["intake.entityId.format", "intake.entityId.formatExample"],
  (slot, run) => {
    if (!listedRegister(slot) || !present(slot.value)) return null;
    if (reportedByPrerequisite(slot, run)) return null;
    const result = checkEntityIdFormat(run.lists, slot.ra, slot.value);
    if (result === "NOT_EVALUATED") {
      return listOf(run, "RA_FORMATS")
        ? {
            status: "NOT_EVALUATED",
            unavailable: "UNUSABLE_REFERENCE_DATA",
            reason: `The format of register ${slot.ra} cannot be used.`,
          }
        : missingList("RA_FORMATS");
    }
    if (result !== "FAIL") return { status: result };
    const pattern = entityIdFormatPattern(run.lists, slot.ra);
    const suggestion =
      pattern instanceof RegExp
        ? entityIdSuggestion(slot.value, pattern, inputMaskRow(run.lists, slot.ra)?.["mask"])
        : undefined;
    const example = entityIdExampleFor(run.lists, slot.ra);
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: example ? "intake.entityId.formatExample" : "intake.entityId.format",
      value: slot.value,
      checks: [FORMAT_CHECK[slot.kind]],
      params: example ? { authority: slot.ra, example } : { authority: slot.ra },
      ...(suggestion ? { suggestion } : {}),
    };
  },
  true,
);

// E-02 (C000501): check digits, from CHECK_DIGIT_REGISTERS rows { ra, algorithm, proven,
// fromCreationDate }. Runs only when the number passed E-01 (C000501 itself requires the format
// match). Proven algorithm: HARD. Algorithm not proven yet: a plain WARN without staff
// acknowledgement. No algorithm (empty): not checked here; GLEIF's Pre-Check still checks it.
// An unknown algorithm id is a configuration error (not evaluated, never a pass).

function utcInstant(value: unknown): Date | undefined {
  if (typeof value !== "string") return undefined;
  const textValue = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(textValue)) {
    const date = new Date(`${textValue}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== textValue
      ? undefined
      : date;
  }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.test(textValue))
    return undefined;
  const date = new Date(textValue);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

const CHECK_DIGIT_MESSAGE: Readonly<Record<string, IntakeMessageKey>> = {
  CNPJ_MOD11: "intake.entityId.cnpjCheckDigit",
};

const entityIdCheckDigit: IntakeRuleDefinition = {
  id: "ENTITY_ID_CHECK_DIGIT",
  version: "1.0.0",
  req: "E-02",
  checks: ["C000501"],
  fields: ENTITY_ID_FIELDS,
  dependsOn: [...ENTITY_ID_DEPENDS, "entityCreationDate"],
  stages: FULL_STAGES,
  lists: ["RA_FORMATS", "CHECK_DIGIT_REGISTERS"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.entityId.checkDigit", "intake.entityId.cnpjCheckDigit"],
  evaluate(payload, run) {
    const listVersions = versions(run, ["RA_FORMATS", "CHECK_DIGIT_REGISTERS"]);
    const issues: IntakeRuleIssue[] = [];
    const notLocal: string[] = [];
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const slot of authoritySlots(payload)) {
      if (!listedRegister(slot) || !present(slot.value)) continue;
      if (reportedByPrerequisite(slot, run)) continue;
      // FAIL: E-01 reports it (no cascade). NOT_APPLICABLE: C000501 needs a format match.
      // NOT_EVALUATED: ENTITY_ID_FORMAT already reports the unusable list.
      if (checkEntityIdFormat(run.lists, slot.ra, slot.value) !== "PASS") continue;
      const list = listOf(run, "CHECK_DIGIT_REGISTERS");
      if (!list) return { ...missingList("CHECK_DIGIT_REGISTERS"), listVersions };
      const row = list.rows.find((item) => item["ra"] === slot.ra);
      if (!row) continue;
      const from = row["fromCreationDate"];
      if (from) {
        const limit = utcInstant(from);
        if (!limit) {
          notEvaluated = {
            status: "NOT_EVALUATED",
            unavailable: "UNUSABLE_REFERENCE_DATA",
            reason: `The creation date condition of register ${slot.ra} cannot be read.`,
          };
          continue;
        }
        const created = utcInstant(payload.entityCreationDate);
        if (!created) {
          notEvaluated = {
            status: "NOT_EVALUATED",
            unavailable: "INVALID_PAYLOAD",
            reason: `The entity creation date is needed to decide whether the check digits of register ${slot.ra} apply.`,
          };
          continue;
        }
        if (created.getTime() < limit.getTime()) continue;
      }
      const algorithm = row["algorithm"] ?? "";
      if (!algorithm) {
        notLocal.push(slot.ra);
        continue;
      }
      const result = runCheckDigitAlgorithm(algorithm, slot.value);
      if (result === "UNKNOWN_ALGORITHM") {
        notEvaluated = {
          status: "NOT_EVALUATED",
          unavailable: "UNUSABLE_REFERENCE_DATA",
          reason: `Check-digit algorithm ${algorithm} of register ${slot.ra} is not known.`,
        };
        continue;
      }
      evaluated += 1;
      if (result === "VALID") continue;
      const proven = row["proven"] === "true";
      issues.push({
        path: `${slot.prefix}registrationEntityId`,
        messageKey: CHECK_DIGIT_MESSAGE[algorithm] ?? "intake.entityId.checkDigit",
        value: slot.value,
        checks: ["C000501"],
        params: { authority: slot.ra },
        ...(proven ? {} : { severity: "WARN" as const, needsStaffAck: false }),
      });
    }
    const result = outcome(issues, evaluated, listVersions, notEvaluated);
    // Registers with no local algorithm are named, so this is never mistaken for a pass.
    if (result.status === "NOT_APPLICABLE" && notLocal.length)
      return {
        ...result,
        reason: `No local check-digit algorithm for ${[...new Set(notLocal)].join(", ")}.`,
      };
    return result;
  },
};

// E-03 (C000349, consultation 3.6.0): the code of another validation authority is a register
// code, never only digits. This is about the code, not the entity ID: a numeric ID is fine.
const otherVaCodeDigitsOnly: IntakeRuleDefinition = {
  id: "OTHER_VA_CODE_DIGITS_ONLY",
  version: "1.0.0",
  req: "E-03",
  checks: ["C000349"],
  fields: ["otherValidationAuthority[].registrationAuthorityId"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.otherAuthority.codeDigitsOnly"],
  evaluate(payload) {
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const slot of allAuthoritySlots(payload)) {
      if (slot.kind !== "OTHER_VA" || !slot.ra) continue;
      evaluated += 1;
      if (/^\d+$/.test(gleifNormalized(slot.ra)))
        issues.push({
          path: `${slot.prefix}registrationAuthorityId`,
          messageKey: "intake.otherAuthority.codeDigitsOnly",
          value: slot.ra,
        });
    }
    return outcome(issues, evaluated, {});
  },
};

// ---------------------------------------------------------------------------------------------
// E-06 and E-07: which register codes may be used in which role.

// RA777777 and RA888888 stand for a register that is not on GLEIF's list; their names are
// checked by E-05. They are not register codes to compare or look up here.
const namedElsewhere = (code: string) =>
  code === OTHER_VALIDATION_AUTHORITY || code === OTHER_REGISTRATION_AUTHORITY;
const otherVaSlots = (payload: CanonicalEntityPayload) =>
  allAuthoritySlots(payload).filter((slot) => slot.kind === "OTHER_VA" && !!slot.ra);

// E-06: RA999999 ("no register") is never another validation authority. Local STVR rule; it is
// not reported as a GLEIF check result.
const otherVaIsRa999999: IntakeRuleDefinition = {
  id: "OTHER_VA_IS_RA999999",
  version: "1.0.0",
  req: "E-06",
  checks: [],
  fields: ["otherValidationAuthority[].registrationAuthorityId"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.entityId.otherAuthorityNoRegister"],
  evaluate(payload) {
    const slots = otherVaSlots(payload);
    const issues: IntakeRuleIssue[] = slots
      .filter((slot) => slot.ra === NO_REGISTRATION_AUTHORITY)
      .map((slot) => ({
        path: `${slot.prefix}registrationAuthorityId`,
        messageKey: "intake.entityId.otherAuthorityNoRegister",
        value: slot.ra,
      }));
    return outcome(issues, slots.length, {});
  },
};

// E-06: the same register twice among the other validation authorities. Different entity IDs do
// not make it a different authority. The later rows are reported; nothing is merged or removed.
// RA999999 has its own finding; RA777777/RA888888 rows are named registers (E-05).
const otherVaDuplicate: IntakeRuleDefinition = {
  id: "OTHER_VA_DUPLICATE",
  version: "1.0.0",
  req: "E-06",
  checks: [],
  fields: ["otherValidationAuthority[].registrationAuthorityId"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.entityId.otherAuthorityDuplicate"],
  evaluate(payload) {
    const slots = otherVaSlots(payload);
    const seen = new Map<string, number>();
    const issues: IntakeRuleIssue[] = [];
    slots.forEach((slot) => {
      const code = slot.ra.toUpperCase();
      if (code === NO_REGISTRATION_AUTHORITY || namedElsewhere(code)) return;
      const index = Number(slot.prefix.split(".")[1]);
      const first = seen.get(code);
      if (first === undefined) {
        seen.set(code, index);
        return;
      }
      issues.push({
        path: `${slot.prefix}registrationAuthorityId`,
        messageKey: "intake.entityId.otherAuthorityDuplicate",
        value: slot.ra,
        params: { authority: slot.ra, row: String(first + 1) },
      });
    });
    return outcome(issues, slots.length, {});
  },
};

// E-06 (C000521): another validation authority must be on the active GLEIF RA list. A code that
// the published record already had (trusted server evidence context.evidence
// .issuedOtherValidationAuthorities) is reported as "no longer on the list" and, under Decision
// 10, as a warning that VLA must acknowledge or correct; a code entered now is HARD. The RA list
// has no replacement data, so no replacement is ever suggested. Needs RA_LIST (server only).
const issuedOtherVaCodes = (run: IntakeRunContext): ReadonlySet<string> => {
  const value = run.context.evidence?.["issuedOtherValidationAuthorities"];
  return new Set(
    Array.isArray(value) ? value.filter((code): code is string => typeof code === "string") : [],
  );
};
const otherVaCodeCurrent: IntakeRuleDefinition = {
  id: "OTHER_VA_CODE_CURRENT",
  version: "1.0.0",
  req: "E-06",
  checks: ["C000521"],
  fields: ["otherValidationAuthority[].registrationAuthorityId"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: ["RA_LIST"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.entityId.otherAuthorityInvalid", "intake.entityId.otherAuthorityRetired"],
  evaluate(payload, run) {
    const slots = otherVaSlots(payload).filter(
      (slot) =>
        slot.ra !== NO_REGISTRATION_AUTHORITY &&
        !namedElsewhere(slot.ra) &&
        // Only digits: OTHER_VA_CODE_DIGITS_ONLY reports it.
        !/^\d+$/.test(gleifNormalized(slot.ra)),
    );
    if (!slots.length) return { status: "NOT_APPLICABLE" };
    const listVersions = versions(run, ["RA_LIST"]);
    const issued = issuedOtherVaCodes(run);
    const issues: IntakeRuleIssue[] = [];
    for (const slot of slots) {
      const current = isCurrentRaCode(run.lists, slot.ra);
      if (current === undefined) return { ...missingList("RA_LIST"), listVersions };
      if (current) continue;
      const historical = issued.has(slot.ra);
      issues.push({
        path: `${slot.prefix}registrationAuthorityId`,
        messageKey: historical
          ? "intake.entityId.otherAuthorityRetired"
          : "intake.entityId.otherAuthorityInvalid",
        value: slot.ra,
        checks: ["C000521"],
        params: { authority: slot.ra },
        // Decision 10: kept on the published record, so VLA reviews it (acknowledge or correct).
        ...(historical ? { severity: "WARN" as const, needsStaffAck: true } : {}),
      });
    }
    return outcome(issues, slots.length, listVersions);
  },
};

// E-07 (C000528): a register on OTHER_VALIDATION_AUTHORITY_ONLY may be used only as another
// validation authority, never as the registration authority or the main validation authority.
// An explicitly empty active list restricts nothing; a missing list is NOT_EVALUATED.
const raOnlyAsOtherVa: IntakeRuleDefinition = {
  id: "RA_ONLY_AS_OTHER_VA",
  version: "1.0.0",
  req: "E-07",
  checks: ["C000528"],
  fields: ["registrationAuthorityId", "validationAuthority.registrationAuthorityId"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: ["OTHER_VALIDATION_AUTHORITY_ONLY"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.entityId.otherAuthorityOnly"],
  evaluate(payload, run) {
    const slots = allAuthoritySlots(payload).filter(
      (slot) => (slot.kind === "RA" || slot.kind === "VA") && listedRegister(slot),
    );
    if (!slots.length) return { status: "NOT_APPLICABLE" };
    const listVersions = versions(run, ["OTHER_VALIDATION_AUTHORITY_ONLY"]);
    const issues: IntakeRuleIssue[] = [];
    for (const slot of slots) {
      const only = isOtherValidationAuthorityOnly(run.lists, slot.ra);
      if (only === undefined)
        return { ...missingList("OTHER_VALIDATION_AUTHORITY_ONLY"), listVersions };
      if (only)
        issues.push({
          path: `${slot.prefix}registrationAuthorityId`,
          messageKey: "intake.entityId.otherAuthorityOnly",
          value: slot.ra,
          checks: ["C000528"],
          params: { authority: slot.ra },
        });
    }
    return outcome(issues, slots.length, listVersions);
  },
};

// ---------------------------------------------------------------------------------------------
// E-05: the name of a register that is not on GLEIF's list.
//
// Registration authority RA888888 (C000340): the existing storage and CDF mapper keep the name
// in the entity ID field (registrationEntityId -> OtherRegistrationAuthorityID), so that field is
// checked. Primary validation authority RA777777 or RA888888 (C000339): the name is
// validationAuthority.otherRegistrationAuthorityId (stored otherValidationAuthorityId).
// The checks run in a fixed order and only the first problem is reported, so one bad value gives
// one finding.

type NameProblem =
  | "REQUIRED"
  | "PUNCT_ONLY"
  | "PLACEHOLDER"
  | "LOOKS_LIKE_CODE"
  | "DIGITS_ONLY"
  | "EQUALS_LEGAL_NAME";

interface NameTarget {
  readonly path: string;
  readonly value: string;
  readonly fullChecks: boolean;
}

function registrationNameTarget(payload: CanonicalEntityPayload): NameTarget | null {
  if (text(payload.registrationAuthorityId).trim() !== OTHER_REGISTRATION_AUTHORITY) return null;
  return {
    path: "registrationEntityId",
    value: text(payload.registrationEntityId),
    fullChecks: true,
  };
}

function validationNameTarget(payload: CanonicalEntityPayload): NameTarget | null {
  const main = payload.validationAuthority;
  if (!main || typeof main !== "object") return null;
  const ra = text(main.registrationAuthorityId).trim();
  if (ra !== OTHER_VALIDATION_AUTHORITY && ra !== OTHER_REGISTRATION_AUTHORITY) return null;
  return {
    path: "validationAuthority.otherRegistrationAuthorityId",
    value: text(main.otherRegistrationAuthorityId),
    fullChecks: false,
  };
}

// Returns the first problem, "UNAVAILABLE" when the Placeholders list is needed but missing,
// or null when the name is acceptable.
function nameProblem(
  target: NameTarget,
  run: IntakeRunContext,
  payload: CanonicalEntityPayload,
): NameProblem | "UNAVAILABLE" | null {
  if (!present(target.value)) return "REQUIRED";
  if (isPunctuationOnly(target.value)) return "PUNCT_ONLY";
  const placeholder = isPlaceholderValue(run.lists, target.value, "registrationEntityId");
  if (placeholder === undefined) return "UNAVAILABLE";
  if (placeholder) return "PLACEHOLDER";
  if (!target.fullChecks) return null;
  const normalized = gleifNormalized(target.value);
  if (/^RA\d{6}$/.test(normalized)) return "LOOKS_LIKE_CODE";
  if (/^\d+$/.test(normalized)) return "DIGITS_ONLY";
  if (present(payload.legalName) && normalized === gleifNormalized(payload.legalName))
    return "EQUALS_LEGAL_NAME";
  return null;
}

const NAME_MESSAGES: Readonly<Record<NameProblem, IntakeMessageKey>> = {
  REQUIRED: "intake.otherAuthority.required",
  PUNCT_ONLY: "intake.otherAuthority.punctuationOnly",
  PLACEHOLDER: "intake.otherAuthority.placeholder",
  LOOKS_LIKE_CODE: "intake.otherAuthority.looksLikeCode",
  DIGITS_ONLY: "intake.otherAuthority.digitsOnly",
  EQUALS_LEGAL_NAME: "intake.otherAuthority.equalsLegalName",
};

function nameRule(
  id: string,
  problem: NameProblem,
  check: string,
  target: (payload: CanonicalEntityPayload) => NameTarget | null,
): IntakeRuleDefinition {
  const registration = check === "C000340";
  const lists = problem === "REQUIRED" || problem === "PUNCT_ONLY" ? [] : ["PLACEHOLDERS"];
  return {
    id,
    version: "1.0.0",
    req: "E-05",
    checks: [check],
    fields: [
      registration ? "registrationEntityId" : "validationAuthority.otherRegistrationAuthorityId",
    ],
    dependsOn: registration
      ? ["registrationAuthorityId", ...(problem === "EQUALS_LEGAL_NAME" ? ["legalName"] : [])]
      : ["validationAuthority.registrationAuthorityId"],
    stages: FULL_STAGES,
    lists,
    evidence: [],
    defaultSeverity: "HARD",
    downgradable: false,
    messageKeys: [NAME_MESSAGES[problem]],
    evaluate(payload, run) {
      const found = target(payload);
      if (!found) return { status: "NOT_APPLICABLE" };
      const answer = nameProblem(found, run, payload);
      if (answer === "UNAVAILABLE")
        return problem === "PLACEHOLDER" ? missingList("PLACEHOLDERS") : { status: "PASS" };
      if (answer !== problem) return { status: "PASS", listVersions: versions(run, lists) };
      return {
        status: "FAIL",
        listVersions: versions(run, lists),
        issues: [
          {
            path: found.path,
            messageKey: NAME_MESSAGES[problem],
            value: problem === "REQUIRED" ? "" : found.value,
          },
        ],
      };
    },
  };
}

const otherRaRequired = nameRule(
  "OTHER_RA_REQUIRED",
  "REQUIRED",
  "C000340",
  registrationNameTarget,
);
const otherRaPunctOnly = nameRule(
  "OTHER_RA_PUNCT_ONLY",
  "PUNCT_ONLY",
  "C000340",
  registrationNameTarget,
);
const otherRaPlaceholder = nameRule(
  "OTHER_RA_PLACEHOLDER",
  "PLACEHOLDER",
  "C000340",
  registrationNameTarget,
);
const otherRaLooksLikeCode = nameRule(
  "OTHER_RA_LOOKS_LIKE_CODE",
  "LOOKS_LIKE_CODE",
  "C000340",
  registrationNameTarget,
);
const otherRaDigitsOnly = nameRule(
  "OTHER_RA_DIGITS_ONLY",
  "DIGITS_ONLY",
  "C000340",
  registrationNameTarget,
);
const otherRaEqualsLegalName = nameRule(
  "OTHER_RA_EQUALS_LEGAL_NAME",
  "EQUALS_LEGAL_NAME",
  "C000340",
  registrationNameTarget,
);
const otherVaRequired = nameRule("OTHER_VA_REQUIRED", "REQUIRED", "C000339", validationNameTarget);
const otherVaPunctOnly = nameRule(
  "OTHER_VA_PUNCT_ONLY",
  "PUNCT_ONLY",
  "C000339",
  validationNameTarget,
);
const otherVaPlaceholder = nameRule(
  "OTHER_VA_PLACEHOLDER",
  "PLACEHOLDER",
  "C000339",
  validationNameTarget,
);

// ---------------------------------------------------------------------------------------------
// Rules of the existing check engine (entitySubmissionRuleRegistry), run through validateCheck,
// so the same implementation serves the CDF checks and the intake channels.

const DQC_STAGE: Readonly<Record<IntakeStage, DqcStage>> = {
  DRAFT: "CLIENT_SUBMISSION",
  CLIENT_SUBMISSION: "CLIENT_SUBMISSION",
  FAST_TRACK_START: "CLIENT_SUBMISSION",
  VLA: "VLA",
  PRE_CHECK: "PRE_CHECK",
  SUBMIT_TO_DQM: "VLA",
  ISSUE: "ISSUE",
  VALIDATE: "CLIENT_SUBMISSION",
};

function engineRule(
  id: string,
  req: string,
  checkId: string,
  checkVersion: string,
  field: string,
  dependsOn: readonly string[],
  stages: readonly IntakeStage[],
  messageKey: (payload: CanonicalEntityPayload) => IntakeMessageKey,
  messageKeys: readonly IntakeMessageKey[],
  value: (payload: CanonicalEntityPayload) => string,
): IntakeRuleDefinition {
  return {
    id,
    version: checkVersion,
    req,
    checks: [checkId],
    fields: [field],
    dependsOn,
    stages,
    lists: [],
    evidence: [],
    defaultSeverity: "HARD",
    downgradable: false,
    messageKeys,
    evaluate(payload, run) {
      const result = validateCheck(
        checkId,
        run.record(),
        {
          workflow: run.context.workflow,
          stage: DQC_STAGE[run.context.stage],
          now: run.now,
          // These checks use no reference list. The lists are not passed: a large one (CITY_NAMES)
          // passes the engine's input size limit, and then the check could never run.
        },
        entitySubmissionRuleRegistry,
        checkVersion,
      );
      const status = result.checkResults[0]?.status ?? "NOT_EVALUATED";
      if (status === "FAIL") {
        return {
          status,
          issues: [{ path: field, messageKey: messageKey(payload), value: value(payload) }],
        };
      }
      if (status === "ERROR" || status === "NOT_EVALUATED") {
        return {
          status,
          unavailable: status === "ERROR" ? "EXECUTION_ERROR" : "MISSING_REFERENCE_LIST",
          reason: result.unavailableChecks[0]?.details ?? "The check could not run.",
        };
      }
      return { status };
    },
  };
}

const legalNamePlausible = engineRule(
  "LEGAL_NAME_PLAUSIBLE",
  "P-04",
  "C000020",
  "3.0.0",
  "legalName",
  [],
  ALL_STAGES,
  (payload) => (present(payload.legalName) ? "intake.name.placeholder" : "intake.name.required"),
  ["intake.name.required", "intake.name.placeholder"],
  (payload) => text(payload.legalName),
);

const entityIdNotAllowed = engineRule(
  "ENTITY_ID_NOT_ALLOWED",
  "E-04",
  "C000292",
  "3.0.0",
  "registrationEntityId",
  ["registrationAuthorityId"],
  FULL_STAGES,
  () => "intake.entityId.notAllowed",
  ["intake.entityId.notAllowed"],
  (payload) => text(payload.registrationEntityId),
);

const entityCategoryRequired = engineRule(
  "ENTITY_CATEGORY_REQUIRED",
  "P-04",
  "C000333",
  "3.0.0",
  "entityCategory",
  [],
  FULL_STAGES.filter((stage) => stage !== "DRAFT"),
  () => "intake.category.required",
  ["intake.category.required"],
  (payload) => text(payload.entityCategory),
);

// ---------------------------------------------------------------------------------------------
// L-02: a real legal form name when the ELF code is 8888 or 9999. The "required" part was a Yup
// rule in the client form; the placeholder part is the E1 Placeholders list rule.

const OTHER_ELF = new Set(["8888", "9999"]);
const otherElf = (payload: CanonicalEntityPayload) =>
  OTHER_ELF.has(text(payload.entityLegalFormCode).trim());

const legalFormOtherNameRequired: IntakeRuleDefinition = {
  id: "LEGAL_FORM_OTHER_NAME_REQUIRED",
  version: "1.0.0",
  req: "L-02",
  checks: ["C000343"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode"],
  stages: FULL_STAGES.filter((stage) => stage !== "DRAFT"),
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.otherNameRequired"],
  evaluate(payload) {
    if (!otherElf(payload)) return { status: "NOT_APPLICABLE" };
    if (present(payload.otherEntityLegalFormName)) return { status: "PASS" };
    return {
      status: "FAIL",
      issues: [
        {
          path: "otherEntityLegalFormName",
          messageKey: "intake.legalForm.otherNameRequired",
          value: "",
        },
      ],
    };
  },
};

const legalFormOtherNamePlaceholder: IntakeRuleDefinition = {
  id: "LEGAL_FORM_OTHER_NAME_PLACEHOLDER",
  version: "1.0.0",
  req: "L-02",
  checks: ["C000343"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode"],
  stages: FULL_STAGES,
  lists: ["PLACEHOLDERS"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.placeholder", "intake.legalForm.punctuation"],
  evaluate(payload, run) {
    const value = text(payload.otherEntityLegalFormName);
    if (!otherElf(payload) || !present(value)) return { status: "NOT_APPLICABLE" };
    const listVersions = versions(run, ["PLACEHOLDERS"]);
    const path = "otherEntityLegalFormName";
    if (isPunctuationOnly(value)) {
      return {
        status: "FAIL",
        listVersions,
        issues: [{ path, messageKey: "intake.legalForm.punctuation", value }],
      };
    }
    const placeholder = isPlaceholderValue(run.lists, value, "otherLegalForm");
    if (placeholder === undefined) return missingList("PLACEHOLDERS");
    return placeholder
      ? {
          status: "FAIL",
          listVersions,
          issues: [{ path, messageKey: "intake.legalForm.placeholder", value }],
        }
      : { status: "PASS", listVersions };
  },
};

// L-02 (C000343): the text must contain a letter. A punctuation-only value or a placeholder is
// reported by the rule above, so it is not reported here again.
const LETTER = /\p{L}/u;

const legalFormTextNoLetters: IntakeRuleDefinition = {
  id: "LEGAL_FORM_TEXT_NO_LETTERS",
  version: "1.0.0",
  req: "L-02",
  checks: ["C000343"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode"],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.noLetters"],
  evaluate(payload, run) {
    const value = text(payload.otherEntityLegalFormName);
    if (!otherElf(payload) || !present(value)) return { status: "NOT_APPLICABLE" };
    if (isPunctuationOnly(value)) return { status: "NOT_APPLICABLE" };
    if (isPlaceholderValue(run.lists, value, "otherLegalForm") === true)
      return { status: "NOT_APPLICABLE" };
    if (LETTER.test(value)) return { status: "PASS" };
    return {
      status: "FAIL",
      issues: [
        { path: "otherEntityLegalFormName", messageKey: "intake.legalForm.noLetters", value },
      ],
    };
  },
};

// L-02 (C000343): the text must not be the legal name (GLEIF normalized). The only exception is
// written in the check: legal name TRUST with legal form text TRUST.
const legalFormTextEqualsLegalName: IntakeRuleDefinition = {
  id: "LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME",
  version: "1.0.0",
  req: "L-02",
  checks: ["C000343"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode", "legalName"],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.equalsLegalName"],
  evaluate(payload) {
    const value = text(payload.otherEntityLegalFormName);
    if (!otherElf(payload) || !present(value) || !present(payload.legalName))
      return { status: "NOT_APPLICABLE" };
    const form = gleifNormalized(value);
    const name = gleifNormalized(payload.legalName);
    if (!form || form !== name || form === "TRUST") return { status: "PASS" };
    return {
      status: "FAIL",
      issues: [
        { path: "otherEntityLegalFormName", messageKey: "intake.legalForm.equalsLegalName", value },
      ],
    };
  },
};

// L-02 / L-01 rule 3: with a listed ELF code the legal form text must be empty.
const legalFormTextNotExpected: IntakeRuleDefinition = {
  id: "LEGAL_FORM_TEXT_NOT_EXPECTED",
  version: "1.0.0",
  req: "L-02",
  checks: [],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode"],
  stages: FULL_STAGES.filter((stage) => stage !== "DRAFT"),
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.notExpected"],
  evaluate(payload) {
    const code = text(payload.entityLegalFormCode).trim();
    const value = text(payload.otherEntityLegalFormName);
    if (!code || otherElf(payload) || !present(value)) return { status: "NOT_APPLICABLE" };
    return {
      status: "FAIL",
      issues: [
        { path: "otherEntityLegalFormName", messageKey: "intake.legalForm.notExpected", value },
      ],
    };
  },
};

// ----------------------------------------------------------------------------- F4: L-01, L-03

// The legal forms for L-01. On the server the whole active ELF_LIST is in the snapshot (same
// revision as every other list), so code membership is complete. In the browser the ELF list is
// not downloaded; the form passes the legal forms it loaded for the selected jurisdiction as
// context.evidence.legalForms = { jurisdiction, rows }. Rows for another jurisdiction (a late
// answer after the person changed the jurisdiction) are not used.
function legalFormSource(
  payload: CanonicalEntityPayload,
  run: IntakeRunContext,
): { index: LegalFormIndex; listVersions: Record<string, string> } | undefined {
  const list = listOf(run, "ELF_LIST");
  if (list)
    return { index: legalFormIndex(list.rows, true), listVersions: versions(run, ["ELF_LIST"]) };
  const given = run.context.evidence?.["legalForms"];
  if (!given || typeof given !== "object") return undefined;
  const { jurisdiction, rows } = given as { jurisdiction?: unknown; rows?: unknown };
  if (
    typeof jurisdiction !== "string" ||
    !Array.isArray(rows) ||
    jurisdiction.trim().toUpperCase() !== text(payload.legalJurisdiction).trim().toUpperCase()
  )
    return undefined;
  return { index: legalFormIndex(rows as Record<string, unknown>[], false), listVersions: {} };
}

// L-01 (C000283): with ELF 8888 or 9999 the legal form text must not be 8888/9999, an ELF code,
// or the name or abbreviation of an active legal form of the legal jurisdiction (or its country).
// Comparison ignores case, spaces, punctuation and accents; abbreviations follow the
// dqc36.intake.legalFormAbbrevMode setting (trusted evidence legalFormAbbreviationMode; missing
// or unknown = folded, the stricter mode). With a listed ELF code, LEGAL_FORM_TEXT_NOT_EXPECTED
// (L-02) already refuses any text, so this rule does not run then.
const legalFormTextIsListed: IntakeRuleDefinition = {
  id: "LEGAL_FORM_TEXT_IS_LISTED",
  version: "1.0.0",
  req: "L-01",
  checks: ["C000283"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["entityLegalFormCode", "legalJurisdiction"],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: [
    "intake.legalForm.textIsListed",
    "intake.legalForm.textIsCode",
    "intake.legalForm.multipleMatches",
  ],
  evaluate(payload, run) {
    const value = text(payload.otherEntityLegalFormName);
    if (!otherElf(payload) || !present(value) || !present(payload.legalJurisdiction))
      return { status: "NOT_APPLICABLE" };
    const source = legalFormSource(payload, run);
    if (!source) return missingList("ELF_LIST");
    const mode = effectiveAbbreviationMode(run.context.evidence?.["legalFormAbbreviationMode"]);
    const result = findListedLegalForm(value, payload.legalJurisdiction, source.index, mode);
    if (result.status === "NO_MATCH") return { status: "PASS", listVersions: source.listVersions };
    if (result.status === "UNKNOWN_CODE")
      return {
        status: "NOT_EVALUATED",
        unavailable: "MISSING_REFERENCE_LIST",
        reason: "Whether the text is an ELF code needs the complete ELF list.",
      };
    const { match } = result;
    const country = text(payload.legalJurisdiction).trim().toUpperCase();
    const params = {
      value: value.trim(),
      country,
      matchType: match.matchType,
      codes: match.codes.join(", "),
      names: match.names.join("; "),
      ...(match.codes.length === 1 ? { code: match.codes[0] as string } : {}),
    };
    const messageKey =
      match.codes.length === 0
        ? "intake.legalForm.textIsCode"
        : match.codes.length === 1
          ? "intake.legalForm.textIsListed"
          : "intake.legalForm.multipleMatches";
    return {
      status: "FAIL",
      listVersions: source.listVersions,
      // No suggestion: the fix is another field (choose the code), never a new free text.
      issues: [{ path: "otherEntityLegalFormName", messageKey, value, params }],
    };
  },
};

// L-03 (C000541): for a register number that fits a pattern of the active ELF_ENTITY_ID_REGEX
// list (country part of the legal jurisdiction: GB, IN), the ELF code must be one of the codes of
// the matching rows. Not run when no ELF code is chosen (the required rule handles that) or when
// E-08 already refused the number as ineligible.
const legalFormVsEntityId: IntakeRuleDefinition = {
  id: "LEGAL_FORM_VS_ENTITY_ID",
  version: "1.0.0",
  req: "L-03",
  checks: ["C000541"],
  fields: ["entityLegalFormCode"],
  dependsOn: ["registrationEntityId", "legalJurisdiction", "registrationAuthorityId"],
  stages: FULL_STAGES,
  lists: ["ELF_ENTITY_ID_REGEX"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.legalForm.entityIdMismatch"],
  evaluate(payload, run) {
    const code = text(payload.entityLegalFormCode).trim();
    if (!code) return { status: "NOT_APPLICABLE" };
    const ra = text(payload.registrationAuthorityId).trim();
    const number = text(payload.registrationEntityId);
    if (ra && checkIneligibleEntityId(run.lists, ra, number)?.status === "MATCH")
      return { status: "NOT_APPLICABLE" };
    const allowed = getAllowedLegalFormsForEntityId(payload.legalJurisdiction, number, run.lists);
    if (allowed.status === "UNAVAILABLE")
      return listOf(run, "ELF_ENTITY_ID_REGEX")
        ? {
            status: "NOT_EVALUATED",
            unavailable: "UNUSABLE_REFERENCE_DATA",
            reason: allowed.reason,
          }
        : missingList("ELF_ENTITY_ID_REGEX");
    const listVersions = versions(run, ["ELF_ENTITY_ID_REGEX"]);
    if (allowed.status !== "MATCH") return { status: "NOT_APPLICABLE", listVersions };
    if (allowed.codes.includes(code)) return { status: "PASS", listVersions };
    return {
      status: "FAIL",
      listVersions,
      issues: [
        {
          path: "entityLegalFormCode",
          messageKey: "intake.legalForm.entityIdMismatch",
          value: code,
          params: {
            country: text(payload.legalJurisdiction).trim().toUpperCase(),
            currentElf: code,
            codes: allowed.codes.join(", "),
            names: allowed.names.join("; "),
          },
          // Only one fitting code: it can be offered. Several: the person chooses.
          ...(allowed.codes.length === 1 ? { suggestion: allowed.codes[0] as string } : {}),
        },
      ],
    };
  },
};

// L-02: ELF 8888 needs the date of the request to GLEIF and a DQM confirmation that the text is
// the one in the request. Issue stage only. The backend supplies context.evidence.elfRequest
// (null when nothing is recorded); when it does not, the rule cannot run (fail closed).
const elfRequestEvidence: IntakeRuleDefinition = {
  id: "ELF_REQUEST_EVIDENCE",
  version: "1.0.0",
  req: "L-02",
  checks: [],
  fields: ["elfRequestDate"],
  dependsOn: ["entityLegalFormCode", "otherEntityLegalFormName"],
  stages: ["ISSUE"],
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: [
    "intake.legalForm.elfRequestDateMissing",
    "intake.legalForm.elfRequestDateFuture",
    "intake.legalForm.elfConfirmationRequired",
  ],
  evaluate(payload, run) {
    if (text(payload.entityLegalFormCode).trim() !== "8888") return { status: "NOT_APPLICABLE" };
    const evidence = run.context.evidence;
    if (!evidence || !Object.prototype.hasOwnProperty.call(evidence, "elfRequest"))
      return {
        status: "NOT_EVALUATED",
        unavailable: "MISSING_EVIDENCE",
        reason: "The ELF request evidence was not supplied.",
      };
    const record = evidence["elfRequest"] as ElfRequestEvidence | null;
    const date = record?.date;
    const path = "elfRequestDate";
    if (!date)
      return {
        status: "FAIL",
        issues: [{ path, messageKey: "intake.legalForm.elfRequestDateMissing", value: "" }],
      };
    const checked = checkElfRequestDate(date, run.now);
    if (checked !== "OK")
      return {
        status: "FAIL",
        issues: [
          {
            path,
            messageKey:
              checked === "FUTURE"
                ? "intake.legalForm.elfRequestDateFuture"
                : "intake.legalForm.elfRequestDateMissing",
            value: String(date),
          },
        ],
      };
    if (!elfConfirmationMatches(record, "8888", text(payload.otherEntityLegalFormName)))
      return {
        status: "FAIL",
        issues: [
          {
            path: "otherEntityLegalFormName",
            messageKey: "intake.legalForm.elfConfirmationRequired",
            value: text(payload.otherEntityLegalFormName),
          },
        ],
      };
    return { status: "PASS" };
  },
};

// ---------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------
// DQC F5: successor names (N-01, C000462) and alternative-language names (N-02, C000527).

// At most this many events and other names are looked at (the same bound as other lists).
const MAX_F5_ITEMS = 500;

// Every populated successor name: the record-level one and one per legal entity event. Each has
// its own path, so every event is checked on its own. A missing or empty name is not checked
// here: whether a successor name is required is the existing event rule's decision.
function successorNames(payload: CanonicalEntityPayload): { path: string; value: string }[] {
  const out: { path: string; value: string }[] = [];
  const record = payload.successorEntity;
  if (record && typeof record === "object" && present(record.name))
    out.push({ path: "successorEntity.name", value: record.name });
  const events = Array.isArray(payload.events) ? payload.events.slice(0, MAX_F5_ITEMS) : [];
  events.forEach((event, index) => {
    if (!event || typeof event !== "object") return;
    const name = (event as { successorEntityName?: unknown }).successorEntityName;
    if (present(name)) out.push({ path: `events.${index}.successorEntityName`, value: name });
  });
  return out;
}
const SUCCESSOR_FIELDS = ["successorEntity.name", "events[].successorEntityName"];

// N-01 (C000462): a successor name must not be a placeholder. Whole value, any letter case
// ($CASE_INSENSITIVE); spaces are tidied as for every placeholder check. "Unknown Ventures
// Limited" is not a placeholder. A punctuation-only value is left to the next rule, so a value
// gets one finding. Without PLACEHOLDERS the rule is not evaluated (never a pass).
const successorNamePlaceholder: IntakeRuleDefinition = {
  id: "SUCCESSOR_NAME_PLACEHOLDER",
  version: "1.0.0",
  req: "N-01",
  checks: ["C000462"],
  fields: SUCCESSOR_FIELDS,
  dependsOn: [],
  stages: FULL_STAGES,
  lists: ["PLACEHOLDERS"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.name.successorPlaceholder"],
  evaluate(payload, run) {
    const listVersions = versions(run, ["PLACEHOLDERS"]);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const { path, value } of successorNames(payload)) {
      if (isPunctuationOnly(value)) continue;
      const placeholder = isPlaceholderValue(run.lists, value, "successorName");
      if (placeholder === undefined) return missingList("PLACEHOLDERS");
      evaluated += 1;
      if (placeholder)
        issues.push({
          path,
          messageKey: "intake.name.successorPlaceholder",
          value,
          params: { value },
        });
    }
    return outcome(issues, evaluated, listVersions);
  },
};

// N-01 (C000462): a successor name must not be only punctuation or symbols. The same character
// classes as A-06 and E-03 (isPunctuationOnly); letters and digits of any script are accepted.
const successorNamePunctOnly: IntakeRuleDefinition = {
  id: "SUCCESSOR_NAME_PUNCT_ONLY",
  version: "1.0.0",
  req: "N-01",
  checks: ["C000462"],
  fields: SUCCESSOR_FIELDS,
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.name.successorPunctuationOnly"],
  evaluate(payload) {
    const issues: IntakeRuleIssue[] = [];
    const names = successorNames(payload);
    for (const { path, value } of names) {
      if (isPunctuationOnly(value))
        issues.push({ path, messageKey: "intake.name.successorPunctuationOnly", value });
    }
    return outcome(issues, names.length, {});
  },
};

const PREVIOUS_LEGAL_NAME = "PREVIOUS_LEGAL_NAME";
const ALTERNATIVE_LANGUAGE_LEGAL_NAME = "ALTERNATIVE_LANGUAGE_LEGAL_NAME";
const nameType = (value: unknown) => (typeof value === "string" ? value.trim().toUpperCase() : "");

// N-02 (C000527): an alternative-language legal name must not be the same as a previous legal name
// of the record. Exact comparison after normaliseText only: no case folding, no accent folding, no
// punctuation removal ("ALPHA LTDA" is not "Alpha Ltda"). The language tag does not matter. Each
// conflicting alternative-language item gets its own finding; previous names are never touched.
// Other name pairs (trading names, two previous names, ...) are not part of this rule.
const altNameEqualsPrevious: IntakeRuleDefinition = {
  id: "ALT_NAME_EQUALS_PREVIOUS",
  version: "1.0.0",
  req: "N-02",
  checks: ["C000527"],
  fields: ["otherEntityNames[].name"],
  dependsOn: ["otherEntityNames[].type"],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.name.alternativeEqualsPrevious"],
  evaluate(payload) {
    const names = Array.isArray(payload.otherEntityNames)
      ? payload.otherEntityNames.slice(0, MAX_F5_ITEMS)
      : [];
    // Normalised previous name -> its first position (1-based, as shown on screen).
    const previous = new Map<string, number>();
    const alternatives: { index: number; value: string }[] = [];
    names.forEach((item, index) => {
      if (!item || typeof item !== "object" || !present(item.name)) return;
      const type = nameType(item.type);
      if (type === PREVIOUS_LEGAL_NAME) {
        const key = normaliseText(item.name);
        if (!previous.has(key)) previous.set(key, index + 1);
      } else if (type === ALTERNATIVE_LANGUAGE_LEGAL_NAME)
        alternatives.push({ index, value: item.name });
    });
    if (!previous.size || !alternatives.length) return outcome([], 0, {});
    const issues: IntakeRuleIssue[] = [];
    for (const { index, value } of alternatives) {
      const row = previous.get(normaliseText(value));
      if (row === undefined) continue;
      issues.push({
        path: `otherEntityNames.${index}.name`,
        messageKey: "intake.name.alternativeEqualsPrevious",
        value,
        params: { value, row: String(row) },
      });
    }
    return outcome(issues, alternatives.length, {});
  },
};

// ---------------------------------------------------------------------------------------------
// DQC F6: T-05 (address language, C000519), T-05 rule 4 (language tags, C000334) and T-06 (legal
// form characters, C000536). The reference data and its preparation live in languages.ts.

const MAX_F6_ITEMS = 50;

// The display name of a language from LANGUAGE_CHARACTERS (for example "Thai"), or the code.
function languageName(lists: IntakeListSnapshot | undefined, code: string): string {
  const preparation = prepareLanguageCharacters(lists);
  const name = preparation.ok ? preparation.prepared.languages.get(code)?.name : undefined;
  return name || code;
}

// "é" -> "é (U+00E9)", so invisible characters (zero width, controls) are still shown.
const describeCharacter = (character: string) =>
  `${character} (U+${(character.codePointAt(0) as number).toString(16).toUpperCase().padStart(4, "0")})`;

const ADDRESS_TEXT_FIELDS = ["line1", "line2", "line3", "city", "region", "postalCode"] as const;

// T-05: a legal or headquarters address in one of the configured countries is tagged with the
// administrative language or an accepted regional language. Each address is checked on its own,
// with its own country. A missing tag is LANGUAGE_TAG_PRESENT's finding, not this rule's.
// The comparison ignores letter case only; the stored tag is never changed.
const addressLocalLanguage: IntakeRuleDefinition = {
  id: "ADDRESS_LOCAL_LANGUAGE",
  version: "1.0.0",
  req: "T-05",
  checks: ["C000519"],
  fields: ["legalAddress.language", "headquartersAddress.language"],
  dependsOn: ["legalAddress.country", "headquartersAddress.country"],
  stages: FULL_STAGES,
  lists: ["ADDRESS_LANGUAGE_BY_COUNTRY", "REGIONAL_LANGUAGES", "LANGUAGE_CHARACTERS"],
  evidence: [],
  defaultSeverity: "WARN",
  downgradable: true,
  messageKeys: ["intake.address.localLanguage", "intake.address.localLanguageRegional"],
  evaluate(payload, run) {
    const listVersions = versions(run, ["ADDRESS_LANGUAGE_BY_COUNTRY", "REGIONAL_LANGUAGES"]);
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    let notEvaluated: IntakeRuleOutcome | undefined;
    for (const path of ["legalAddress", "headquartersAddress"] as const) {
      const address = payload[path];
      if (!address || typeof address !== "object") continue;
      const country = countryOf(address);
      const language = text(address.language).trim();
      if (!country || !language) continue;
      const lookup = addressLanguageFor(run.lists, country);
      if (lookup.status === "UNAVAILABLE") {
        notEvaluated = missingList("ADDRESS_LANGUAGE_BY_COUNTRY");
        continue;
      }
      if (lookup.status === "OUT_OF_SCOPE") continue;
      const { policy } = lookup;
      const key = languageKey(language);
      if (policy.accepted.includes(key)) {
        evaluated += 1;
        continue;
      }
      // Without REGIONAL_LANGUAGES a regional code cannot be ruled out: not evaluated.
      if (!lookup.regionalAvailable) {
        notEvaluated = missingList("REGIONAL_LANGUAGES");
        continue;
      }
      evaluated += 1;
      const alternatives = policy.accepted.filter((code) => code !== policy.expected);
      issues.push({
        path: `${path}.language`,
        messageKey: alternatives.length
          ? "intake.address.localLanguageRegional"
          : "intake.address.localLanguage",
        value: language,
        params: {
          country,
          language: policy.expected,
          languageName: languageName(run.lists, policy.expected),
          ...(alternatives.length ? { codes: alternatives.join(", ") } : {}),
        },
        needsStaffAck: true,
        // The acknowledgement covers this country, these accepted languages and this address
        // text only. A change to any of them makes a new warning.
        identityKey: JSON.stringify([
          country,
          policy.accepted,
          ADDRESS_TEXT_FIELDS.map((field) => text(address[field])),
        ]),
      });
    }
    return outcome(issues, evaluated, listVersions, notEvaluated);
  },
};

// T-05 rule 4 (STVR 2.9; GLEIF C000334): every name and address that is given has a language
// tag. Only fields whose CDF element takes xml:lang are checked. An empty, space-only or missing
// tag is refused; the value is never defaulted to English. Whether the tag is a valid code is
// checked elsewhere (language list, form selects).
interface LanguageTarget {
  readonly path: string;
  readonly given: boolean;
  readonly language: unknown;
}

const addressGiven = (address: CanonicalAddress | undefined) =>
  !!address &&
  typeof address === "object" &&
  ["line1", "line2", "line3", "city", "region", "country", "postalCode"].some((field) =>
    present((address as Record<string, unknown>)[field]),
  );

function languageTargets(payload: CanonicalEntityPayload): LanguageTarget[] {
  const out: LanguageTarget[] = [];
  out.push({
    path: "legalNameLanguage",
    given: present(payload.legalName),
    language: payload.legalNameLanguage,
  });
  for (const path of ["legalAddress", "headquartersAddress"] as const) {
    const address = payload[path];
    out.push({
      path: `${path}.language`,
      given: addressGiven(address),
      language: address?.language,
    });
  }
  const list = <T>(value: readonly T[] | undefined) =>
    Array.isArray(value) ? value.slice(0, MAX_F6_ITEMS) : [];
  list(payload.otherAddress).forEach((address, index) =>
    out.push({
      path: `otherAddress.${index}.language`,
      given: addressGiven(address),
      language: address?.language,
    }),
  );
  list(payload.entityOtherTransliteratedAddress).forEach((address, index) =>
    out.push({
      path: `entityOtherTransliteratedAddress.${index}.language`,
      given: addressGiven(address),
      language: address?.language,
    }),
  );
  for (const key of ["otherEntityNames", "transliteratedOtherEntityNames"] as const)
    list(payload[key]).forEach((name, index) =>
      out.push({
        path: `${key}.${index}.language`,
        given: present(name?.name),
        language: name?.language,
      }),
    );
  return out;
}

const languageTagPresent: IntakeRuleDefinition = {
  id: "LANGUAGE_TAG_PRESENT",
  version: "1.0.0",
  req: "T-05",
  checks: ["C000334"],
  fields: [
    "legalNameLanguage",
    "legalAddress.language",
    "headquartersAddress.language",
    "otherAddress[].language",
    "entityOtherTransliteratedAddress[].language",
    "otherEntityNames[].language",
    "transliteratedOtherEntityNames[].language",
  ],
  dependsOn: ["legalName", "otherEntityNames[].name", "transliteratedOtherEntityNames[].name"],
  // Drafts may be incomplete (P-04): a missing tag is reported from client submission on.
  stages: FULL_STAGES.filter((stage) => stage !== "DRAFT"),
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.language.tagRequired"],
  evaluate(payload) {
    const issues: IntakeRuleIssue[] = [];
    let evaluated = 0;
    for (const target of languageTargets(payload)) {
      if (!target.given) continue;
      evaluated += 1;
      if (present(target.language)) continue;
      issues.push({ path: target.path, messageKey: "intake.language.tagRequired", value: "" });
    }
    return outcome(issues, evaluated, {});
  },
};

// T-06: every character of the free-text legal form is in the legal address language's range or
// in the punctuation row of LANGUAGE_CHARACTERS. Uses the legal address language only. Not
// applicable without a letter, without a language, or when the language is genuinely not on a
// usable list. A missing or unusable list is NOT_EVALUATED, never NOT_APPLICABLE.
const legalFormScript: IntakeRuleDefinition = {
  id: "LEGAL_FORM_SCRIPT",
  version: "1.0.0",
  req: "T-06",
  checks: ["C000536"],
  fields: ["otherEntityLegalFormName"],
  dependsOn: ["legalAddress.language"],
  stages: FULL_STAGES,
  lists: ["LANGUAGE_CHARACTERS"],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: true,
  messageKeys: ["intake.legalForm.scriptMismatch"],
  evaluate(payload, run) {
    const value = text(payload.otherEntityLegalFormName);
    const result = checkLegalFormCharacters(value, payload.legalAddress?.language, run.lists);
    const listVersions = versions(run, ["LANGUAGE_CHARACTERS"]);
    if (result.status === "NOT_APPLICABLE") return { status: "NOT_APPLICABLE", listVersions };
    if (result.status === "NOT_EVALUATED") {
      if (result.reason === "MISSING") return missingList("LANGUAGE_CHARACTERS");
      if (result.reason === "TOO_LONG")
        return {
          status: "NOT_EVALUATED",
          unavailable: "INVALID_PAYLOAD",
          reason: "The legal form text is too long to check.",
        };
      return {
        status: "NOT_EVALUATED",
        unavailable: "UNUSABLE_REFERENCE_DATA",
        reason: "LANGUAGE_CHARACTERS could not be prepared.",
        listVersions,
      };
    }
    if (result.status === "PASS") return { status: "PASS", listVersions };
    return {
      status: "FAIL",
      listVersions,
      issues: [
        {
          path: "otherEntityLegalFormName",
          messageKey: "intake.legalForm.scriptMismatch",
          value,
          params: {
            language: result.language.code,
            languageName: result.language.name || result.language.code,
            characters: result.invalidCharacters.map(describeCharacter).join(", "),
          },
        },
      ],
    };
  },
};

// D-08: no year that starts with 0 (C000394). Checks the raw value, before any parsing.

function dateFields(payload: CanonicalEntityPayload) {
  const out: { path: string; value: unknown }[] = [];
  if (payload.entityCreationDate !== undefined && payload.entityCreationDate !== "")
    out.push({ path: "entityCreationDate", value: payload.entityCreationDate });
  (Array.isArray(payload.events) ? payload.events : []).forEach((event, index) => {
    if (!event || typeof event !== "object") return;
    for (const key of ["effectiveDate", "recordedDate"] as const) {
      const value = event[key];
      if (value !== undefined && value !== "") out.push({ path: `events.${index}.${key}`, value });
    }
  });
  (Array.isArray(payload.relationships) ? payload.relationships : []).forEach((relation, index) => {
    const periods: readonly CanonicalRelationshipPeriod[] = Array.isArray(relation?.periods)
      ? relation.periods
      : [];
    periods.forEach((period, periodIndex) => {
      if (!period || typeof period !== "object") return;
      for (const key of ["startDate", "endDate"] as const) {
        const value = period[key];
        if (value !== undefined && value !== "")
          out.push({ path: `relationships.${index}.periods.${periodIndex}.${key}`, value });
      }
    });
  });
  return out;
}

const dateYear: IntakeRuleDefinition = {
  id: "DATE_YEAR",
  version: "1.0.0",
  req: "D-08",
  checks: ["C000394"],
  fields: [
    "entityCreationDate",
    "events[].effectiveDate",
    "events[].recordedDate",
    "relationships[].periods[].startDate",
    "relationships[].periods[].endDate",
  ],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.date.year"],
  evaluate(payload) {
    const issues: IntakeRuleIssue[] = [];
    const fields = dateFields(payload);
    for (const { path, value } of fields) {
      if (hasFourDigitYear(value)) continue;
      issues.push({
        path,
        messageKey: "intake.date.year",
        value: typeof value === "string" ? value : "",
      });
    }
    return outcome(issues, fields.length, {});
  },
};

// DQC F7 D-09: entity creation date not more than 30 days ahead (C000355). The trusted time is
// run.now (the backend clock; the browser only gives advice). D-08 and invalid dates are reported
// by their own rules, so one wrong value gets one finding. A missing date is not a D-09 problem
// (the presence rules decide whether it is required).

function creationDateFor(payload: CanonicalEntityPayload, run: IntakeRunContext) {
  const value = payload.entityCreationDate;
  // D-08 first: a year that starts with 0 is DATE_YEAR's finding.
  if (value !== undefined && value !== "" && !hasFourDigitYear(value)) return undefined;
  return checkCreationDate(value, run.now);
}

const creationDateInvalid: IntakeRuleDefinition = {
  id: "CREATION_DATE_INVALID",
  version: "1.0.0",
  req: "D-09",
  checks: [],
  fields: ["entityCreationDate"],
  dependsOn: [],
  stages: FULL_STAGES,
  lists: [],
  evidence: [],
  defaultSeverity: "HARD",
  downgradable: false,
  messageKeys: ["intake.creationDate.invalid"],
  evaluate(payload, run) {
    const checked = creationDateFor(payload, run);
    if (!checked || checked.status !== "INVALID")
      return { status: checked ? "PASS" : "NOT_APPLICABLE" };
    const value = payload.entityCreationDate;
    return {
      status: "FAIL",
      issues: [
        {
          path: "entityCreationDate",
          messageKey: "intake.creationDate.invalid",
          value: typeof value === "string" ? value.slice(0, 40) : "",
        },
      ],
    };
  },
};

function creationDateLimitRule(
  id: "CREATION_DATE_TOO_FAR_AHEAD" | "CREATION_DATE_IN_FUTURE",
): IntakeRuleDefinition {
  const tooFar = id === "CREATION_DATE_TOO_FAR_AHEAD";
  const messageKey: IntakeMessageKey = tooFar
    ? "intake.creationDate.tooFarAhead"
    : "intake.creationDate.future";
  return {
    id,
    version: "1.0.0",
    req: "D-09",
    checks: ["C000355"],
    fields: ["entityCreationDate"],
    dependsOn: [],
    stages: FULL_STAGES,
    lists: [],
    evidence: [],
    defaultSeverity: tooFar ? "HARD" : "WARN",
    downgradable: false,
    messageKeys: [messageKey],
    evaluate(payload, run) {
      const checked = creationDateFor(payload, run);
      if (!checked || checked.status === "MISSING" || checked.status === "INVALID")
        return { status: "NOT_APPLICABLE" };
      if (checked.status === "NO_REFERENCE_TIME")
        return {
          status: "NOT_EVALUATED",
          unavailable: "MISSING_EVIDENCE",
          reason: "The trusted current time is not available.",
        };
      if (checked.status !== (tooFar ? "TOO_FAR_AHEAD" : "FUTURE")) return { status: "PASS" };
      return {
        status: "FAIL",
        issues: [
          {
            path: "entityCreationDate",
            messageKey,
            // The identity holds the entered value only (never the current time), so the same
            // date keeps its acknowledgement and a changed date is a new warning.
            value: checked.enteredDate,
            params: {
              enteredDate: checked.enteredDate,
              referenceDate: checked.referenceDate,
              maximumDate: checked.maximumDate,
              maximumFutureDays: MAX_CREATION_DATE_FUTURE_DAYS,
            },
            ...(tooFar ? {} : { needsStaffAck: true }),
          },
        ],
      };
    },
  };
}

const creationDateTooFarAhead = creationDateLimitRule("CREATION_DATE_TOO_FAR_AHEAD");
const creationDateInFuture = creationDateLimitRule("CREATION_DATE_IN_FUTURE");

export const INTAKE_RULES: readonly IntakeRuleDefinition[] = Object.freeze([
  legalNamePlausible,
  entityCategoryRequired,
  postalRequired,
  postalFormat,
  regionRequired,
  regionRecommended,
  regionNotExpected,
  regionValid,
  regionLevel,
  addressElementRepeated,
  addressPlaceholder,
  addressPunctOnly,
  entityIdRequired,
  entityIdNotIssued,
  entityIdNotAllowed,
  entityIdPlaceholder,
  entityIdPunctuation,
  // E-08 before E-01: an ineligible number gets no format or check-digit finding.
  entityIdIneligible,
  entityIdFormat,
  entityIdCheckDigit,
  entityIdSometimesMissing,
  otherVaCodeDigitsOnly,
  otherVaIsRa999999,
  otherVaDuplicate,
  otherVaCodeCurrent,
  raOnlyAsOtherVa,
  otherRaRequired,
  otherRaPunctOnly,
  otherRaPlaceholder,
  otherRaLooksLikeCode,
  otherRaDigitsOnly,
  otherRaEqualsLegalName,
  otherVaRequired,
  otherVaPunctOnly,
  otherVaPlaceholder,
  legalFormOtherNameRequired,
  legalFormOtherNamePlaceholder,
  legalFormTextNoLetters,
  legalFormTextEqualsLegalName,
  legalFormTextIsListed,
  legalFormTextNotExpected,
  // L-03 after the E-08/E-01/E-02 register number rules.
  legalFormVsEntityId,
  elfRequestEvidence,
  successorNamePlaceholder,
  successorNamePunctOnly,
  altNameEqualsPrevious,
  languageTagPresent,
  addressLocalLanguage,
  legalFormScript,
  dateYear,
  creationDateInvalid,
  creationDateTooFarAhead,
  creationDateInFuture,
]);

// Metadata only (no functions), for documentation screens and the P-01 enrichment.
export function listIntakeRules() {
  return INTAKE_RULES.map((rule) => ({
    id: rule.id,
    version: rule.version,
    req: rule.req,
    checks: [...rule.checks],
    fields: [...rule.fields],
    dependsOn: [...rule.dependsOn],
    stages: [...rule.stages],
    lists: [...rule.lists],
    evidence: [...rule.evidence],
    defaultSeverity: rule.defaultSeverity,
    downgradable: rule.downgradable,
    messageKeys: [...rule.messageKeys],
  }));
}
