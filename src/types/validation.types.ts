import type { CheckCatalogueEntry, CheckStatus, FindingSeverity } from "./check.types";
import type { DqcStage, DqcWorkflow } from "./entity.types";
import type { ReferenceListCollection } from "./referenceList.types";

export interface RulePolicy {
  readonly blockingSeverities: readonly FindingSeverity[];
  readonly mandatoryChecks?: readonly string[];
  readonly severityOverrides?: Readonly<Record<string, FindingSeverity | undefined>>;
}

export interface ValidationLimits {
  readonly maxBatchSize?: number;
  readonly maxObjectDepth?: number;
  readonly maxObjectKeys?: number;
  readonly maxStringLength?: number;
}

export interface ValidationContext {
  readonly workflow: DqcWorkflow;
  readonly stage: DqcStage;
  readonly referenceLists?: ReferenceListCollection;
  readonly checkCatalogue?: readonly CheckCatalogueEntry[];
  readonly rulePolicy?: RulePolicy;
  readonly requestedChecks?: readonly string[];
  readonly now: Date;
  readonly publishedRecord?: object;
  readonly historicalRecords?: readonly object[];
  readonly externalContext?: Readonly<Record<string, unknown>>;
  readonly limits?: ValidationLimits;
}

export interface ValidationFinding {
  readonly ruleId: string;
  readonly checkId: string;
  readonly checkVersion: string;
  readonly field?: string;
  readonly code: string;
  readonly severity: FindingSeverity;
  readonly message: string;
  readonly messageParams?: Readonly<Record<string, string | number | boolean>>;
}

export interface CheckExecutionResult {
  readonly ruleId: string;
  readonly checkId: string;
  readonly checkVersion: string;
  readonly status: CheckStatus;
  readonly reason?: string;
  readonly findings: readonly ValidationFinding[];
}

export interface UnavailableCheck {
  readonly checkId: string;
  readonly checkVersion?: string;
  readonly reason:
    | "UNSUPPORTED_CHECK"
    | "UNSUPPORTED_VERSION"
    | "MISSING_REFERENCE_LIST"
    | "MISSING_EXTERNAL_CONTEXT"
    | "INVALID_CONFIGURATION"
    | "EXECUTION_ERROR";
  readonly details: string;
}

export interface SkippedCheck {
  readonly checkId: string;
  readonly checkVersion: string;
  readonly reason: "NOT_APPLICABLE" | "WORKFLOW" | "STAGE" | "FIELD_FILTER";
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly complete: boolean;
  readonly errors: readonly ValidationFinding[];
  readonly warnings: readonly ValidationFinding[];
  readonly checkResults: readonly CheckExecutionResult[];
  readonly skippedChecks: readonly SkippedCheck[];
  readonly unavailableChecks: readonly UnavailableCheck[];
  readonly metadata: {
    readonly packageVersion: string;
    readonly ruleVersions: Readonly<Record<string, string>>;
    readonly referenceListVersions: Readonly<Record<string, string>>;
    readonly evaluatedAt: string;
  };
}

export interface BatchRecordResult<TRecord> {
  readonly index: number;
  readonly record: TRecord;
  readonly result: ValidationResult;
}

export interface BatchValidationResult<TRecord> {
  readonly totalRecords: number;
  readonly validRecords: number;
  readonly invalidRecords: number;
  readonly incompleteRecords: number;
  readonly recordsWithWarnings: number;
  readonly records: readonly BatchRecordResult<TRecord>[];
}
