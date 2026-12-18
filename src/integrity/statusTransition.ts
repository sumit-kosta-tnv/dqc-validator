// T-01 rule 9, Decision 11: the pure rules for a status change of a published record that
// needs no new DQM Pre-Check. The backend gives trusted context (read from its own database
// under the LEI lock), enforces authorization and writes the change.
//
// Supported changes (guidance: LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL):
// - LAPSED, by the auto-lapse: from ISSUED only, our LOU, and the next renewal date is on an
//   earlier UTC day than today (the same rule as the auto-lapse Lambda).
// - PENDING_TRANSFER: from ISSUED or LAPSED, by the transfer workflow.
// - PENDING_ARCHIVAL: from PENDING_TRANSFER, by the transfer workflow.
// Anything else is refused. A request for the status the record already has is ALREADY_DONE.

import { diffRecords } from "./diff";

export const STATUS_CHANGE_TARGETS = ["LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"] as const;
export type StatusChangeTarget = (typeof STATUS_CHANGE_TARGETS)[number];
export type StatusChangeWorkflow = "AUTO_LAPSE" | "TRANSFER";

export interface StatusTransitionContext {
  workflow: StatusChangeWorkflow;
  now: Date;
  // From the stored registration info.
  managingLou?: unknown;
  nextRenewalDate?: unknown;
  ourLou: string;
}

export type StatusTransitionOutcome =
  | "ALLOWED"
  | "ALREADY_DONE"
  | "NOT_ELIGIBLE"
  | "NOT_ALLOWED"
  | "INVALID_REQUEST";

export interface StatusTransitionResult {
  ok: boolean;
  rule: "T01_STATUS_TRANSITION";
  outcome: StatusTransitionOutcome;
  reason: string;
  messageKey: string;
}

const WORKFLOW_FOR: Record<StatusChangeTarget, StatusChangeWorkflow> = {
  LAPSED: "AUTO_LAPSE",
  PENDING_TRANSFER: "TRANSFER",
  PENDING_ARCHIVAL: "TRANSFER",
};
const ALLOWED_FROM: Record<StatusChangeTarget, readonly string[]> = {
  LAPSED: ["ISSUED"],
  PENDING_TRANSFER: ["ISSUED", "LAPSED"],
  PENDING_ARCHIVAL: ["PENDING_TRANSFER"],
};

const DAY_MS = 86_400_000;
const utcDay = (date: Date) => Math.floor(date.getTime() / DAY_MS);

// A stored date: a full ISO timestamp or YYYY-MM-DD. Anything else is null (fails closed).
export function parseStoredUtcDate(value: unknown): Date | null {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2}))?$/.test(text))
    return null;
  const date = new Date(text.length === 10 ? `${text}T00:00:00.000Z` : text);
  if (!Number.isFinite(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== text.slice(0, 10) && text.length === 10) return null;
  return date;
}

export function validateStatusTransition(
  currentStatus: unknown,
  nextStatus: unknown,
  context: StatusTransitionContext,
): StatusTransitionResult {
  const result = (outcome: StatusTransitionOutcome, reason: string): StatusTransitionResult => ({
    ok: outcome === "ALLOWED",
    rule: "T01_STATUS_TRANSITION",
    outcome,
    reason,
    messageKey: `integrity.status.${outcome.toLowerCase()}`,
  });
  if (!STATUS_CHANGE_TARGETS.includes(nextStatus as StatusChangeTarget))
    return result("INVALID_REQUEST", "This status change is not supported.");
  const next = nextStatus as StatusChangeTarget;
  if (!context || !(context.now instanceof Date) || !Number.isFinite(context.now.getTime())) {
    return result("INVALID_REQUEST", "The current time is missing.");
  }
  if (context.workflow !== WORKFLOW_FOR[next])
    return result("NOT_ALLOWED", "This workflow may not set this status.");
  if (currentStatus === next) return result("ALREADY_DONE", "The record already has this status.");
  if (typeof currentStatus !== "string" || !ALLOWED_FROM[next].includes(currentStatus)) {
    return result(
      "NOT_ELIGIBLE",
      `A record with status ${typeof currentStatus === "string" ? currentStatus : "unknown"} cannot move to ${next}.`,
    );
  }
  const managingLou = context.managingLou;
  if (!(managingLou === undefined || managingLou === null || managingLou === context.ourLou)) {
    return result("NOT_ELIGIBLE", "The LEI is managed by another LOU.");
  }
  if (next === "LAPSED") {
    const nrd = parseStoredUtcDate(context.nextRenewalDate);
    if (!nrd) return result("NOT_ELIGIBLE", "The next renewal date is missing or invalid.");
    if (utcDay(nrd) >= utcDay(context.now))
      return result("NOT_ELIGIBLE", "The next renewal date has not passed yet.");
  }
  return result("ALLOWED", "The status change is allowed.");
}

// Which canonical fields a status change may change. Every other difference is refused.
const PERMITTED_PATHS: Record<StatusChangeTarget, RegExp[]> = {
  // The auto-lapse sets the LEI status and last update date and lapses published parent
  // relationship records (their status and last update date). Transliterations may be refreshed.
  LAPSED: [
    /^lei\.registration\.(RegistrationStatus|LastUpdateDate)$/,
    /^rr\[\d+\]\.Registration\.(RegistrationStatus|LastUpdateDate)$/,
    /^lei\.TransliteratedOtherAddresses(\[\d+\](\.\w+)*)?$/,
    /^lei\.TransliteratedOtherEntityNames(\[\d+\](\.\w+)*)?$/,
  ],
  PENDING_TRANSFER: [
    /^lei\.registration\.(RegistrationStatus|LastUpdateDate)$/,
    /^lei\.TransliteratedOtherAddresses(\[\d+\](\.\w+)*)?$/,
    /^lei\.TransliteratedOtherEntityNames(\[\d+\](\.\w+)*)?$/,
  ],
  PENDING_ARCHIVAL: [
    /^lei\.registration\.(RegistrationStatus|LastUpdateDate)$/,
    /^lei\.TransliteratedOtherAddresses(\[\d+\](\.\w+)*)?$/,
    /^lei\.TransliteratedOtherEntityNames(\[\d+\](\.\w+)*)?$/,
  ],
};

export interface StatusChangeDiffResult {
  ok: boolean;
  rule: "T01_STATUS_CHANGE_FIELDS";
  changedPaths: string[];
  forbiddenPaths: string[];
  messageKey: string;
}

// The record after the change may differ from the record before only in permitted fields, and
// the registration status must actually change.
export function validateStatusChangeDiff(
  before: unknown,
  after: unknown,
  nextStatus: StatusChangeTarget,
): StatusChangeDiffResult {
  const changedPaths = diffRecords(before, after);
  const permitted = PERMITTED_PATHS[nextStatus] ?? [];
  const forbiddenPaths = changedPaths.filter(
    (path) => !permitted.some((pattern) => pattern.test(path)),
  );
  const statusChanged = changedPaths.includes("lei.registration.RegistrationStatus");
  const ok = forbiddenPaths.length === 0 && statusChanged;
  return {
    ok,
    rule: "T01_STATUS_CHANGE_FIELDS",
    changedPaths: changedPaths.slice(0, 200),
    forbiddenPaths: forbiddenPaths.slice(0, 200),
    messageKey: ok
      ? "integrity.status.fields_ok"
      : statusChanged
        ? "integrity.status.forbidden_fields"
        : "integrity.status.no_status_change",
  };
}

// The auto-lapse change of a published parent relationship record, as in the auto-lapse
// Lambda: only a PUBLISHED relationship lapses; its last update date becomes the lapse time.
export function lapseParentRelationship(
  value: unknown,
  lapsedAt: Date,
): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const parent = value as Record<string, unknown>;
  if (parent["rrRegistrationStatus"] !== "PUBLISHED") return null;
  if (!Number.isFinite(lapsedAt.getTime())) throw new Error("The lapse time is invalid.");
  return { ...parent, rrRegistrationStatus: "LAPSED", lastUpdateDate: lapsedAt.toISOString() };
}
