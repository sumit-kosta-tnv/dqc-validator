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
  NO_REGISTRATION_AUTHORITY,
  OTHER_REGISTRATION_AUTHORITY,
  checkEntityIdFormat,
  getEntityIdAvailability,
  isPlaceholderValue,
  isPunctuationOnly,
  type IntakeListSnapshot,
} from "../referenceLists/referenceRules";
import { toValidatorReferenceLists } from "../referenceLists/referenceRules";
import { entitySubmissionRuleRegistry } from "../rules/localRules";
import type { CheckStatus } from "../types/check.types";
import type { DqcEntityRecord, DqcStage } from "../types/entity.types";
import { hasFourDigitYear } from "../utils/fourDigitYear";
import type { IntakeMessageKey } from "./messages";
import { normalisePostalCode } from "./normalise";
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
// A-01 Postal codes follow the country's format (C000402, C000539).

function addresses(payload: CanonicalEntityPayload) {
  const out: { path: string; address: CanonicalAddress }[] = [];
  if (payload.legalAddress) out.push({ path: "legalAddress", address: payload.legalAddress });
  if (payload.headquartersAddress)
    out.push({ path: "headquartersAddress", address: payload.headquartersAddress });
  (Array.isArray(payload.otherAddress) ? payload.otherAddress : []).forEach((address, index) => {
    if (address && typeof address === "object")
      out.push({ path: `otherAddress.${index}`, address });
  });
  return out;
}

type PostalLookup = Map<string, RegExp | null>;
const postalCache = new WeakMap<object, PostalLookup>();

// One pattern per country. A country listed twice, or with a pattern that cannot be compiled
// safely, cannot be checked (null).
function postalPatterns(rows: readonly Readonly<Record<string, string>>[]): PostalLookup {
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

const MAX_SUGGESTION_LENGTH = 32;

// A-01 rule 4: offer a value only when it is the entered value with capitals and squeezed spaces,
// or with one standard space or hyphen inserted. Nothing else is ever proposed. When more than
// one insertion would match, no suggestion is made, because the right one cannot be known.
function postalSuggestion(value: string, pattern: RegExp): string | undefined {
  const base = normalisePostalCode(value);
  if (base !== value && testListPattern(pattern, base) === true) return base;
  if (base.length < 2 || base.length > MAX_SUGGESTION_LENGTH || /[ -]/.test(base)) return undefined;
  const matches = new Set<string>();
  for (let index = 1; index < base.length; index += 1) {
    for (const separator of [" ", "-"]) {
      const candidate = base.slice(0, index) + separator + base.slice(index);
      if (testListPattern(pattern, candidate) === true) matches.add(candidate);
    }
  }
  return matches.size === 1 ? [...matches][0] : undefined;
}

function postalExample(
  run: IntakeRunContext,
  country: string,
  pattern: RegExp,
): string | undefined {
  const rows = listOf(run, "POSTAL_CODE_EXAMPLES")?.rows ?? [];
  const example = rows.find((row) => row["country"] === country)?.["example"];
  // An example that the active pattern refuses would mislead people, so it is not shown.
  return example && testListPattern(pattern, example) === true ? example : undefined;
}

const postalFormat: IntakeRuleDefinition = {
  id: "POSTAL_FORMAT",
  version: "1.0.0",
  req: "A-01",
  checks: ["C000402", "C000539"],
  fields: [
    "legalAddress.postalCode",
    "headquartersAddress.postalCode",
    "otherAddress[].postalCode",
  ],
  dependsOn: ["legalAddress.country", "headquartersAddress.country", "otherAddress[].country"],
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
    for (const { path, address } of addresses(payload)) {
      const country = text(address.country).trim().toUpperCase();
      const value = text(address.postalCode);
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
      const example = postalExample(run, country, pattern);
      const suggestion = postalSuggestion(value, pattern);
      issues.push({
        path: `${path}.postalCode`,
        messageKey: example ? "intake.postal.formatExample" : "intake.postal.format",
        value,
        params: example ? { country, example } : { country },
        ...(suggestion ? { suggestion } : {}),
      });
    }
    return outcome(issues, evaluated, listVersions, notEvaluated);
  },
};

// ---------------------------------------------------------------------------------------------
// Registration entity ID (E-01, E-03, E-04), from the E1 list rules.

interface AuthoritySlot {
  readonly prefix: string;
  readonly ra: string;
  readonly value: string;
}

function authoritySlots(payload: CanonicalEntityPayload): AuthoritySlot[] {
  const slots: AuthoritySlot[] = [
    {
      prefix: "",
      ra: text(payload.registrationAuthorityId).trim(),
      value: text(payload.registrationEntityId),
    },
  ];
  const main = payload.validationAuthority;
  if (main && typeof main === "object") {
    slots.push({
      prefix: "validationAuthority.",
      ra: text(main.registrationAuthorityId).trim(),
      value: text(main.registrationEntityId),
    });
  }
  (Array.isArray(payload.otherValidationAuthority) ? payload.otherValidationAuthority : []).forEach(
    (item, index) => {
      if (!item || typeof item !== "object") return;
      slots.push({
        prefix: `otherValidationAuthority.${index}.`,
        ra: text(item.registrationAuthorityId).trim(),
        value: text(item.registrationEntityId),
      });
    },
  );
  // RA777777 is "another validation authority", named in its own field; it has no register
  // number rules, so the slot is not checked here.
  return slots.filter((slot) => slot.ra !== OTHER_VALIDATION_AUTHORITY);
}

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

function entityIdRule(
  id: string,
  req: string,
  checks: readonly string[],
  stages: readonly IntakeStage[],
  lists: readonly string[],
  messageKeys: readonly IntakeMessageKey[],
  check: (slot: AuthoritySlot, run: IntakeRunContext) => IntakeRuleOutcome | IntakeRuleIssue | null,
  downgradable = false,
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
    defaultSeverity: "HARD",
    downgradable,
    messageKeys,
    evaluate(payload, run) {
      const issues: IntakeRuleIssue[] = [];
      let evaluated = 0;
      let notEvaluated: IntakeRuleOutcome | undefined;
      for (const slot of authoritySlots(payload)) {
        const answer = check(slot, run);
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

const entityIdRequired = entityIdRule(
  "ENTITY_ID_REQUIRED",
  "E-03",
  ["C000310", "C000348"],
  FULL_STAGES,
  ["RA_NO_ENTITY_ID"],
  ["intake.entityId.required", "intake.entityId.otherRegisterRequired"],
  (slot, run) => {
    if (!slot.ra || slot.ra === NO_REGISTRATION_AUTHORITY) return null;
    if (present(slot.value)) return PASS;
    if (slot.ra === OTHER_REGISTRATION_AUTHORITY)
      return {
        path: `${slot.prefix}registrationEntityId`,
        messageKey: "intake.entityId.otherRegisterRequired",
        value: "",
      };
    const availability = getEntityIdAvailability(run.lists, slot.ra);
    if (!availability) return missingList("RA_NO_ENTITY_ID");
    if (availability !== "always") return { status: "NOT_APPLICABLE" };
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: "intake.entityId.required",
      value: "",
    };
  },
);

const entityIdNotIssued = entityIdRule(
  "ENTITY_ID_NOT_ISSUED",
  "E-04",
  ["C000350", "C000375"],
  FULL_STAGES,
  ["RA_NO_ENTITY_ID"],
  ["intake.entityId.notIssued"],
  (slot, run) => {
    if (!listedRegister(slot) || !present(slot.value)) return null;
    const availability = getEntityIdAvailability(run.lists, slot.ra);
    if (!availability) return missingList("RA_NO_ENTITY_ID");
    if (availability !== ENTITY_ID_NEVER) return PASS;
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: "intake.entityId.notIssued",
      value: slot.value,
    };
  },
);

// Placeholder and punctuation checks also run at Fast Track start, where no register is known.
const checksValueText = (slot: AuthoritySlot) =>
  present(slot.value) &&
  slot.ra !== NO_REGISTRATION_AUTHORITY &&
  slot.ra !== OTHER_REGISTRATION_AUTHORITY;

const entityIdPlaceholder = entityIdRule(
  "ENTITY_ID_PLACEHOLDER",
  "E-03",
  ["C000310", "C000348"],
  ALL_STAGES,
  ["PLACEHOLDERS"],
  ["intake.entityId.placeholder"],
  (slot, run) => {
    if (!checksValueText(slot)) return null;
    const placeholder = isPlaceholderValue(run.lists, slot.value, "registrationEntityId");
    if (placeholder === undefined) return missingList("PLACEHOLDERS");
    if (!placeholder) return PASS;
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: "intake.entityId.placeholder",
      value: slot.value,
    };
  },
);

const entityIdPunctuation = entityIdRule(
  "ENTITY_ID_PUNCTUATION",
  "E-03",
  ["C000310", "C000348"],
  ALL_STAGES,
  [],
  ["intake.entityId.punctuation"],
  (slot) => {
    if (!checksValueText(slot)) return null;
    if (!isPunctuationOnly(slot.value)) return PASS;
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: "intake.entityId.punctuation",
      value: slot.value,
    };
  },
);

const entityIdFormat = entityIdRule(
  "ENTITY_ID_FORMAT",
  "E-01",
  ["C000276", "C000346"],
  FULL_STAGES,
  ["RA_FORMATS"],
  ["intake.entityId.format"],
  (slot, run) => {
    if (!listedRegister(slot) || !present(slot.value)) return null;
    // A placeholder, a punctuation-only value or a number that must not exist is reported by its
    // own rule; reporting a format problem as well would only repeat it.
    if (isPunctuationOnly(slot.value)) return null;
    if (isPlaceholderValue(run.lists, slot.value, "registrationEntityId") === true) return null;
    if (getEntityIdAvailability(run.lists, slot.ra) === ENTITY_ID_NEVER) return null;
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
    return {
      path: `${slot.prefix}registrationEntityId`,
      messageKey: "intake.entityId.format",
      value: slot.value,
    };
  },
  true,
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
          referenceLists: toValidatorReferenceLists(run.lists),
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

// ---------------------------------------------------------------------------------------------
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

export const INTAKE_RULES: readonly IntakeRuleDefinition[] = Object.freeze([
  legalNamePlausible,
  entityCategoryRequired,
  postalFormat,
  entityIdRequired,
  entityIdNotIssued,
  entityIdNotAllowed,
  entityIdPlaceholder,
  entityIdPunctuation,
  entityIdFormat,
  legalFormOtherNameRequired,
  legalFormOtherNamePlaceholder,
  dateYear,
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
