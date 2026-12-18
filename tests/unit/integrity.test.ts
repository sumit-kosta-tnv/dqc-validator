// DQC v3.6 Upload Guard (D-11, T-01 rule 9): the pure integrity rules.
// The fixtures were captured from the backend's recordCanonical.ts BEFORE the rules moved here,
// so these tests prove the moved code gives the same canonical form, text, hash and paths.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import fixtures from "../fixtures/integrity/hashCompatibility.json";
import {
  canonicalise,
  classifyGuardedRecord,
  compareCanonicalRecords,
  diffRecords,
  labelFor,
  lapseParentRelationship,
  safeLabelFor,
  serializeCanonical,
  validatePublicationMembership,
  validateRecordIntegrity,
  validateStatusChangeDiff,
  validateStatusTransition,
} from "../../src/index";

const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- test data of any shape
type Json = any;
interface Canonical {
  lei: Record<string, Json>;
  rr: Record<string, Json>[];
  re: Record<string, Json>[];
}
const at = <T>(items: T[], index: number): T => {
  const item = items[index];
  if (item === undefined) throw new Error(`No item ${index}`);
  return item;
};
const base = () => clone(fixtures.cases.new_two_parents.canonical) as unknown as Canonical;
const OUR_LOU = "984500ID493BDCR4B368";
const NOW = new Date("2027-01-15T10:00:00.000Z");

describe("hash compatibility with the backend before the move", () => {
  for (const [name, item] of Object.entries(fixtures.cases)) {
    it(`${name}: same canonical form, same text, same SHA-256`, () => {
      // Canonicalising an already canonical set must give the same set (idempotent).
      const again = canonicalise(item.canonical as never);
      expect(again).toEqual(item.canonical);
      expect(serializeCanonical(again)).toBe(item.serialized);
      expect(sha256(serializeCanonical(again))).toBe(item.hash);
    });
  }

  it("raw values: dates, 0, false, empty and null entries, Unicode", () => {
    const raw = {
      lei: {
        b: 0,
        a: false,
        d: new Date("2026-01-02T03:04:05.006Z"),
        e: "",
        n: null,
        arr: [3, null, "", { z: 1, y: [] }],
        u: "名前",
      },
      rr: [{ x: "1" }],
      re: [],
    };
    const canonical = canonicalise(raw);
    expect(canonical).toEqual(fixtures.rawCase.canonical);
    expect(sha256(serializeCanonical(canonical))).toBe(fixtures.rawCase.hash);
    expect((canonical.lei as Record<string, unknown>)["b"]).toBe(0);
    expect((canonical.lei as Record<string, unknown>)["a"]).toBe(false);
  });

  it("changed paths and labels are the same as before", () => {
    expect(diffRecords(fixtures.diffCase.expected, fixtures.diffCase.actual)).toEqual(
      fixtures.diffCase.paths,
    );
    expect(fixtures.diffCase.paths.map(labelFor)).toEqual(fixtures.diffCase.labels);
  });
});

describe("canonicalisation (section 90)", () => {
  it("key order does not matter; Date and ISO text give the same form", () => {
    const a = canonicalise({ lei: { b: 1, a: { d: 2, c: 3 } }, rr: [], re: [] });
    const b = canonicalise({ lei: { a: { c: 3, d: 2 }, b: 1 }, rr: [], re: [] });
    expect(serializeCanonical(a)).toBe(serializeCanonical(b));
    const withDate = canonicalise({
      lei: { t: new Date("2026-05-01T00:00:00.000Z") },
      rr: [],
      re: [],
    });
    const withText = canonicalise({ lei: { t: "2026-05-01T00:00:00.000Z" }, rr: [], re: [] });
    expect(serializeCanonical(withDate)).toBe(serializeCanonical(withText));
  });

  it("only records go in: a file header cannot change the form", () => {
    const records = { lei: { LEI: "X" }, rr: [], re: [] };
    const withHeader = { ...records, header: { ContentDate: "2027-01-01T00:00:00Z" } };
    expect(serializeCanonical(canonicalise(withHeader))).toBe(
      serializeCanonical(canonicalise(records)),
    );
  });

  it("every meaningful change is detected", () => {
    const changes: [string, (c: Canonical) => void, string][] = [
      ["array order", (c) => c.rr.reverse(), "Relationship record 1"],
      ["legal name", (c) => (c.lei["legalName"] = "Other"), "Legal name"],
      [
        "headquarters city",
        (c) => (c.lei["headquarterAddress"]["City"] = "Other"),
        "Headquarters address, City",
      ],
      [
        "registration identifier",
        (c) => (c.lei["RegistrationAuthority"]["RegistrationAuthorityEntityID"] = "999"),
        "Registration authority",
      ],
      ["legal form text", (c) => (c.lei["otherLegalForm"] = "Other text"), "Legal form (other)"],
      [
        "relationship",
        (c) => (at(c.rr, 0)["Relationship"]["RelationshipStatus"] = "INACTIVE"),
        "Relationship record 1",
      ],
      [
        "reporting exception",
        (c) => c.re.push({ Exception: { ExceptionReason: "NON_CONSOLIDATING" } }),
        "Reporting exception 1",
      ],
      [
        "one second",
        (c) =>
          (c.lei["registration"]["LastUpdateDate"] = c.lei["registration"][
            "LastUpdateDate"
          ].replace(
            /:(\d{2})\./,
            (_: string, s: string) => `:${String((Number(s) + 1) % 60).padStart(2, "0")}.`,
          )),
        "Last update date",
      ],
    ];
    for (const [name, change, label] of changes) {
      const expected = base();
      const actual = base();
      change(actual);
      const result = compareCanonicalRecords(expected, actual);
      expect(result.match, name).toBe(false);
      expect(sha256(serializeCanonical(actual as never)), name).not.toBe(
        sha256(serializeCanonical(expected as never)),
      );
      expect(result.changedFields.join("|"), name).toContain(label);
    }
  });

  it("Unicode text stays as it is", () => {
    expect(fixtures.cases.unicode_legal_name.canonical.lei.legalName).toBe(
      "Société Générale Ünïcødé 株式会社 – Ω",
    );
  });
});

describe("record integrity (section 91)", () => {
  const good = "a".repeat(64);
  it("match, mismatch and invalid hashes", () => {
    expect(validateRecordIntegrity(good, good)).toMatchObject({ ok: true, status: "MATCH" });
    expect(validateRecordIntegrity(good, "b".repeat(64))).toMatchObject({
      ok: false,
      status: "MISMATCH",
    });
    expect(validateRecordIntegrity("A".repeat(64), good)).toMatchObject({
      ok: false,
      status: "INVALID_EXPECTED_HASH",
    });
    expect(validateRecordIntegrity("abc", good).status).toBe("INVALID_EXPECTED_HASH");
    expect(validateRecordIntegrity(null, good).status).toBe("INVALID_EXPECTED_HASH");
    expect(validateRecordIntegrity(good, undefined).status).toBe("INVALID_ACTUAL_HASH");
  });

  it("classification: history is skipped, a missing hash after D-11 Issue is a failure", () => {
    expect(classifyGuardedRecord({ issuedRecordsHash: good })).toBe("GUARDED");
    expect(classifyGuardedRecord({ issuedRecordsHash: null })).toBe("LEGACY_UNVERIFIED");
    expect(classifyGuardedRecord({ issuedRecordsHash: null, lastIssuedPreCheckId: "pc-1" })).toBe(
      "MISSING_HASH",
    );
    expect(classifyGuardedRecord({ issuedRecordsHash: "", issuedRecordsAuditId: "audit-1" })).toBe(
      "MISSING_HASH",
    );
    expect(classifyGuardedRecord({ issuedRecordsHash: null, lastIssuedPreCheckId: "  " })).toBe(
      "LEGACY_UNVERIFIED",
    );
    expect(classifyGuardedRecord({ issuedRecordsHash: "not-a-hash" })).toBe("INVALID_HASH");
    expect(classifyGuardedRecord({ issuedRecordsHash: 42 })).toBe("INVALID_HASH");
  });

  it("relationship-only and exception-only changes are found", () => {
    const actual = base();
    at(actual.rr, 1)["Registration"]["RegistrationStatus"] = "LAPSED";
    expect(compareCanonicalRecords(base(), actual).changedFields).toEqual([
      "Relationship record 2",
    ]);
    const withException = clone(fixtures.cases.new_exceptions.canonical) as unknown as Canonical;
    const changed = clone(withException);
    at(changed.re, 0)["Exception"]["ExceptionReason"] = "BINDING_LEGAL_COMMITMENTS";
    expect(compareCanonicalRecords(withException, changed).changedFields).toEqual([
      "Reporting exception 1",
    ]);
  });

  it("unknown paths get a safe label; the result is bounded", () => {
    expect(safeLabelFor("lei.somethingNew")).toBe("Other record field");
    expect(labelFor("lei.somethingNew")).toBe("lei.somethingNew");
    const many = {
      lei: Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`k${i}`, i])),
      rr: [],
      re: [],
    };
    const result = compareCanonicalRecords({ lei: {}, rr: [], re: [] }, many, { maxPaths: 10 });
    expect(result.changedPaths).toHaveLength(10);
    expect(result.truncated).toBe(true);
  });

  it("membership: duplicates and count differences fail", () => {
    expect(validatePublicationMembership(["A", "B"], 2).ok).toBe(true);
    expect(validatePublicationMembership(["A", "a"], 2)).toMatchObject({
      ok: false,
      duplicates: ["A"],
    });
    expect(validatePublicationMembership(["A"], 2).ok).toBe(false);
    expect(validatePublicationMembership(["A"], Number.NaN).ok).toBe(false);
  });
});

describe("status transitions (section 92)", () => {
  const lapse = (current: unknown, extra: Record<string, unknown> = {}) =>
    validateStatusTransition(current, "LAPSED", {
      workflow: "AUTO_LAPSE",
      now: NOW,
      ourLou: OUR_LOU,
      managingLou: OUR_LOU,
      nextRenewalDate: "2027-01-14T00:00:00.000Z",
      ...extra,
    });

  it("valid lapse, already lapsed, not yet due, other LOU, invalid NRD", () => {
    expect(lapse("ISSUED")).toMatchObject({ ok: true, outcome: "ALLOWED" });
    expect(lapse("LAPSED").outcome).toBe("ALREADY_DONE");
    expect(lapse("ISSUED", { nextRenewalDate: "2027-01-15T23:59:59.000Z" }).outcome).toBe(
      "NOT_ELIGIBLE",
    );
    expect(lapse("ISSUED", { nextRenewalDate: "2027-01-16" }).outcome).toBe("NOT_ELIGIBLE");
    expect(lapse("ISSUED", { managingLou: "5493000000000000000X" }).outcome).toBe("NOT_ELIGIBLE");
    expect(lapse("ISSUED", { nextRenewalDate: "2027-02-30" }).outcome).toBe("NOT_ELIGIBLE");
    expect(lapse("ISSUED", { nextRenewalDate: null }).outcome).toBe("NOT_ELIGIBLE");
    expect(lapse("RETIRED").outcome).toBe("NOT_ELIGIBLE");
    expect(lapse("PENDING_TRANSFER").outcome).toBe("NOT_ELIGIBLE");
  });

  it("transfer statuses need the transfer workflow and the right current status", () => {
    const transfer = (
      current: string,
      next: string,
      workflow: "TRANSFER" | "AUTO_LAPSE" = "TRANSFER",
    ) => validateStatusTransition(current, next, { workflow, now: NOW, ourLou: OUR_LOU });
    expect(transfer("ISSUED", "PENDING_TRANSFER").ok).toBe(true);
    expect(transfer("LAPSED", "PENDING_TRANSFER").ok).toBe(true);
    expect(transfer("PENDING_TRANSFER", "PENDING_ARCHIVAL").ok).toBe(true);
    expect(transfer("ISSUED", "PENDING_ARCHIVAL").outcome).toBe("NOT_ELIGIBLE");
    expect(transfer("ISSUED", "PENDING_TRANSFER", "AUTO_LAPSE").outcome).toBe("NOT_ALLOWED");
    expect(
      validateStatusTransition("ISSUED", "LAPSED", {
        workflow: "TRANSFER",
        now: NOW,
        ourLou: OUR_LOU,
      }).outcome,
    ).toBe("NOT_ALLOWED");
    expect(transfer("ISSUED", "ISSUED").outcome).toBe("INVALID_REQUEST");
    expect(transfer("ISSUED", "RETIRED").outcome).toBe("INVALID_REQUEST");
    expect(
      validateStatusTransition("ISSUED", "LAPSED", {
        workflow: "AUTO_LAPSE",
        now: new Date("x"),
        ourLou: OUR_LOU,
      }).outcome,
    ).toBe("INVALID_REQUEST");
  });

  it("only permitted fields may change", () => {
    const before = base();
    const lapsed = base();
    lapsed.lei["registration"]["RegistrationStatus"] = "LAPSED";
    lapsed.lei["registration"]["LastUpdateDate"] = NOW.toISOString();
    at(lapsed.rr, 0)["Registration"]["RegistrationStatus"] = "LAPSED";
    lapsed.lei["TransliteratedOtherAddresses"] = [{ line1: "x" }];
    expect(validateStatusChangeDiff(before, lapsed, "LAPSED")).toMatchObject({
      ok: true,
      forbiddenPaths: [],
    });

    for (const [name, change] of [
      ["legal name", (c: Canonical) => (c.lei["legalName"] = "Other")],
      ["legal address", (c: Canonical) => (c.lei["localAddress"]["City"] = "Other")],
      [
        "IRD",
        (c: Canonical) =>
          (c.lei["registration"]["InitialRegistrationDate"] = "2000-01-01T00:00:00.000Z"),
      ],
      [
        "NRD",
        (c: Canonical) => (c.lei["registration"]["NextRenewalDate"] = "2099-01-01T00:00:00.000Z"),
      ],
      [
        "relationship period",
        (c: Canonical) => (at(c.rr, 0)["Relationship"]["RelationshipStatus"] = "INACTIVE"),
      ],
    ] as const) {
      const after = clone(lapsed);
      change(after);
      const result = validateStatusChangeDiff(before, after, "LAPSED");
      expect(result.ok, name).toBe(false);
      expect(result.messageKey, name).toBe("integrity.status.forbidden_fields");
    }
    // A transfer status may not touch relationship records.
    const transfer = base();
    transfer.lei["registration"]["RegistrationStatus"] = "PENDING_TRANSFER";
    at(transfer.rr, 0)["Registration"]["RegistrationStatus"] = "LAPSED";
    expect(validateStatusChangeDiff(before, transfer, "PENDING_TRANSFER").ok).toBe(false);
    // No status change at all is refused too.
    expect(validateStatusChangeDiff(before, base(), "LAPSED").messageKey).toBe(
      "integrity.status.no_status_change",
    );
  });

  it("lapsing a parent relationship follows the auto-lapse Lambda", () => {
    expect(lapseParentRelationship({ rrRegistrationStatus: "PUBLISHED", a: 1 }, NOW)).toEqual({
      rrRegistrationStatus: "LAPSED",
      a: 1,
      lastUpdateDate: NOW.toISOString(),
    });
    expect(lapseParentRelationship({ rrRegistrationStatus: "LAPSED" }, NOW)).toBeNull();
    expect(lapseParentRelationship(null, NOW)).toBeNull();
    expect(lapseParentRelationship([], NOW)).toBeNull();
  });
});

describe("security", () => {
  it("prototype keys are ordinary data, never merged into objects", () => {
    const hostile = JSON.parse('{"lei":{"__proto__":{"polluted":true},"a":1},"rr":[],"re":[]}');
    canonicalise(hostile);
    expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
  });
  it("deep nesting fails closed", () => {
    let deep: Record<string, unknown> = {};
    const root = deep;
    for (let i = 0; i < 40; i += 1) deep = (deep["x"] = {}) as Record<string, unknown>;
    expect(() => canonicalise({ lei: root, rr: [], re: [] })).toThrow(/too deeply/);
  });
});
