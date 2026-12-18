// D-11: the canonical form of a published record set.
//
// Moved here from the backend (recordCanonical.ts) without any change in behaviour, so that
// every stored issuedRecordsHash stays valid. The rules are:
// - object keys are sorted;
// - Date values become ISO strings (UTC);
// - empty strings, null and undefined are removed; 0, false and other values are kept;
// - arrays keep their order (empty entries are dropped, the rest keep their order);
// - only the records { lei, rr, re } go in, never a file header, so a new ContentDate
//   never changes the canonical form.
// Hashing (SHA-256) stays in the backend, because it needs node:crypto.

export type CanonicalValue =
  | string
  | number
  | boolean
  | CanonicalValue[]
  | { [key: string]: CanonicalValue };
export interface CanonicalRecords {
  lei: CanonicalValue;
  rr: CanonicalValue[];
  re: CanonicalValue[];
}
export interface RecordSetInput {
  lei: unknown;
  rr: readonly unknown[];
  re: readonly unknown[];
}

const MAX_DEPTH = 32;

function canonicalValue(value: unknown, depth: number): CanonicalValue | undefined {
  if (depth > MAX_DEPTH) throw new Error("The record is nested too deeply to compare.");
  if (value === null || value === undefined || value === "") return undefined;
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) throw new Error("The record holds an invalid date.");
    return value.toISOString();
  }
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("The record holds a number that is not finite.");
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => canonicalValue(item, depth + 1))
      .filter((item): item is CanonicalValue => item !== undefined);
  }
  if (typeof value === "object") {
    const result: Record<string, CanonicalValue> = {};
    for (const key of Object.keys(value as object).sort()) {
      const item = canonicalValue((value as Record<string, unknown>)[key], depth + 1);
      if (item !== undefined) result[key] = item;
    }
    return result;
  }
  throw new Error(`The record holds a value of type ${typeof value} that cannot be compared.`);
}

export function canonicalise(records: RecordSetInput): CanonicalRecords {
  return {
    lei: canonicalValue(records.lei, 0) ?? {},
    rr: records.rr.map((record) => canonicalValue(record, 0) ?? {}),
    re: records.re.map((record) => canonicalValue(record, 0) ?? {}),
  };
}

// The exact text that is hashed. Keys are already sorted by canonicalise, so this is stable.
export function serializeCanonical(canonical: CanonicalRecords): string {
  return JSON.stringify(canonical);
}
