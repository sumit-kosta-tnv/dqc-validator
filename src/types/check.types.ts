import type { DqcStage, DqcWorkflow } from "./entity.types";
import type { ValidationContext } from "./validation.types";

export type CheckStatus = "PASS" | "FAIL" | "NOT_APPLICABLE" | "NOT_EVALUATED" | "ERROR";
export type FindingSeverity = "ERROR" | "WARNING" | "MANUAL_REVIEW";

export interface CheckCatalogueEntry {
  readonly checkId: string;
  readonly checkVersion: string;
  readonly tag?: string;
  readonly criterion?: string;
  readonly subjectAreas?: readonly string[];
  readonly category?: string;
  readonly context?: string;
  readonly maturityLevel?: string;
  readonly intention?: string;
  readonly precondition?: string;
  readonly condition?: string;
  readonly expectedCheckResults?: string;
  readonly cdfFields?: readonly string[];
  readonly rationale?: string;
  readonly relatedChecks?: readonly string[];
  readonly source: SourceReference;
}

export interface SourceReference {
  readonly document: string;
  readonly sheet?: string;
  readonly row?: number;
  readonly page?: number;
}

export interface RuleIssue {
  readonly field?: string;
  readonly code: string;
  readonly severity?: FindingSeverity;
  readonly message?: string;
  readonly messageParams?: Readonly<Record<string, string | number | boolean>>;
}

export interface RuleEvaluation {
  readonly status: CheckStatus;
  readonly issues?: readonly RuleIssue[];
  readonly reason?: string;
}

export interface DqcRule<TRecord extends object = object> {
  readonly ruleId: string;
  readonly checkId: string;
  readonly checkVersion: string;
  readonly relatedFields: readonly string[];
  readonly dependentFields?: readonly string[];
  readonly workflows: readonly DqcWorkflow[];
  readonly stages: readonly DqcStage[];
  readonly requiredReferenceLists?: readonly string[];
  /**
   * Exact reference-list versions this check version needs, keyed by list name.
   * A supplied list with any other version is treated as unavailable, so the check is not evaluated.
   */
  readonly requiredReferenceListVersions?: Readonly<Record<string, string>>;
  readonly requiredExternalContext?: readonly string[];
  readonly defaultSeverity: FindingSeverity;
  readonly errorCode: string;
  readonly defaultMessage: string;
  readonly source: SourceReference;
  readonly applicability?: (record: TRecord, context: ValidationContext) => boolean;
  readonly validate: (record: TRecord, context: ValidationContext) => RuleEvaluation;
  readonly fieldRequirement?: (
    field: string,
    record: TRecord,
    context: ValidationContext,
  ) => FieldRequirement | undefined;
}

export interface FieldRequirement {
  readonly visible: boolean;
  readonly required: boolean;
  readonly readOnly: boolean;
  readonly reason: string;
  readonly checkIds?: readonly string[];
  readonly dependentFields?: readonly string[];
}
