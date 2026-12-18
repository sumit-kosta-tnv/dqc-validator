// DQC v3.6 P-08 (F8): pure checks of a proposed correction (for example a GLEIF suggestion that a
// validation agent wants to apply). The candidate is applied IN MEMORY to a copy of the complete
// canonical record; the existing intake rules then run on the record before and after. Nothing
// here knows where the value came from, and nothing here saves anything.
//
// Only a short allowlist of canonical paths can be changed. Any other path, a path segment such
// as "__proto__", or a missing parent object makes the request invalid. The backend decides
// which suggestion maps to which path; this module never reads a path from a browser.
import { evaluateEntity } from "./engine";
import { applicableLegalForms, legalFormIndex } from "./legalForms";
import type { CanonicalEntityPayload, IntakeContext, IntakeFinding, IntakeResult } from "./types";
import type { IntakeListSnapshot } from "../referenceLists/referenceRules";

export const MAX_CANDIDATE_CHANGES = 4;
export const MAX_CANDIDATE_VALUE_LENGTH = 500;
// "Requested" and "no separate legal form" need a free text and register evidence; a suggestion
// alone never carries them, so they go through the normal legal form edit.
export const LEGAL_FORM_CODES_NEEDING_TEXT: readonly string[] = ["8888", "9999"];

// Canonical paths a candidate may change. `clearOnly` paths may only be set to null (a dependent
// clean-up shown to the agent, never a new value).
const CANDIDATE_PATHS: readonly { readonly pattern: RegExp; readonly clearOnly?: boolean }[] = [
  { pattern: /^legalAddress\.region$/ },
  { pattern: /^headquartersAddress\.region$/ },
  { pattern: /^otherAddress\.(?:0|[1-9]\d?)\.region$/ },
  { pattern: /^entityLegalFormCode$/ },
  { pattern: /^otherEntityLegalFormName$/, clearOnly: true },
];

export interface CandidateChange {
  readonly path: string;
  // null removes the value (only for clear-only paths).
  readonly value: string | null;
}

export type CandidateProblemCode =
  | "INVALID_CHANGE"
  | "TARGET_MISSING"
  | "LEGAL_FORM_NEEDS_EDIT_WORKFLOW"
  | "LEGAL_FORM_NOT_ACTIVE"
  | "LEGAL_FORM_LIST_MISSING";

export interface CandidateProblem {
  readonly code: CandidateProblemCode;
  readonly path: string;
}

export type CandidateStatus = "ACCEPTED" | "REFUSED" | "INCOMPLETE" | "INVALID";

export interface CandidateResult {
  readonly status: CandidateStatus;
  readonly problems: readonly CandidateProblem[];
  // HARD findings of the changed record that block the correction: findings on an affected path,
  // and findings that the record did not have before the change.
  readonly blockingFindings: readonly IntakeFinding[];
  // Warnings that the change creates (they follow the normal warning and acknowledgement policy).
  readonly newWarnings: readonly IntakeFinding[];
  readonly before?: IntakeResult;
  readonly after?: IntakeResult;
  // The changed copy of the record (undefined when the change is invalid).
  readonly payload?: CanonicalEntityPayload;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export function isCandidatePath(path: unknown): path is string {
  return (
    typeof path === "string" &&
    path.length <= 60 &&
    CANDIDATE_PATHS.some((entry) => entry.pattern.test(path))
  );
}

function validChange(change: unknown): change is CandidateChange {
  if (!isObject(change) || !isCandidatePath(change["path"])) return false;
  const value = change["value"];
  const clearOnly =
    CANDIDATE_PATHS.find((entry) => entry.pattern.test(change["path"] as string))?.clearOnly ===
    true;
  if (clearOnly) return value === null;
  return (
    typeof value === "string" && value.length > 0 && value.length <= MAX_CANDIDATE_VALUE_LENGTH
  );
}

// A copy of the payload with the changes applied, or the first problem. The input is not changed.
export function applyCandidateChanges(
  payload: CanonicalEntityPayload,
  changes: readonly CandidateChange[],
): { payload: CanonicalEntityPayload } | { problem: CandidateProblem } {
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > MAX_CANDIDATE_CHANGES) {
    return { problem: { code: "INVALID_CHANGE", path: "" } };
  }
  const paths = new Set<string>();
  for (const change of changes) {
    if (!validChange(change) || paths.has(change.path)) {
      return {
        problem: {
          code: "INVALID_CHANGE",
          path:
            isObject(change) && typeof change["path"] === "string"
              ? change["path"].slice(0, 60)
              : "",
        },
      };
    }
    paths.add(change.path);
  }
  // The payload is plain data (strings, arrays, objects), so a JSON copy is exact.
  const copy = JSON.parse(JSON.stringify(payload ?? {})) as Record<string, unknown>;
  for (const change of changes) {
    const parts = change.path.split(".");
    let node: unknown = copy;
    for (const part of parts.slice(0, -1)) {
      node = Array.isArray(node)
        ? node[Number(part)]
        : isObject(node) && Object.prototype.hasOwnProperty.call(node, part)
          ? node[part]
          : undefined;
    }
    // The corrected address (or the record itself) must already exist: a suggestion never creates one.
    if (!isObject(node)) return { problem: { code: "TARGET_MISSING", path: change.path } };
    const key = parts[parts.length - 1] as string;
    // Reflect.deleteProperty on an allowlisted key only (the path matched CANDIDATE_PATHS).
    if (change.value === null) Reflect.deleteProperty(node, key);
    else node[key] = change.value;
  }
  return { payload: copy as CanonicalEntityPayload };
}

// The paths whose findings belong to a change: the field itself, the other fields of the same
// address (region rules read the country and postal code), and the legal form group.
function affectedPrefixes(changes: readonly CandidateChange[]): string[] {
  const prefixes = new Set<string>();
  for (const { path } of changes) {
    if (path.endsWith(".region")) prefixes.add(path.slice(0, -"region".length));
    else {
      prefixes.add("entityLegalFormCode");
      prefixes.add("otherEntityLegalFormName");
      prefixes.add("registrationEntityId");
    }
  }
  return [...prefixes];
}

function legalFormProblems(
  payload: CanonicalEntityPayload,
  changes: readonly CandidateChange[],
  lists: IntakeListSnapshot | undefined,
): CandidateProblem[] {
  const change = changes.find((item) => item.path === "entityLegalFormCode");
  if (!change || change.value === null) return [];
  const code = change.value.trim().toUpperCase();
  if (LEGAL_FORM_CODES_NEEDING_TEXT.includes(code)) {
    return [{ code: "LEGAL_FORM_NEEDS_EDIT_WORKFLOW", path: change.path }];
  }
  const rows = lists?.lists?.["ELF_LIST"]?.rows;
  if (!Array.isArray(rows)) return [{ code: "LEGAL_FORM_LIST_MISSING", path: change.path }];
  const active = applicableLegalForms(
    legalFormIndex(rows as Record<string, unknown>[], true),
    payload.legalJurisdiction,
  );
  return active.some((entry) => entry.code === code)
    ? []
    : [{ code: "LEGAL_FORM_NOT_ACTIVE", path: change.path }];
}

// Evaluates a proposed correction. ACCEPTED only when the changes are valid, every rule could run,
// and the changed record has no blocking HARD finding. The caller must still check where the value
// came from (for P-08: the stored GLEIF response), who may apply it and whether it is current.
export function evaluateCandidate(
  payload: CanonicalEntityPayload,
  changes: readonly CandidateChange[],
  lists: IntakeListSnapshot | undefined,
  context: IntakeContext,
): CandidateResult {
  const applied = applyCandidateChanges(payload, changes);
  if ("problem" in applied) {
    return {
      status: "INVALID",
      problems: [applied.problem],
      blockingFindings: [],
      newWarnings: [],
    };
  }
  const before = evaluateEntity(payload, lists, context);
  const after = evaluateEntity(applied.payload, lists, context);
  const problems = legalFormProblems(applied.payload, changes, lists);
  const prefixes = affectedPrefixes(changes);
  const known = new Set(before.hard.map((finding) => finding.identity));
  const blockingFindings = after.hard.filter(
    (finding) =>
      !known.has(finding.identity) ||
      prefixes.some((prefix) => finding.path === prefix || finding.path.startsWith(prefix)),
  );
  const knownWarnings = new Set(before.warnings.map((finding) => finding.identity));
  const newWarnings = after.warnings.filter((finding) => !knownWarnings.has(finding.identity));
  const missingList = problems.some((problem) => problem.code === "LEGAL_FORM_LIST_MISSING");
  const status: CandidateStatus =
    !after.complete || missingList
      ? "INCOMPLETE"
      : problems.length > 0 || blockingFindings.length > 0
        ? "REFUSED"
        : "ACCEPTED";
  return {
    status,
    problems,
    blockingFindings,
    newWarnings,
    before,
    after,
    payload: applied.payload,
  };
}
