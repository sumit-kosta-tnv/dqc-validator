// DQC v3.6 F7 (D-09): entity creation date at most 30 days ahead of the trusted UTC time.
// Synthetic data only. The same file is run under several TZ values (see the F7 document).
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  MAX_CREATION_DATE_FUTURE_DAYS,
  addUtcDays,
  checkCreationDate,
  evaluateBatch,
  evaluateEntity,
  evaluateField,
  listIntakeRules,
  maximumCreationDate,
  parseCreationDate,
  type CanonicalEntityPayload,
  type IntakeContext,
} from "../../src/index";
import { run as runCheck } from "./rules/helpers";

const D09 = new Set([
  "CREATION_DATE_INVALID",
  "CREATION_DATE_TOO_FAR_AHEAD",
  "CREATION_DATE_IN_FUTURE",
]);
const at = (now: string): IntakeContext => ({ ...INTAKE_GOLDEN_CONTEXT, now });
const d09 = (entityCreationDate: unknown, now = "2027-01-11T10:00:00.000Z", extra = {}) =>
  evaluateEntity(
    { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate, ...extra } as CanonicalEntityPayload,
    INTAKE_GOLDEN_LISTS,
    at(now),
  ).findings.filter((finding) => D09.has(finding.rule));
const summary = (value: unknown, now?: string) =>
  d09(value, now).map((finding) => `${finding.rule} ${finding.severity}`);

describe("D-09 golden boundaries, date-only (reference 2027-01-11)", () => {
  it.each([
    ["D09-01", "2027-01-10", []],
    ["D09-02", "2027-01-11", []],
    ["D09-03", "2027-01-12", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["D09-04", "2027-01-20", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["D09-05", "2027-02-09", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["D09-06", "2027-02-10", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["D09-07", "2027-02-11", ["CREATION_DATE_TOO_FAR_AHEAD HARD"]],
    ["D09-08", "2027-03-01", ["CREATION_DATE_TOO_FAR_AHEAD HARD"]],
  ])("%s %s", (_id, value, expected) => {
    // Any time of the reference day gives the same answer for a calendar date.
    for (const now of [
      "2027-01-11T00:00:00.000Z",
      "2027-01-11T10:00:00.000Z",
      "2027-01-11T23:59:59.999Z",
    ])
      expect(summary(value, now)).toEqual(expected);
  });

  it("HARD finding: path, check, message key and parameters; the date is not changed", () => {
    const payload = { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate: "2027-02-11" };
    const result = evaluateEntity(payload, INTAKE_GOLDEN_LISTS, at("2027-01-11T10:00:00.000Z"));
    const [finding] = result.hard.filter((item) => D09.has(item.rule));
    expect(finding).toMatchObject({
      rule: "CREATION_DATE_TOO_FAR_AHEAD",
      req: "D-09",
      severity: "HARD",
      path: "entityCreationDate",
      checks: ["C000355"],
      messageKey: "intake.creationDate.tooFarAhead",
      value: "2027-02-11",
      params: {
        enteredDate: "2027-02-11",
        referenceDate: "2027-01-11",
        maximumDate: "2027-02-10",
        maximumFutureDays: 30,
      },
    });
    expect(finding?.needsStaffAck).toBeUndefined();
    expect(payload.entityCreationDate).toBe("2027-02-11");
    expect(INTAKE_MESSAGES_EN["intake.creationDate.tooFarAhead"]).toMatch(
      /^The creation date can't be more than 30 days from today\. Check the date on the registration document\./,
    );
  });

  it("WARN finding needs VLA acknowledgement and does not block", () => {
    const result = evaluateEntity(
      { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate: "2027-01-20" },
      INTAKE_GOLDEN_LISTS,
      at("2027-01-11T10:00:00.000Z"),
    );
    expect(result.hard.filter((item) => D09.has(item.rule))).toEqual([]);
    expect(result.warnings.find((item) => item.rule === "CREATION_DATE_IN_FUTURE")).toMatchObject({
      severity: "WARN",
      needsStaffAck: true,
      messageKey: "intake.creationDate.future",
      params: { enteredDate: "2027-01-20", referenceDate: "2027-01-11", maximumFutureDays: 30 },
    });
  });

  it("one finding per value: HARD and WARN never together", () => {
    for (let day = -5; day < 70; day += 1) {
      const value = addUtcDays("2027-01-11", day);
      expect(d09(value).length).toBeLessThanOrEqual(1);
    }
  });
});

describe("D-09 timestamps keep their precision (reference 2027-01-11T10:00:00.000Z)", () => {
  it.each([
    ["2027-01-11T09:59:59.999Z", []],
    ["2027-01-11T10:00:00.000Z", []],
    ["2027-01-11T10:00:00.001Z", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["2027-02-10T09:59:59.999Z", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["2027-02-10T10:00:00.000Z", ["CREATION_DATE_IN_FUTURE WARN"]],
    ["2027-02-10T10:00:00.001Z", ["CREATION_DATE_TOO_FAR_AHEAD HARD"]],
    ["2027-02-10T15:30:00+05:30", ["CREATION_DATE_IN_FUTURE WARN"]], // = 10:00:00Z
    ["2027-02-10T15:30:01+05:30", ["CREATION_DATE_TOO_FAR_AHEAD HARD"]],
  ])("%s", (value, expected) => {
    expect(summary(value)).toEqual(expected);
  });

  it("the timestamp limit is exact; the parameters are ISO times", () => {
    expect(checkCreationDate("2027-02-10T10:00:00.001Z", "2027-01-11T10:00:00.000Z")).toEqual({
      status: "TOO_FAR_AHEAD",
      precision: "TIMESTAMP",
      enteredDate: "2027-02-10T10:00:00.001Z",
      referenceDate: "2027-01-11T10:00:00.000Z",
      maximumDate: "2027-02-10T10:00:00.000Z",
    });
  });
});

describe("D-09 UTC midnight, months and years", () => {
  it("the calendar limit moves at UTC midnight, never at local midnight", () => {
    expect(maximumCreationDate("2027-01-11T23:59:59.999Z")).toBe("2027-02-10");
    expect(maximumCreationDate("2027-01-12T00:00:00.000Z")).toBe("2027-02-11");
    expect(summary("2027-02-11", "2027-01-11T23:59:59.999Z")).toEqual([
      "CREATION_DATE_TOO_FAR_AHEAD HARD",
    ]);
    expect(summary("2027-02-11", "2027-01-12T00:00:00.000Z")).toEqual([
      "CREATION_DATE_IN_FUTURE WARN",
    ]);
    // 2027-01-11T20:00 in New York is already 2027-01-12 in UTC.
    expect(maximumCreationDate("2027-01-11T20:00:00-05:00")).toBe("2027-02-11");
  });

  it.each([
    ["2027-01-31", "2027-03-02"],
    ["2027-12-15", "2028-01-14"],
    ["2028-02-01", "2028-03-02"],
    ["2028-02-29", "2028-03-30"],
  ])("reference %s: maximum %s", (reference, maximum) => {
    expect(maximumCreationDate(`${reference}T12:00:00Z`)).toBe(maximum);
    expect(summary(maximum, `${reference}T12:00:00Z`)).toEqual(["CREATION_DATE_IN_FUTURE WARN"]);
    expect(summary(addUtcDays(maximum, 1), `${reference}T12:00:00Z`)).toEqual([
      "CREATION_DATE_TOO_FAR_AHEAD HARD",
    ]);
  });

  it("daylight-saving changes do not matter (UTC arithmetic only)", () => {
    expect(maximumCreationDate("2027-03-14T06:59:00Z")).toBe("2027-04-13"); // New York DST day
    expect(maximumCreationDate("2027-03-28T00:30:00Z")).toBe("2027-04-27"); // London DST day
    expect(maximumCreationDate("2027-04-04T13:59:00Z")).toBe("2027-05-04"); // Auckland DST end
  });
});

describe("invalid and missing creation dates", () => {
  // A value with a plausible year but no real calendar day: the D-09 invalid-date rule.
  it.each([
    "2027-02-30",
    "2027-02-29",
    "2027-13-01",
    "2027-00-10",
    "2027-01-00",
    "2027-1-5",
    "2027-02-30T10:00:00Z",
    "2027-01-11T10:00:00",
    "2027-01-11T24:00:00Z",
    `2027-01-11${" ".repeat(50)}`,
  ])("%j is invalid (HARD), never a D-09 pass", (value) => {
    expect(parseCreationDate(value).ok).toBe(false);
    expect(summary(value)).toEqual(["CREATION_DATE_INVALID HARD"]);
  });

  // A value without a four-digit year: D-08 (DATE_YEAR) gives the one finding, D-09 adds none.
  const dateYearOnly = (value: unknown) => {
    const result = evaluateEntity(
      { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate: value } as CanonicalEntityPayload,
      INTAKE_GOLDEN_LISTS,
      at("2027-01-11T10:00:00Z"),
    );
    expect(result.hard.map((finding) => finding.rule)).toContain("DATE_YEAR");
    expect(result.findings.filter((finding) => D09.has(finding.rule))).toEqual([]);
  };
  it.each(["not-a-date", "Invalid Date", "NaN", "Infinity", "05/01/2027", " 2027-01-11"])(
    "%j is refused by D-08 only",
    (value) => {
      expect(parseCreationDate(value).ok).toBe(false);
      dateYearOnly(value);
    },
  );

  it.each([[NaN], [Infinity], [20270111], [{}], [[]], [true], [null]])(
    "a non-text value %j is refused by D-08 only (no false pass)",
    (value) => dateYearOnly(value),
  );

  it("a Date object (not the canonical text) is invalid for D-09", () => {
    expect(summary(new Date("2027-01-11"))).toEqual(["CREATION_DATE_INVALID HARD"]);
  });

  it("2028-02-29 is a real day; 2027-02-29 is not", () => {
    expect(parseCreationDate("2028-02-29")).toMatchObject({ ok: true, precision: "DATE" });
    expect(parseCreationDate("2027-02-29").ok).toBe(false);
  });

  it.each([undefined, null, "", "   "])(
    "missing value %j: no D-09 finding (presence rules decide)",
    (value) => {
      expect(summary(value)).toEqual([]);
      expect(checkCreationDate(value, "2027-01-11T10:00:00Z")).toEqual({ status: "MISSING" });
    },
  );

  it("D-08 keeps its own finding; D-09 adds nothing to a leading-zero year", () => {
    for (const value of ["0201-05-01", "0999-12-31", "0024-01-01"]) {
      const result = evaluateEntity(
        { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate: value },
        INTAKE_GOLDEN_LISTS,
        at("2027-01-11T10:00:00Z"),
      );
      expect(result.hard.map((finding) => finding.rule)).toContain("DATE_YEAR");
      expect(result.findings.filter((finding) => D09.has(finding.rule))).toEqual([]);
    }
    for (const value of ["1000-01-01", "2001-05-01"]) expect(summary(value)).toEqual([]);
  });

  it("a missing or invalid trusted time is NOT_EVALUATED, never a pass", () => {
    expect(checkCreationDate("2027-03-01", "not a time")).toEqual({ status: "NO_REFERENCE_TIME" });
    expect(maximumCreationDate("not a time")).toBeUndefined();
  });
});

describe("registry, field validation, batch and determinism", () => {
  it("three rules, one req, never downgradable", () => {
    const rules = new Map(listIntakeRules().map((rule) => [rule.id, rule]));
    expect(rules.get("CREATION_DATE_TOO_FAR_AHEAD")).toMatchObject({
      req: "D-09",
      checks: ["C000355"],
      defaultSeverity: "HARD",
      downgradable: false,
    });
    expect(rules.get("CREATION_DATE_IN_FUTURE")).toMatchObject({
      req: "D-09",
      checks: ["C000355"],
      defaultSeverity: "WARN",
      downgradable: false,
    });
    expect(rules.get("CREATION_DATE_INVALID")).toMatchObject({
      req: "D-09",
      defaultSeverity: "HARD",
    });
    expect(MAX_CREATION_DATE_FUTURE_DAYS).toBe(30);
  });

  it("INTAKE_SEVERITY cannot lower the HARD rule; a body cannot change the time", () => {
    const lowered = {
      ...INTAKE_GOLDEN_LISTS,
      lists: {
        ...INTAKE_GOLDEN_LISTS.lists,
        INTAKE_SEVERITY: {
          version: "x",
          rows: [{ rule: "CREATION_DATE_TOO_FAR_AHEAD", severity: "WARN" }],
        },
      },
    };
    const payload = {
      ...INTAKE_GOLDEN_VALID_ENTITY,
      entityCreationDate: "2027-03-01",
      now: "2027-03-01",
    };
    const result = evaluateEntity(
      payload as CanonicalEntityPayload,
      lowered,
      at("2027-01-11T10:00:00Z"),
    );
    expect(result.hard.map((item) => item.rule)).toContain("CREATION_DATE_TOO_FAR_AHEAD");
    expect(result.severityIssues).toContainEqual(
      expect.objectContaining({ rule: "CREATION_DATE_TOO_FAR_AHEAD", reason: "CANNOT_DOWNGRADE" }),
    );
  });

  it("field validation of entityCreationDate runs D-08 and D-09 together", () => {
    const payload = { ...INTAKE_GOLDEN_VALID_ENTITY, entityCreationDate: "2027-02-11" };
    const result = evaluateField(
      "entityCreationDate",
      payload,
      INTAKE_GOLDEN_LISTS,
      at("2027-01-11T10:00:00Z"),
    );
    expect(result.findings.map((finding) => finding.rule)).toEqual(["CREATION_DATE_TOO_FAR_AHEAD"]);
    const year = evaluateField(
      "entityCreationDate",
      { ...payload, entityCreationDate: "0201-05-01" },
      INTAKE_GOLDEN_LISTS,
      at("2027-01-11T10:00:00Z"),
    );
    expect(year.findings.map((finding) => finding.rule)).toEqual(["DATE_YEAR"]);
  });

  it("the warning identity holds the date only, never the current time", () => {
    const identity = (now: string, value = "2027-01-20") => d09(value, now)[0]?.identity;
    expect(identity("2027-01-11T10:00:00Z")).toBe(identity("2027-01-15T23:00:00Z"));
    expect(identity("2027-01-11T10:00:00Z")).not.toBe(
      identity("2027-01-11T10:00:00Z", "2027-01-21"),
    );
    expect(identity("2027-01-11T10:00:00Z")).not.toContain("2027-01-11");
  });

  it("time-dependent: a warning on 11 Jan resolves by the creation date (date-only)", () => {
    expect(summary("2027-01-20", "2027-01-15T10:00:00Z")).toEqual(["CREATION_DATE_IN_FUTURE WARN"]);
    expect(summary("2027-01-20", "2027-01-20T00:00:00Z")).toEqual([]);
    expect(summary("2027-01-20", "2027-01-25T10:00:00Z")).toEqual([]);
  });

  it("same input and time: same result; nothing is cached between calls", () => {
    const first = d09("2027-02-10", "2027-01-11T10:00:00Z");
    expect(d09("2027-02-10", "2027-01-11T10:00:00Z")).toEqual(first);
    expect(d09("2027-02-10", "2027-01-10T10:00:00Z").map((f) => f.rule)).toEqual([
      "CREATION_DATE_TOO_FAR_AHEAD",
    ]);
    expect(d09("2027-02-10", "2027-01-11T10:00:00Z")).toEqual(first);
  });

  it("Bulk: 50 rows with one batch time; rows 7, 19, 33 refused, row 41 warned, dates unchanged", () => {
    const rows: CanonicalEntityPayload[] = Array.from({ length: 50 }, (_unused, index) => ({
      ...INTAKE_GOLDEN_VALID_ENTITY,
      legalName: `Synthetic Row ${index + 1} B.V.`,
    }));
    rows[6] = { ...rows[6], entityCreationDate: "2027-02-11" };
    rows[18] = { ...rows[18], entityCreationDate: "2027-03-01" };
    rows[32] = { ...rows[32], entityCreationDate: "2027-02-30" };
    rows[40] = { ...rows[40], entityCreationDate: "2027-01-20" };
    const batch = evaluateBatch(rows, INTAKE_GOLDEN_LISTS, {
      ...at("2027-01-11T23:59:59.999Z"),
      channel: "BULK",
    });
    const refused = batch.results.filter((row) => row.result.hard.length);
    expect(
      refused.map((row) => [
        row.row,
        row.result.hard.map((finding) => [finding.rule, finding.params]),
      ]),
    ).toEqual([
      [
        7,
        [
          [
            "CREATION_DATE_TOO_FAR_AHEAD",
            {
              enteredDate: "2027-02-11",
              referenceDate: "2027-01-11",
              maximumDate: "2027-02-10",
              maximumFutureDays: 30,
            },
          ],
        ],
      ],
      [
        19,
        [
          [
            "CREATION_DATE_TOO_FAR_AHEAD",
            {
              enteredDate: "2027-03-01",
              referenceDate: "2027-01-11",
              maximumDate: "2027-02-10",
              maximumFutureDays: 30,
            },
          ],
        ],
      ],
      [33, [["CREATION_DATE_INVALID", {}]]],
    ]);
    expect(batch.results[40]?.result.warnings.map((finding) => finding.rule)).toEqual([
      "CREATION_DATE_IN_FUTURE",
    ]);
    expect(rows[32]?.entityCreationDate).toBe("2027-02-30");
  });

  it("performance: 10,000 checks and a 500-row batch stay fast", () => {
    let start = performance.now();
    for (let index = 0; index < 10_000; index += 1)
      checkCreationDate("2027-02-10", "2027-01-11T10:00:00Z");
    const single = (performance.now() - start) / 10_000;
    const rows = Array.from({ length: 500 }, () => ({
      ...INTAKE_GOLDEN_VALID_ENTITY,
      entityCreationDate: "2027-01-20",
    }));
    start = performance.now();
    evaluateBatch(rows, INTAKE_GOLDEN_LISTS, { ...at("2027-01-11T10:00:00Z"), channel: "BULK" });
    const batch = performance.now() - start;
    expect(single).toBeLessThan(0.1);
    expect(batch).toBeLessThan(3000);
  });
});

describe("C000355 workbook versions stay separate (ContentDate, never the clock)", () => {
  const cd = "2027-01-11T10:00:00.000Z";
  const record = (
    entityCategory: string,
    entityCreationDate?: string,
    contentDate: string | null = cd, // null = no ContentDate
  ) => ({
    entityCategory,
    ...(entityCreationDate ? { entityCreationDate } : {}),
    ...(contentDate ? { contentDate } : {}),
  });
  const status = (version: string, input: object) =>
    runCheck("C000355", version, input).check.status;

  it.each([
    ["GENERAL, valid date", record("GENERAL", "2027-01-20"), "PASS", "PASS"],
    [
      "GENERAL, exactly ContentDate + 30 days",
      record("GENERAL", "2027-02-10T10:00:00.000Z"),
      "PASS",
      "PASS",
    ],
    ["GENERAL, beyond 30 days", record("GENERAL", "2027-02-10T10:00:00.001Z"), "FAIL", "FAIL"],
    ["FUND, valid date", record("FUND", "2027-01-20"), "NOT_APPLICABLE", "PASS"],
    ["FUND, beyond 30 days", record("FUND", "2027-03-01"), "NOT_APPLICABLE", "FAIL"],
    ["missing creation date", record("GENERAL"), "NOT_APPLICABLE", "NOT_APPLICABLE"],
    [
      "missing ContentDate",
      record("GENERAL", "2027-01-20", null),
      "NOT_EVALUATED",
      "NOT_EVALUATED",
    ],
    [
      "invalid ContentDate",
      record("GENERAL", "2027-01-20", "2027-02-30T00:00:00Z"),
      "NOT_EVALUATED",
      "NOT_EVALUATED",
    ],
  ])("%s: 3.0.1 %s, 3.1.0 %s", (_label, input, v301, v310) => {
    expect(status("3.0.1", input)).toBe(v301);
    expect(status("3.1.0", input)).toBe(v310);
  });

  it.each([
    "ISSUED",
    "LAPSED",
    "RETIRED",
    "ANNULLED",
    "PENDING_TRANSFER",
    "PENDING_ARCHIVAL",
    "DUPLICATE",
  ])("no registration status exclusion (%s)", (registrationStatus) => {
    const input = { ...record("GENERAL", "2027-03-01"), registrationStatus };
    expect(status("3.0.1", input)).toBe("FAIL");
    expect(status("3.1.0", input)).toBe("FAIL");
  });
});
