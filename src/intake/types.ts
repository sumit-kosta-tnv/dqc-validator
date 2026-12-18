// DQC v3.6 P-04 and P-05: the shapes used by the intake rules.
//
// One canonical entity payload is read by every rule, whatever channel the data came through
// (client form, Fast Track, bulk Excel, staff screens, API). Each application maps its own
// fields to this shape with an adapter and keeps a map back to its own field names.

import type { CheckStatus } from "../types/check.types";
import type { DqcWorkflow } from "../types/entity.types";

export type IntakeChannel =
  | "CLIENT_FORM"
  | "FAST_TRACK"
  | "BULK"
  | "VLA"
  | "DQM"
  | "TRANSFER_IN"
  | "API";

// Where in the workflow the data is checked. The stage decides which rules apply.
export type IntakeStage =
  | "DRAFT"
  | "CLIENT_SUBMISSION"
  | "FAST_TRACK_START"
  | "VLA"
  | "PRE_CHECK"
  | "SUBMIT_TO_DQM"
  | "ISSUE"
  | "VALIDATE";

export type IntakeActorType = "CLIENT" | "STAFF" | "SYSTEM";
export type IntakeMode = "ENFORCE" | "REPORT";
export type IntakeSeverity = "HARD" | "WARN";

export interface CanonicalAddress {
  readonly type?: string;
  readonly language?: string;
  readonly line1?: string;
  readonly line2?: string;
  readonly line3?: string;
  readonly city?: string;
  readonly region?: string;
  readonly country?: string;
  readonly postalCode?: string;
  // DQC F2 (A-06): stored and sent to GLEIF, but no client form has it yet. Checked when present.
  readonly mailRouting?: string;
}

export interface CanonicalName {
  readonly name?: string;
  readonly language?: string;
  readonly type?: string;
}

export interface CanonicalAuthority {
  readonly registrationAuthorityId?: string;
  // The free-text name of an authority that is not on GLEIF's list (RA888888, or RA777777 for a
  // validation authority). For the registration authority the stored and CDF field is the entity
  // ID field (see canonical.ts), so adapters may leave this empty there.
  readonly otherRegistrationAuthorityId?: string;
  readonly registrationEntityId?: string;
}

export interface CanonicalEvent {
  readonly type?: string;
  readonly status?: string;
  readonly effectiveDate?: string;
  readonly recordedDate?: string;
  // DQC F5 (N-01): the successor named by this event (CDF lei:SuccessorEntity inside the event).
  readonly successorEntityName?: string;
  readonly successorLei?: string;
  // The affected-field XPaths of the event, as stored (one text; C000462 applicability only).
  readonly affectedFields?: string;
}

// DQC F5 (N-01): record-level successor information (CDF lei:Entity/lei:SuccessorEntity).
export interface CanonicalSuccessorEntity {
  readonly name?: string;
  readonly lei?: string;
}

export interface CanonicalRelationshipPeriod {
  readonly type?: string;
  readonly startDate?: string;
  readonly endDate?: string;
}

export interface CanonicalRelationship {
  readonly kind?: "DIRECT" | "ULTIMATE" | "FUND" | "BRANCH";
  readonly parentLei?: string;
  readonly relationshipType?: string;
  readonly periods?: readonly CanonicalRelationshipPeriod[];
}

export interface CanonicalRegistrationInfo {
  readonly registrationStatus?: string;
  // ENTITY_SUPPLIED_ONLY, PARTIALLY_CORROBORATED or FULLY_CORROBORATED (E-03 Sometimes warning).
  readonly validationSources?: string;
  readonly initialRegistrationDate?: string;
  readonly lastUpdateDate?: string;
  readonly nextRenewalDate?: string;
}

// Text fields are strings. Dates are kept exactly as received (D-08 checks the raw value).
export interface CanonicalEntityPayload {
  readonly legalName?: string;
  readonly legalNameLanguage?: string;
  readonly otherEntityNames?: readonly CanonicalName[];
  readonly transliteratedOtherEntityNames?: readonly CanonicalName[];
  readonly legalAddress?: CanonicalAddress;
  readonly headquartersAddress?: CanonicalAddress;
  readonly otherAddress?: readonly CanonicalAddress[];
  readonly entityOtherTransliteratedAddress?: readonly CanonicalAddress[];
  readonly legalJurisdiction?: string;
  readonly registrationAuthorityId?: string;
  readonly otherRegistrationAuthorityId?: string;
  readonly registrationEntityId?: string;
  readonly entityLegalFormCode?: string;
  readonly otherEntityLegalFormName?: string;
  readonly entityCategory?: string;
  readonly entityCreationDate?: string;
  readonly validationAuthority?: CanonicalAuthority;
  readonly otherValidationAuthority?: readonly CanonicalAuthority[];
  readonly events?: readonly CanonicalEvent[];
  readonly successorEntity?: CanonicalSuccessorEntity;
  readonly relationships?: readonly CanonicalRelationship[];
  readonly registrationInfo?: CanonicalRegistrationInfo;
}

// Data that only the server can supply (for example GLEIF answers). The rules in this package
// version do not need any; a rule that declares evidence is NOT_EVALUATED when it is missing.
export type IntakeEvidence = Readonly<Record<string, unknown>>;

export interface IntakeContext {
  readonly channel: IntakeChannel;
  readonly workflow: DqcWorkflow;
  readonly stage: IntakeStage;
  readonly actorType: IntakeActorType;
  // Echoed in the result only. The backend decides what a finding blocks.
  readonly mode: IntakeMode;
  // The evaluation clock. Required, so the same input always gives the same result.
  readonly now: string | Date;
  readonly evidence?: IntakeEvidence;
}

export interface IntakeFinding {
  readonly rule: string;
  readonly ruleVersion: string;
  readonly req: string;
  readonly severity: IntakeSeverity;
  // Canonical path with dotted array indices, for example "otherAddress.1.postalCode".
  readonly path: string;
  readonly messageKey: string;
  readonly params: Readonly<Record<string, string | number>>;
  readonly suggestion?: string;
  readonly checks: readonly string[];
  readonly needsStaffAck?: boolean;
  // The value the rule looked at, after normalisation. Part of the identity.
  readonly value: string;
  // Stable identity: the same rule, path and value always give the same text.
  readonly identity: string;
  readonly listVersions: Readonly<Record<string, string>>;
}

export interface IntakeRuleStatus {
  readonly rule: string;
  readonly status: CheckStatus;
  readonly reason?: string;
}

export interface IntakeUnavailable {
  readonly rule: string;
  readonly reason:
    | "MISSING_REFERENCE_LIST"
    | "MISSING_EVIDENCE"
    | "UNUSABLE_REFERENCE_DATA"
    | "EXECUTION_ERROR"
    | "INVALID_CONTEXT"
    | "INVALID_PAYLOAD";
  readonly details: string;
}

// A row of the INTAKE_SEVERITY list that was not applied, with the reason.
export interface IntakeSeverityIssue {
  readonly rule: string;
  readonly requested: string;
  readonly reason: "UNKNOWN_RULE" | "CANNOT_DOWNGRADE" | "INVALID_SEVERITY";
}

export interface IntakeResult {
  readonly findings: readonly IntakeFinding[];
  readonly hard: readonly IntakeFinding[];
  readonly warnings: readonly IntakeFinding[];
  readonly statuses: readonly IntakeRuleStatus[];
  readonly unavailable: readonly IntakeUnavailable[];
  // False when any selected rule could not run. Never read an incomplete result as a pass.
  readonly complete: boolean;
  readonly referenceRevision: number | null;
  readonly listVersions: Readonly<Record<string, string>>;
  readonly severityIssues: readonly IntakeSeverityIssue[];
  readonly evaluatedAt: string;
  readonly packageVersion: string;
  readonly mode: IntakeMode | null;
}

export interface IntakeBatchItemResult {
  readonly row: number;
  readonly result: IntakeResult;
}

export interface IntakeBatchResult {
  readonly referenceRevision: number | null;
  readonly results: readonly IntakeBatchItemResult[];
}

export interface IntakeFieldRequirement {
  readonly required: boolean;
  readonly hidden: boolean;
  readonly rules: readonly string[];
  // NOT_EVALUATED when a list the answer depends on is missing.
  readonly status: "KNOWN" | "NOT_EVALUATED";
  // A format hint to show under the field (message key and parameters), for example
  // "Format, for example 3054 VG". Never a pattern.
  readonly hint?: {
    readonly messageKey: string;
    readonly params: Readonly<Record<string, string>>;
  };
  // DQC F2 (A-03, A-04), region fields only: asked for with a warning when empty (IL, RU), the
  // subdivision types GLEIF expects (REGION_LEVELS), and the list revision the answer used.
  readonly recommended?: boolean;
  readonly expectedTypes?: readonly string[];
  readonly referenceRevision?: number | null;
}

export interface IntakeNormalisationChange {
  readonly path: string;
  readonly from: string;
  readonly to: string;
}
