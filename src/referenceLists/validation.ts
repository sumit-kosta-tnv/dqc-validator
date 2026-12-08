import type {
  ReferenceListCollection,
  ReferenceListSnapshot,
  ReferenceListValidationIssue,
  VersionedReferenceList,
} from "../types/referenceList.types";
import { inspectInput, isPlainObject } from "../utils/safeObject";

function validList(value: unknown): value is VersionedReferenceList<unknown> {
  return (
    isPlainObject(value) &&
    typeof value["version"] === "string" &&
    value["version"].trim().length > 0 &&
    Array.isArray(value["data"])
  );
}

export function createReferenceListSnapshot(
  supplied: ReferenceListCollection | undefined,
): ReferenceListSnapshot {
  const lists: Record<string, VersionedReferenceList<unknown> | undefined> = Object.create(null);
  const versions: Record<string, string> = Object.create(null);
  const issues: ReferenceListValidationIssue[] = [];

  if (supplied === undefined) return { lists, versions, issues };
  const inspection = inspectInput(supplied);
  if (!inspection.valid) {
    issues.push({ list: "*", code: "INVALID_DATA", message: inspection.reason ?? "Invalid data." });
    return { lists, versions, issues };
  }

  for (const [name, value] of Object.entries(supplied)) {
    if (!validList(value)) {
      issues.push({
        list: name,
        code: "INVALID_DATA",
        message: "Reference list must have a non-empty version and an array of data.",
      });
      continue;
    }
    const data = Object.freeze([...value.data]);
    const snapshot = Object.freeze({ version: value.version, data });
    lists[name] = snapshot;
    versions[name] = value.version;
  }
  return {
    lists: Object.freeze(lists),
    versions: Object.freeze(versions),
    issues: Object.freeze(issues),
  };
}
