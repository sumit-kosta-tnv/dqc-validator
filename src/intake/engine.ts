// P-04: the one engine that runs the intake rules. evaluateEntity, evaluateField,
// evaluateBatch and getIntakeFieldRequirement all select rules from INTAKE_RULES and run them
// here, so a field check can never differ from a full check.
//
// Pure: no database, no network, no environment variables, no hidden clock. The same payload,
// lists, context and "now" always give the same result.

import type { IntakeListSnapshot } from "../referenceLists/referenceRules";
import {
  getEntityIdAvailability,
  NO_REGISTRATION_AUTHORITY,
  OTHER_REGISTRATION_AUTHORITY,
} from "../referenceLists/referenceRules";
import type { DqcEntityRecord, DqcWorkflow } from "../types/entity.types";
import { inspectInput, isPlainObject } from "../utils/safeObject";
import { PACKAGE_VERSION } from "../version";
import { toDqcRecord } from "./canonical";
import {
  INTAKE_RULES,
  entityIdExampleFor,
  postalCodeRequired,
  postalExampleFor,
  type IntakeRuleDefinition,
  type IntakeRunContext,
} from "./rules";
import { regionLevelConfig, regionRequirement } from "./regions";
import type {
  CanonicalEntityPayload,
  IntakeBatchResult,
  IntakeChannel,
  IntakeContext,
  IntakeFieldRequirement,
  IntakeFinding,
  IntakeRuleStatus,
  IntakeResult,
  IntakeSeverity,
  IntakeSeverityIssue,
  IntakeStage,
  IntakeUnavailable,
} from "./types";

export const INTAKE_CHANNELS: readonly IntakeChannel[] = Object.freeze([
  "CLIENT_FORM",
  "FAST_TRACK",
  "BULK",
  "VLA",
  "DQM",
  "TRANSFER_IN",
  "API",
]);
export const INTAKE_STAGES: readonly IntakeStage[] = Object.freeze([
  "DRAFT",
  "CLIENT_SUBMISSION",
  "FAST_TRACK_START",
  "VLA",
  "PRE_CHECK",
  "SUBMIT_TO_DQM",
  "ISSUE",
  "VALIDATE",
]);
const WORKFLOWS: readonly DqcWorkflow[] = [
  "REGISTRATION",
  "RENEWAL",
  "UPDATE",
  "TRANSFER_IN",
  "BULK_REGISTRATION",
];
export const MAX_INTAKE_BATCH_SIZE = 500;
// Payload size limits checked before any rule runs.
export const INTAKE_INPUT_LIMITS = Object.freeze({
  maxDepth: 8,
  maxKeys: 2_000,
  maxStringLength: 10_000,
});

// Turns "otherAddress[2].postalCode" or "otherAddress.2.postalCode" into "otherAddress[].postalCode".
export function intakeFieldPattern(path: string): string {
  return path.replace(/\[\d+\]/g, "[]").replace(/\.(\d+)(?=\.|$)/g, "[]");
}

// The stable identity of a finding. The backend hashes it (SHA-256) to make the warning key.
// An identity key (DQC F2) is added only when a rule gives one, so earlier identities (and the
// stored warning fingerprints made from them) do not change.
export function intakeFindingIdentity(
  rule: string,
  path: string,
  value: string,
  identityKey?: string,
): string {
  return JSON.stringify(
    identityKey === undefined ? [rule, path, value] : [rule, path, value, identityKey],
  );
}

function severityTable(lists: IntakeListSnapshot | undefined) {
  const rows = lists?.lists?.["INTAKE_SEVERITY"]?.rows;
  const table = new Map<string, string>();
  if (Array.isArray(rows))
    for (const row of rows) if (row["rule"]) table.set(row["rule"], row["severity"] ?? "");
  return table;
}

// Applies the INTAKE_SEVERITY list: HARD always applies; WARN applies only to rules that may be
// lowered. Rows that are not applied are reported, never silently used.
function resolveSeverities(lists: IntakeListSnapshot | undefined) {
  const table = severityTable(lists);
  const issues: IntakeSeverityIssue[] = [];
  const effective = new Map<string, IntakeSeverity>();
  const known = new Map(INTAKE_RULES.map((rule) => [rule.id, rule]));
  for (const [ruleId, requested] of table) {
    const rule = known.get(ruleId);
    if (!rule) {
      issues.push({ rule: ruleId, requested, reason: "UNKNOWN_RULE" });
      continue;
    }
    if (requested === "HARD") effective.set(ruleId, "HARD");
    else if (requested === "WARN") {
      if (rule.downgradable) effective.set(ruleId, "WARN");
      else issues.push({ rule: ruleId, requested, reason: "CANNOT_DOWNGRADE" });
    } else issues.push({ rule: ruleId, requested, reason: "INVALID_SEVERITY" });
  }
  return { effective, issues };
}

function contextProblem(context: IntakeContext | undefined): string | undefined {
  if (!context || typeof context !== "object") return "The validation context is missing.";
  if (!INTAKE_CHANNELS.includes(context.channel)) return "The channel is not supported.";
  if (!INTAKE_STAGES.includes(context.stage)) return "The stage is not supported.";
  if (!WORKFLOWS.includes(context.workflow)) return "The workflow is not supported.";
  const now = context.now instanceof Date ? context.now : new Date(String(context.now ?? ""));
  if (Number.isNaN(now.getTime())) return "The evaluation time is not valid.";
  return undefined;
}

function evaluationTime(context: IntakeContext | undefined): Date {
  const now = context?.now instanceof Date ? context.now : new Date(String(context?.now ?? ""));
  return Number.isNaN(now.getTime()) ? new Date(0) : new Date(now.getTime());
}

function emptyResult(
  context: IntakeContext | undefined,
  lists: IntakeListSnapshot | undefined,
  unavailable: IntakeUnavailable[],
): IntakeResult {
  return {
    findings: [],
    hard: [],
    warnings: [],
    statuses: [],
    unavailable,
    complete: false,
    referenceRevision: revisionOf(lists),
    listVersions: {},
    severityIssues: [],
    evaluatedAt: evaluationTime(context).toISOString(),
    packageVersion: PACKAGE_VERSION,
    mode: context?.mode ?? null,
  };
}

function revisionOf(lists: IntakeListSnapshot | undefined): number | null {
  const revision = lists?.revision;
  return typeof revision === "number" && Number.isFinite(revision) ? revision : null;
}

function selectRules(context: IntakeContext, field?: string): IntakeRuleDefinition[] {
  const pattern = field === undefined ? undefined : intakeFieldPattern(field);
  return INTAKE_RULES.filter(
    (rule) =>
      rule.stages.includes(context.stage) &&
      (!rule.channels || rule.channels.includes(context.channel)) &&
      (pattern === undefined || rule.fields.includes(pattern) || rule.dependsOn.includes(pattern)),
  );
}

function run(
  payload: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
  rules: readonly IntakeRuleDefinition[],
): IntakeResult {
  const problem = contextProblem(context);
  if (problem)
    return emptyResult(context, lists, [
      { rule: "*", reason: "INVALID_CONTEXT", details: problem },
    ]);
  if (!isPlainObject(payload)) {
    return emptyResult(context, lists, [
      { rule: "*", reason: "INVALID_PAYLOAD", details: "The payload must be an object." },
    ]);
  }
  let inspected: ReturnType<typeof inspectInput>;
  try {
    inspected = inspectInput(payload, INTAKE_INPUT_LIMITS);
  } catch {
    inspected = { valid: false, reason: "The payload could not be read." };
  }
  if (!inspected.valid) {
    return emptyResult(context, lists, [
      {
        rule: "*",
        reason: "INVALID_PAYLOAD",
        details: inspected.reason ?? "The payload is not valid.",
      },
    ]);
  }

  const now = evaluationTime(context);
  let record: DqcEntityRecord | undefined;
  const runContext: IntakeRunContext = {
    lists,
    context,
    now,
    record: () => (record ??= toDqcRecord(payload)),
  };
  const { effective, issues: severityIssues } = resolveSeverities(lists);
  const findings: IntakeFinding[] = [];
  const statuses: IntakeRuleStatus[] = [];
  const unavailable: IntakeUnavailable[] = [];
  const listVersions: Record<string, string> = {};

  for (const rule of rules) {
    const missingEvidence = rule.evidence.find((name) => context.evidence?.[name] === undefined);
    if (missingEvidence) {
      const details = `Evidence ${missingEvidence} is not available.`;
      statuses.push({ rule: rule.id, status: "NOT_EVALUATED", reason: details });
      unavailable.push({ rule: rule.id, reason: "MISSING_EVIDENCE", details });
      continue;
    }
    try {
      const outcome = rule.evaluate(payload, runContext);
      Object.assign(listVersions, outcome.listVersions ?? {});
      statuses.push({
        rule: rule.id,
        status: outcome.status,
        ...(outcome.reason ? { reason: outcome.reason } : {}),
      });
      if (outcome.status === "NOT_EVALUATED" || outcome.status === "ERROR") {
        unavailable.push({
          rule: rule.id,
          reason:
            outcome.unavailable ??
            (outcome.status === "ERROR" ? "EXECUTION_ERROR" : "MISSING_REFERENCE_LIST"),
          details: outcome.reason ?? "The rule could not run.",
        });
      }
      const severity = effective.get(rule.id) ?? rule.defaultSeverity;
      for (const issue of outcome.issues ?? []) {
        // A finding may be lowered to WARN by its rule (E-02 unproven algorithm), never raised.
        const issueSeverity: IntakeSeverity = issue.severity === "WARN" ? "WARN" : severity;
        const needsStaffAck =
          issueSeverity === "WARN" && (issue.needsStaffAck === undefined || issue.needsStaffAck);
        findings.push({
          rule: rule.id,
          ruleVersion: rule.version,
          req: rule.req,
          severity: issueSeverity,
          path: issue.path,
          messageKey: issue.messageKey,
          params: { ...(issue.params ?? {}) },
          ...(issue.suggestion ? { suggestion: issue.suggestion } : {}),
          checks: [...(issue.checks ?? rule.checks)],
          ...(needsStaffAck ? { needsStaffAck: true } : {}),
          value: issue.value,
          identity: intakeFindingIdentity(rule.id, issue.path, issue.value, issue.identityKey),
          listVersions: { ...(outcome.listVersions ?? {}) },
        });
      }
    } catch {
      const details = "The rule stopped with an internal error.";
      statuses.push({ rule: rule.id, status: "ERROR", reason: details });
      unavailable.push({ rule: rule.id, reason: "EXECUTION_ERROR", details });
    }
  }

  findings.sort((a, b) =>
    a.path === b.path ? a.rule.localeCompare(b.rule) : a.path < b.path ? -1 : 1,
  );
  return {
    findings,
    hard: findings.filter((finding) => finding.severity === "HARD"),
    warnings: findings.filter((finding) => finding.severity === "WARN"),
    statuses,
    unavailable,
    complete: unavailable.length === 0,
    referenceRevision: revisionOf(lists),
    listVersions,
    severityIssues,
    evaluatedAt: now.toISOString(),
    packageVersion: PACKAGE_VERSION,
    mode: context.mode,
  };
}

// Every rule that applies to the stage and channel.
export function evaluateEntity(
  payload: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
): IntakeResult {
  if (contextProblem(context)) return run(payload, lists, context, []);
  return run(payload, lists, context, selectRules(context));
}

// The rules that report on the field or depend on it (for example a postal code is checked
// again when the country changes). The result lists findings for all paths of those rules.
export function evaluateField(
  path: string,
  payload: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
): IntakeResult {
  if (typeof path !== "string" || path.length > 200 || contextProblem(context)) {
    return run(payload, lists, context, []);
  }
  return run(payload, lists, context, selectRules(context, path));
}

// One list snapshot for the whole batch. Rows are numbered from 1 in input order unless a row
// number is given. A malformed item gives an incomplete result for that row only.
export function evaluateBatch(
  items: readonly CanonicalEntityPayload[],
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
  options: { readonly rows?: readonly number[]; readonly maxItems?: number } = {},
): IntakeBatchResult {
  const limit = Math.min(options.maxItems ?? MAX_INTAKE_BATCH_SIZE, MAX_INTAKE_BATCH_SIZE);
  if (!Array.isArray(items)) throw new TypeError("Batch items must be an array.");
  if (items.length > limit) {
    throw new RangeError(`A batch can have at most ${limit} items.`);
  }
  return {
    referenceRevision: revisionOf(lists),
    results: items.map((item, index) => ({
      row: options.rows?.[index] ?? index + 1,
      result: evaluateEntity(item, lists, context),
    })),
  };
}

const ENTITY_ID_PATHS =
  /^(registrationEntityId|validationAuthority\.registrationEntityId|otherValidationAuthority\.(\d+)\.registrationEntityId)$/;
const POSTAL_PATHS =
  /^(legalAddress|headquartersAddress|otherAddress\.(\d+)|entityOtherTransliteratedAddress\.(\d+))\.postalCode$/;
const formatHint = (example: string | undefined) =>
  example ? { hint: { messageKey: "intake.common.formatHint", params: { example } } } : {};

// A-01 and A-02: required mark and hint for a postal code, from the address's own country.
function postalRequirement(
  match: RegExpExecArray,
  data: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
): IntakeFieldRequirement {
  const none: IntakeFieldRequirement = {
    required: false,
    hidden: false,
    rules: [],
    status: "KNOWN",
  };
  const address =
    match[2] !== undefined
      ? data.otherAddress?.[Number(match[2])]
      : match[3] !== undefined
        ? data.entityOtherTransliteratedAddress?.[Number(match[3])]
        : match[1] === "legalAddress"
          ? data.legalAddress
          : data.headquartersAddress;
  const country =
    address && typeof address.country === "string" ? address.country.trim().toUpperCase() : "";
  if (!country) return none;
  const hint = formatHint(postalExampleFor(lists, country));
  // Transliterated addresses: T-02 decides completeness, so no required mark here.
  if (match[3] !== undefined) return { ...none, ...hint };
  const required = postalCodeRequired(lists, country);
  if (required === undefined) return { ...none, ...hint, status: "NOT_EVALUATED" };
  return required
    ? { ...none, ...hint, required: true, rules: ["POSTAL_REQUIRED"] }
    : { ...none, ...hint };
}

const REGION_PATHS =
  /^(legalAddress|headquartersAddress|otherAddress\.(\d+)|entityOtherTransliteratedAddress\.(\d+))\.region$/;

// DQC F2 (A-03, A-04): the region field of one address, from that address's own country.
// - required (REGION_REQUIRED), recommended (IL, RU) or hidden (no subdivisions);
// - NOT_EVALUATED when the subdivision data is not loaded: never read as "no subdivisions";
// - expectedTypes from REGION_LEVELS, for the label and the option filter.
function regionFieldRequirement(
  match: RegExpExecArray,
  data: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
): IntakeFieldRequirement {
  const base: IntakeFieldRequirement = {
    required: false,
    hidden: false,
    rules: [],
    status: "KNOWN",
    referenceRevision: revisionOf(lists),
  };
  const address =
    match[2] !== undefined
      ? data.otherAddress?.[Number(match[2])]
      : match[3] !== undefined
        ? data.entityOtherTransliteratedAddress?.[Number(match[3])]
        : match[1] === "legalAddress"
          ? data.legalAddress
          : data.headquartersAddress;
  const country =
    address && typeof address.country === "string" ? address.country.trim().toUpperCase() : "";
  if (!country) return base;
  const requirement = regionRequirement(lists, country);
  if (requirement === undefined) return { ...base, status: "NOT_EVALUATED" };
  if (requirement === "NOT_EXPECTED")
    return { ...base, hidden: true, rules: ["REGION_NOT_EXPECTED"] };
  const config = regionLevelConfig(lists, country);
  const expected = config ? { expectedTypes: config.allowedTypes } : {};
  return requirement === "RECOMMENDED"
    ? { ...base, ...expected, recommended: true, rules: ["REGION_RECOMMENDED"] }
    : { ...base, ...expected, required: true, rules: ["REGION_REQUIRED"] };
}

// Whether a field is required or hidden, from the same lists the rules use. Fields no rule
// talks about are neither required nor hidden here (the form's structural schema decides).
export function getIntakeFieldRequirement(
  path: string,
  payload: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
): IntakeFieldRequirement {
  const none: IntakeFieldRequirement = {
    required: false,
    hidden: false,
    rules: [],
    status: "KNOWN",
  };
  if (contextProblem(context) || !isPlainObject(payload))
    return { ...none, status: "NOT_EVALUATED" };
  const data: CanonicalEntityPayload = payload;
  if (path === "otherEntityLegalFormName") {
    const code =
      typeof data.entityLegalFormCode === "string" ? data.entityLegalFormCode.trim() : "";
    const other = code === "8888" || code === "9999";
    return other && context.stage !== "FAST_TRACK_START" && context.stage !== "DRAFT"
      ? {
          required: true,
          hidden: false,
          rules: ["LEGAL_FORM_OTHER_NAME_REQUIRED"],
          status: "KNOWN",
        }
      : { ...none, hidden: !other };
  }
  if (path === "validationAuthority.otherRegistrationAuthorityId") {
    const code =
      typeof data.validationAuthority?.registrationAuthorityId === "string"
        ? data.validationAuthority.registrationAuthorityId.trim()
        : "";
    const other = code === "RA777777" || code === OTHER_REGISTRATION_AUTHORITY;
    return other
      ? { required: true, hidden: false, rules: ["OTHER_VA_REQUIRED"], status: "KNOWN" }
      : { ...none, hidden: true };
  }
  if (typeof path !== "string" || path.length > 200) return none;
  const region = REGION_PATHS.exec(path);
  if (region)
    return context.stage === "FAST_TRACK_START"
      ? none
      : regionFieldRequirement(region, data, lists);
  const postal = POSTAL_PATHS.exec(path);
  if (postal)
    return context.stage === "FAST_TRACK_START" ? none : postalRequirement(postal, data, lists);
  const match = ENTITY_ID_PATHS.exec(path);
  if (!match || context.stage === "FAST_TRACK_START") return none;
  const slot =
    match[1] === "registrationEntityId"
      ? data
      : match[2] !== undefined
        ? data.otherValidationAuthority?.[Number(match[2])]
        : data.validationAuthority;
  const ra =
    typeof slot?.registrationAuthorityId === "string" ? slot.registrationAuthorityId.trim() : "";
  if (!ra) return none;
  if (ra === NO_REGISTRATION_AUTHORITY) return { ...none, hidden: true };
  // RA888888 as registration authority: this field holds the name of the register (E-05).
  // RA777777 or RA888888 as a validation authority: the name has its own field, so no ID.
  if (ra === OTHER_REGISTRATION_AUTHORITY && match[1] === "registrationEntityId")
    return { required: true, hidden: false, rules: ["OTHER_RA_REQUIRED"], status: "KNOWN" };
  if (ra === OTHER_REGISTRATION_AUTHORITY || ra === "RA777777") return { ...none, hidden: true };
  const availability = getEntityIdAvailability(lists, ra);
  // E-01: the register's example from RA_INPUT_MASKS, when the active RA pattern accepts it.
  const hint = formatHint(entityIdExampleFor(lists, ra));
  if (!availability) return { ...none, ...hint, status: "NOT_EVALUATED" };
  if (availability === "never")
    return { required: false, hidden: true, rules: ["ENTITY_ID_NOT_ISSUED"], status: "KNOWN" };
  return availability === "always"
    ? { required: true, hidden: false, rules: ["ENTITY_ID_REQUIRED"], status: "KNOWN", ...hint }
    : { ...none, ...hint };
}
