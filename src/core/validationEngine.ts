import type { CheckStatus, DqcRule, FieldRequirement, RuleIssue } from "../types/check.types";
import type { DqcEntityRecord } from "../types/entity.types";
import type {
  BatchValidationResult,
  CheckExecutionResult,
  UnavailableCheck,
  ValidationContext,
  ValidationFinding,
  ValidationResult,
} from "../types/validation.types";
import { inspectInput } from "../utils/safeObject";
import { PACKAGE_VERSION } from "../version";
import { prepareContext } from "./validationContext";
import { RuleRegistry, type RuleQuery } from "./ruleRegistry";

const EMPTY_REGISTRY = new RuleRegistry<DqcEntityRecord>();
const CHECK_STATUSES: ReadonlySet<unknown> = new Set<CheckStatus>([
  "PASS",
  "FAIL",
  "NOT_APPLICABLE",
  "NOT_EVALUATED",
  "ERROR",
]);

function unavailableResult(
  context: ValidationContext,
  unavailableChecks: readonly UnavailableCheck[],
  referenceListVersions: Readonly<Record<string, string>> = {},
): ValidationResult {
  return {
    valid: false,
    complete: false,
    errors: [],
    warnings: [],
    checkResults: [],
    skippedChecks: [],
    unavailableChecks,
    metadata: {
      packageVersion: PACKAGE_VERSION,
      ruleVersions: {},
      referenceListVersions,
      evaluatedAt: context.now.toISOString(),
    },
  };
}

function missingDependencies(
  rule: DqcRule<DqcEntityRecord>,
  context: ValidationContext,
): UnavailableCheck | undefined {
  const missingList = rule.requiredReferenceLists?.find((name) => !context.referenceLists?.[name]);
  if (missingList) {
    return {
      checkId: rule.checkId,
      checkVersion: rule.checkVersion,
      reason: "MISSING_REFERENCE_LIST",
      details: `Required reference list '${missingList}' is unavailable.`,
    };
  }
  for (const [name, version] of Object.entries(rule.requiredReferenceListVersions ?? {})) {
    const supplied = context.referenceLists?.[name];
    if (supplied?.version === version) continue;
    return {
      checkId: rule.checkId,
      checkVersion: rule.checkVersion,
      reason: "MISSING_REFERENCE_LIST",
      details: supplied
        ? `Reference list '${name}' version ${version} is required, but version ${supplied.version} was supplied.`
        : `Required reference list '${name}' version ${version} is unavailable.`,
    };
  }
  const missingExternal = rule.requiredExternalContext?.find(
    (name) => context.externalContext?.[name] === undefined,
  );
  if (missingExternal) {
    return {
      checkId: rule.checkId,
      checkVersion: rule.checkVersion,
      reason: "MISSING_EXTERNAL_CONTEXT",
      details: `Required external context '${missingExternal}' is unavailable.`,
    };
  }
  return undefined;
}

function toFinding(rule: DqcRule<DqcEntityRecord>, issue: RuleIssue): ValidationFinding {
  return {
    ruleId: rule.ruleId,
    checkId: rule.checkId,
    checkVersion: rule.checkVersion,
    ...(issue.field ? { field: issue.field } : {}),
    code: issue.code || rule.errorCode,
    severity: issue.severity ?? rule.defaultSeverity,
    message: issue.message ?? rule.defaultMessage,
    ...(issue.messageParams ? { messageParams: issue.messageParams } : {}),
  };
}

function selectRules(
  registry: RuleRegistry<DqcEntityRecord>,
  context: ValidationContext,
  query: RuleQuery,
): readonly DqcRule<DqcEntityRecord>[] {
  return registry.find({ workflow: context.workflow, stage: context.stage, ...query });
}

export function validate(
  record: DqcEntityRecord,
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): ValidationResult {
  return validateSelected(record, context, registry, {});
}

function validateSelected(
  record: DqcEntityRecord,
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord>,
  query: RuleQuery,
): ValidationResult {
  let prepared: ReturnType<typeof prepareContext>;
  try {
    prepared = prepareContext(context);
  } catch (error) {
    const details = error instanceof Error ? error.message : "Invalid validation context.";
    return unavailableResult(context, [{ checkId: "*", reason: "INVALID_CONFIGURATION", details }]);
  }
  const input = inspectInput(record, {
    maxDepth: context.limits?.maxObjectDepth ?? 20,
    maxKeys: context.limits?.maxObjectKeys ?? 10_000,
    maxStringLength: context.limits?.maxStringLength ?? 100_000,
  });
  if (!input.valid) {
    return unavailableResult(
      prepared.context,
      [
        {
          checkId: "*",
          reason: "INVALID_CONFIGURATION",
          details: input.reason ?? "Invalid input.",
        },
      ],
      prepared.referenceLists.versions,
    );
  }
  if (prepared.referenceLists.issues.length > 0) {
    return unavailableResult(
      prepared.context,
      prepared.referenceLists.issues.map((issue) => ({
        checkId: "*",
        reason: "INVALID_CONFIGURATION" as const,
        details: `${issue.list}: ${issue.message}`,
      })),
      prepared.referenceLists.versions,
    );
  }

  const candidates = selectRules(registry, prepared.context, query);
  const catalogue = prepared.context.checkCatalogue;
  const rules = candidates.filter(
    (rule) =>
      (query.checkId ||
        !prepared.context.requestedChecks ||
        prepared.context.requestedChecks.includes(rule.checkId)) &&
      (!catalogue ||
        catalogue.some(
          (entry) => entry.checkId === rule.checkId && entry.checkVersion === rule.checkVersion,
        )),
  );
  const requested = query.checkId ? [query.checkId] : prepared.context.requestedChecks;
  if (rules.length === 0) {
    const checkIds = requested?.length ? requested : ["*"];
    return unavailableResult(
      prepared.context,
      checkIds.map((checkId) => ({
        checkId,
        reason: "UNSUPPORTED_CHECK" as const,
        details:
          checkId === "*"
            ? "No validation rules are registered for this workflow and stage."
            : `No registered rule supports check '${checkId}'.`,
      })),
      prepared.referenceLists.versions,
    );
  }

  const results: CheckExecutionResult[] = [];
  const unavailable: UnavailableCheck[] = [];
  if (!query.field && !query.checkId) {
    const required = new Set([
      ...(prepared.context.requestedChecks ?? []),
      ...(prepared.context.rulePolicy?.mandatoryChecks ?? []),
    ]);
    for (const checkId of required) {
      const versions = catalogue?.filter((entry) => entry.checkId === checkId) ?? [];
      if (versions.length) {
        for (const entry of versions) {
          if (
            rules.some(
              (rule) => rule.checkId === checkId && rule.checkVersion === entry.checkVersion,
            )
          )
            continue;
          unavailable.push({
            checkId,
            checkVersion: entry.checkVersion,
            reason: "UNSUPPORTED_VERSION",
            details: "The requested check version cannot be evaluated for this workflow and stage.",
          });
        }
      } else if (!rules.some((rule) => rule.checkId === checkId)) {
        unavailable.push({
          checkId,
          reason: "UNSUPPORTED_CHECK",
          details: "The requested check cannot be evaluated for this workflow and stage.",
        });
      }
    }
  }
  for (const rule of rules) {
    const dependency = missingDependencies(rule, prepared.context);
    if (dependency) {
      unavailable.push(dependency);
      results.push({
        ruleId: rule.ruleId,
        checkId: rule.checkId,
        checkVersion: rule.checkVersion,
        status: "NOT_EVALUATED",
        reason: dependency.details,
        findings: [],
      });
      continue;
    }
    try {
      if (rule.applicability && !rule.applicability(record, prepared.context)) {
        results.push({
          ruleId: rule.ruleId,
          checkId: rule.checkId,
          checkVersion: rule.checkVersion,
          status: "NOT_APPLICABLE",
          findings: [],
        });
        continue;
      }
      const evaluation = rule.validate(record, prepared.context);
      if (!CHECK_STATUSES.has(evaluation?.status)) throw new TypeError("Unknown rule status.");
      const issues = evaluation.issues ?? [];
      // A FAIL must never count as valid, even when a rule forgets to describe the issue.
      const findings = (
        evaluation.status === "FAIL" && issues.length === 0 ? [{ code: rule.errorCode }] : issues
      ).map((issue) => toFinding(rule, issue));
      results.push({
        ruleId: rule.ruleId,
        checkId: rule.checkId,
        checkVersion: rule.checkVersion,
        status: evaluation.status,
        ...(evaluation.reason ? { reason: evaluation.reason } : {}),
        findings,
      });
    } catch {
      const details = "The rule encountered an internal execution error.";
      unavailable.push({
        checkId: rule.checkId,
        checkVersion: rule.checkVersion,
        reason: "EXECUTION_ERROR",
        details,
      });
      results.push({
        ruleId: rule.ruleId,
        checkId: rule.checkId,
        checkVersion: rule.checkVersion,
        status: "ERROR",
        reason: details,
        findings: [],
      });
    }
  }
  const findings = results.flatMap((result) => result.findings);
  const errors = findings.filter((finding) => finding.severity === "ERROR");
  const warnings = findings.filter((finding) => finding.severity !== "ERROR");
  const blocking = new Set(prepared.context.rulePolicy?.blockingSeverities ?? ["ERROR"]);
  const complete =
    unavailable.length === 0 &&
    results.every((result) => result.status !== "ERROR" && result.status !== "NOT_EVALUATED");
  const valid = complete && !findings.some((finding) => blocking.has(finding.severity));
  return {
    valid,
    complete,
    errors,
    warnings,
    checkResults: results,
    skippedChecks: results
      .filter((result) => result.status === "NOT_APPLICABLE")
      .map((result) => ({
        checkId: result.checkId,
        checkVersion: result.checkVersion,
        reason: "NOT_APPLICABLE" as const,
      })),
    unavailableChecks: unavailable,
    metadata: {
      packageVersion: PACKAGE_VERSION,
      ruleVersions: Object.fromEntries(rules.map((rule) => [rule.ruleId, rule.checkVersion])),
      referenceListVersions: prepared.referenceLists.versions,
      evaluatedAt: prepared.context.now.toISOString(),
    },
  };
}

export function validateField(
  field: string,
  record: DqcEntityRecord,
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): ValidationResult {
  return validateSelected(record, context, registry, { field });
}

export function validateCheck(
  checkId: string,
  record: DqcEntityRecord,
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
  checkVersion?: string,
): ValidationResult {
  return validateSelected(record, context, registry, {
    checkId,
    ...(checkVersion ? { checkVersion } : {}),
  });
}

export function validateBatch(
  records: readonly DqcEntityRecord[],
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): BatchValidationResult<DqcEntityRecord> {
  const maxBatchSize = context.limits?.maxBatchSize ?? 1_000;
  if (records.length > maxBatchSize)
    throw new RangeError(
      `Batch size ${records.length} exceeds the configured limit of ${maxBatchSize}.`,
    );
  const results = records.map((record, index) => ({
    index,
    record,
    result: validate(record, context, registry),
  }));
  return {
    totalRecords: results.length,
    validRecords: results.filter(({ result }) => result.valid).length,
    invalidRecords: results.filter(({ result }) => !result.valid).length,
    incompleteRecords: results.filter(({ result }) => !result.complete).length,
    recordsWithWarnings: results.filter(({ result }) => result.warnings.length > 0).length,
    records: results,
  };
}

export function getApplicableRules(
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): readonly DqcRule<DqcEntityRecord>[] {
  return registry.find({ workflow: context.workflow, stage: context.stage });
}

export function getSupportedChecks(
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): readonly { checkId: string; checkVersion: string }[] {
  return registry.rules.map(({ checkId, checkVersion }) => ({ checkId, checkVersion }));
}

export function getRequiredReferenceLists(
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): readonly string[] {
  return [
    ...new Set(
      getApplicableRules(context, registry).flatMap((rule) => rule.requiredReferenceLists ?? []),
    ),
  ].sort();
}

export function getFieldRequirement(
  field: string,
  record: DqcEntityRecord,
  context: ValidationContext,
  registry: RuleRegistry<DqcEntityRecord> = EMPTY_REGISTRY,
): FieldRequirement {
  const rules = registry.find({ workflow: context.workflow, stage: context.stage, field });
  const requirements = rules.flatMap((rule) => {
    const requirement = rule.fieldRequirement?.(field, record, context);
    return requirement ? [requirement] : [];
  });
  if (requirements.length === 0)
    return {
      visible: true,
      required: false,
      readOnly: false,
      reason: "No implemented rule defines this field requirement.",
    };
  return {
    visible: requirements.every((item) => item.visible),
    required: requirements.some((item) => item.required),
    readOnly: requirements.some((item) => item.readOnly),
    reason: requirements.map((item) => item.reason).join(" "),
    checkIds: [...new Set(requirements.flatMap((item) => item.checkIds ?? []))],
    dependentFields: [...new Set(requirements.flatMap((item) => item.dependentFields ?? []))],
  };
}

export function getPackageVersion(): string {
  return PACKAGE_VERSION;
}
