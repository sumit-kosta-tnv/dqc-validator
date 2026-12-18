// D-11 (Upload Guard): the pure decisions about one issued record. The backend computes the
// hash (SHA-256 of serializeCanonical) and passes it in; nothing here reads a database.

export const RECORD_HASH_PATTERN = /^[0-9a-f]{64}$/;

export type RecordIntegrityStatus =
  | "MATCH"
  | "MISMATCH"
  | "INVALID_EXPECTED_HASH"
  | "INVALID_ACTUAL_HASH";

export interface RecordIntegrityResult {
  ok: boolean;
  rule: "D11_RECORD_HASH";
  status: RecordIntegrityStatus;
  messageKey: string;
}

// Compares the stored (authorized) hash with the hash of the record as it is now.
// Only lower-case 64-character hex is a valid hash. Anything else fails closed.
export function validateRecordIntegrity(
  expectedHash: unknown,
  actualHash: unknown,
): RecordIntegrityResult {
  const result = (status: RecordIntegrityStatus): RecordIntegrityResult => ({
    ok: status === "MATCH",
    rule: "D11_RECORD_HASH",
    status,
    messageKey: `integrity.hash.${status.toLowerCase()}`,
  });
  if (typeof expectedHash !== "string" || !RECORD_HASH_PATTERN.test(expectedHash))
    return result("INVALID_EXPECTED_HASH");
  if (typeof actualHash !== "string" || !RECORD_HASH_PATTERN.test(actualHash))
    return result("INVALID_ACTUAL_HASH");
  return result(expectedHash === actualHash ? "MATCH" : "MISMATCH");
}

// How the Upload Guard treats one issued record.
// - GUARDED: it has a stored hash, so it is verified.
// - LEGACY_UNVERIFIED: no hash and no evidence that it was ever issued or changed under D-11.
//   It stays in the full file but is not verified (guidance: historical records are skipped).
// - MISSING_HASH: no hash, but the record says it was issued from a DQM Pre-Check or changed
//   by the controlled status change service. That is an integrity failure, not history.
// - INVALID_HASH: a hash is stored but it is not a SHA-256 hex value.
export type GuardClass = "GUARDED" | "LEGACY_UNVERIFIED" | "MISSING_HASH" | "INVALID_HASH";

export interface GuardEvidence {
  issuedRecordsHash: unknown;
  // The Pre-Check used at the last Issue (IssuedEntity.lastIssuedPreCheckId).
  lastIssuedPreCheckId?: unknown;
  // The audit row of the last controlled status change (IssuedEntity.issuedRecordsAuditId).
  issuedRecordsAuditId?: unknown;
}

const present = (value: unknown) => typeof value === "string" && value.trim().length > 0;

export function classifyGuardedRecord(evidence: GuardEvidence): GuardClass {
  const hash = evidence.issuedRecordsHash;
  if (hash === null || hash === undefined || hash === "") {
    return present(evidence.lastIssuedPreCheckId) || present(evidence.issuedRecordsAuditId)
      ? "MISSING_HASH"
      : "LEGACY_UNVERIFIED";
  }
  return typeof hash === "string" && RECORD_HASH_PATTERN.test(hash) ? "GUARDED" : "INVALID_HASH";
}

// Membership check for a full file: every LEI once, and the count equals the count read in
// the same database snapshot. Per-record hashes alone cannot prove that nothing is missing.
export interface MembershipResult {
  ok: boolean;
  rule: "D11_FILE_MEMBERSHIP";
  expectedCount: number;
  actualCount: number;
  duplicates: string[];
  messageKey: string;
}

export function validatePublicationMembership(
  leis: readonly string[],
  expectedCount: number,
): MembershipResult {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const lei of leis) {
    const key = typeof lei === "string" ? lei.trim().toUpperCase() : "";
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  const ok =
    Number.isSafeInteger(expectedCount) && expectedCount === leis.length && duplicates.size === 0;
  return {
    ok,
    rule: "D11_FILE_MEMBERSHIP",
    expectedCount,
    actualCount: leis.length,
    duplicates: [...duplicates].slice(0, 50),
    messageKey: ok ? "integrity.membership.ok" : "integrity.membership.failed",
  };
}
