import { describe, expect, it } from "vitest";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  INTAKE_GOLDEN_CASES,
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  INTAKE_MESSAGE_KEYS,
  INTAKE_RULES,
  MAX_INTAKE_BATCH_SIZE,
  compareGoldenFindings,
  entitySubmissionRuleRegistry,
  evaluateBatch,
  evaluateEntity,
  evaluateField,
  getFieldRequirement,
  getIntakeFieldRequirement,
  goldenContextFor,
  goldenListsFor,
  interpolateMessage,
  intakeFieldPattern,
  intakeMessagesAsNestedJson,
  messageParameterNames,
  normalisePayload,
  normalisePostalCode,
  normaliseText,
  renderIntakeMessageEn,
  validate,
  validateBatch,
  validateCheck,
  validateField,
  type CanonicalEntityPayload,
  type IntakeContext,
  type IntakeListSnapshot,
} from "../../src/index";

const lists = INTAKE_GOLDEN_LISTS;
const context = INTAKE_GOLDEN_CONTEXT;
const valid = INTAKE_GOLDEN_VALID_ENTITY;

function withoutList(name: string): IntakeListSnapshot {
  const copy = Object.fromEntries(Object.entries(lists.lists).filter(([key]) => key !== name));
  return { revision: lists.revision, lists: copy as IntakeListSnapshot["lists"] };
}

describe("intake golden cases", () => {
  it.each(INTAKE_GOLDEN_CASES.map((item) => [item.id, item] as const))("%s", (_id, goldenCase) => {
    const result = evaluateEntity(
      goldenCase.given,
      goldenListsFor(goldenCase),
      goldenContextFor(goldenCase),
    );
    expect(compareGoldenFindings(goldenCase, result.findings)).toEqual([]);
    expect(result.complete).toBe(goldenCase.expectComplete ?? true);
  });
});

describe("evaluateEntity", () => {
  it("runs every rule, and still refuses bad values, when a reference list is very large", () => {
    const rows = Array.from({ length: 60_000 }, (_, index) => ({ name: `City ${index}` }));
    const large: IntakeListSnapshot = {
      revision: lists.revision,
      lists: { ...lists.lists, CITY_NAMES: { version: "9.9.9", rows } },
    };
    const ids = ["LEGAL_NAME_PLAUSIBLE", "ENTITY_ID_NOT_ALLOWED", "ENTITY_CATEGORY_REQUIRED"];
    const good = evaluateEntity(valid, large, context);
    expect(good.unavailable.filter((item) => ids.includes(item.rule))).toEqual([]);
    const bad = evaluateEntity({ ...valid, legalName: "N/A", entityCategory: "" }, large, context);
    expect(bad.hard.map((item) => item.rule)).toEqual(
      expect.arrayContaining(["LEGAL_NAME_PLAUSIBLE", "ENTITY_CATEGORY_REQUIRED"]),
    );
  });

  it("returns structured findings with message keys, never text", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" } },
      lists,
      context,
    );
    const [finding] = result.hard;
    expect(finding).toMatchObject({
      rule: "POSTAL_FORMAT",
      req: "A-01",
      severity: "HARD",
      path: "legalAddress.postalCode",
      messageKey: "intake.postal.formatExample",
      params: { country: "NL", example: "3054 VG" },
      suggestion: "3054 VG",
      // F1: each finding names only the check of its own address (C000402 for the legal address).
      checks: ["C000402"],
      value: "3054VG",
    });
    expect(finding?.listVersions).toEqual({
      POSTAL_CODES: "test-1",
      POSTAL_CODE_EXAMPLES: "test-1",
    });
    expect(result.referenceRevision).toBe(7);
    expect(JSON.stringify(result)).not.toMatch(/Enter a postal code/);
  });

  it("marks a rule NOT_EVALUATED, never PASS, when its list is missing", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" } },
      withoutList("POSTAL_CODES"),
      context,
    );
    expect(result.complete).toBe(false);
    expect(result.statuses.find((item) => item.rule === "POSTAL_FORMAT")?.status).toBe(
      "NOT_EVALUATED",
    );
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({ rule: "POSTAL_FORMAT", reason: "MISSING_REFERENCE_LIST" }),
    );
    expect(result.findings).toEqual([]);
  });

  it("does not need a list when no value uses it", () => {
    const result = evaluateEntity(
      {
        ...valid,
        legalAddress: { language: "nl", country: "NL", postalCode: "" },
        headquartersAddress: { country: "NL" },
      },
      withoutList("POSTAL_CODES"),
      context,
    );
    expect(result.statuses.find((item) => item.rule === "POSTAL_FORMAT")?.status).toBe(
      "NOT_APPLICABLE",
    );
  });

  it("treats an unusable list pattern as NOT_EVALUATED", () => {
    const broken: IntakeListSnapshot = {
      revision: 1,
      lists: {
        ...lists.lists,
        POSTAL_CODES: { version: "x", rows: [{ country_code: "NL", regex: "(a+)+$" }] },
      },
    };
    const result = evaluateEntity(valid, broken, context);
    expect(result.statuses.find((item) => item.rule === "POSTAL_FORMAT")?.status).toBe(
      "NOT_EVALUATED",
    );
    expect(result.complete).toBe(false);
  });

  it("follows a changed list without a code change (P-03 AC3)", () => {
    const relaxed: IntakeListSnapshot = {
      revision: 8,
      lists: {
        ...lists.lists,
        POSTAL_CODES: {
          version: "test-2",
          rows: [{ country_code: "NL", regex: "^[1-9]\\d{3} ?[A-Z]{2}$" }],
        },
      },
    };
    const payload = {
      ...valid,
      legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" },
    };
    expect(evaluateEntity(payload, lists, context).hard).toHaveLength(1);
    expect(evaluateEntity(payload, relaxed, context).hard).toHaveLength(0);
  });

  it("is deterministic for the same input and clock", () => {
    const payload = {
      ...valid,
      registrationEntityId: "ABC",
      legalAddress: { language: "fr", country: "FR", postalCode: "75 008" },
    };
    expect(evaluateEntity(payload, lists, context)).toEqual(
      evaluateEntity(payload, lists, context),
    );
    expect(evaluateEntity(payload, lists, context).evaluatedAt).toBe("2026-12-01T10:00:00.000Z");
  });

  it("gives a stable identity that changes when the value changes", () => {
    const one = evaluateEntity({ ...valid, registrationEntityId: "ABC" }, lists, context).hard[0];
    const two = evaluateEntity({ ...valid, registrationEntityId: "ABC" }, lists, context).hard[0];
    const three = evaluateEntity({ ...valid, registrationEntityId: "ABD" }, lists, context).hard[0];
    expect(one?.identity).toBe(two?.identity);
    expect(one?.identity).not.toBe(three?.identity);
    expect(one?.identity).toBe(JSON.stringify(["ENTITY_ID_FORMAT", "registrationEntityId", "ABC"]));
  });

  it("sets needsStaffAck on warnings only", () => {
    const warnLists: IntakeListSnapshot = {
      revision: 9,
      lists: {
        ...lists.lists,
        INTAKE_SEVERITY: { version: "1", rows: [{ rule: "POSTAL_FORMAT", severity: "WARN" }] },
      },
    };
    const result = evaluateEntity(
      { ...valid, legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" } },
      warnLists,
      context,
    );
    expect(result.warnings[0]?.needsStaffAck).toBe(true);
    expect(result.hard).toEqual([]);
  });

  it("reports severity rows that cannot be applied", () => {
    const rows: IntakeListSnapshot = {
      revision: 9,
      lists: {
        ...lists.lists,
        INTAKE_SEVERITY: {
          version: "1",
          rows: [
            { rule: "DATE_YEAR", severity: "WARN" },
            { rule: "NO_SUCH_RULE", severity: "HARD" },
            { rule: "POSTAL_FORMAT", severity: "OFF" },
          ],
        },
      },
    };
    const result = evaluateEntity({ ...valid, entityCreationDate: "0201-01-01" }, rows, context);
    expect(result.hard.map((item) => item.rule)).toEqual(["DATE_YEAR"]);
    expect(result.severityIssues.map((item) => item.reason).sort()).toEqual([
      "CANNOT_DOWNGRADE",
      "INVALID_SEVERITY",
      "UNKNOWN_RULE",
    ]);
  });

  it("refuses an invalid context or payload without running rules", () => {
    const bad = evaluateEntity(valid, lists, { ...context, channel: "EMAIL" as never });
    expect(bad.complete).toBe(false);
    expect(bad.unavailable[0]?.reason).toBe("INVALID_CONTEXT");
    const noClock = evaluateEntity(valid, lists, { ...context, now: "not a date" });
    expect(noClock.unavailable[0]?.reason).toBe("INVALID_CONTEXT");
    const notObject = evaluateEntity("x" as unknown as CanonicalEntityPayload, lists, context);
    expect(notObject.unavailable[0]?.reason).toBe("INVALID_PAYLOAD");
    const deep: Record<string, unknown> = {};
    let node = deep;
    for (let index = 0; index < 20; index += 1) node = (node["a"] = {}) as Record<string, unknown>;
    expect(
      evaluateEntity(deep as CanonicalEntityPayload, lists, context).unavailable[0]?.reason,
    ).toBe("INVALID_PAYLOAD");
    const huge = { ...valid, legalName: "x".repeat(20_000) };
    expect(evaluateEntity(huge, lists, context).unavailable[0]?.reason).toBe("INVALID_PAYLOAD");
  });

  it("ignores prototype keys in the payload", () => {
    const payload = JSON.parse(
      '{"legalName":"Example","__proto__":{"legalName":"N/A"}}',
    ) as CanonicalEntityPayload;
    const result = evaluateEntity(payload, lists, {
      ...context,
      stage: "FAST_TRACK_START",
      channel: "FAST_TRACK",
    });
    expect(({} as Record<string, unknown>)["legalName"]).toBeUndefined();
    expect(result.findings.filter((item) => item.rule === "LEGAL_NAME_PLAUSIBLE")).toEqual([]);
  });

  it("does not report a format problem for a placeholder or a number that must not exist", () => {
    const placeholder = evaluateEntity({ ...valid, registrationEntityId: "N/A" }, lists, context);
    expect(placeholder.hard.map((item) => item.rule)).toEqual(["ENTITY_ID_PLACEHOLDER"]);
  });

  it("checks validation authorities with their own paths", () => {
    const result = evaluateEntity(
      {
        ...valid,
        validationAuthority: { registrationAuthorityId: "RA000003", registrationEntityId: "12" },
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000001", registrationEntityId: "5" },
        ],
      },
      lists,
      { ...context, channel: "VLA", stage: "VLA", actorType: "STAFF" },
    );
    expect(result.hard.map((item) => [item.rule, item.path])).toEqual([
      ["ENTITY_ID_NOT_ISSUED", "otherValidationAuthority.0.registrationEntityId"],
      ["ENTITY_ID_FORMAT", "validationAuthority.registrationEntityId"],
    ]);
  });

  it("does not apply register number rules to another validation authority (RA777777)", () => {
    const result = evaluateEntity(
      {
        ...valid,
        // E3: the name of the authority is required (C000339), so the fixture names it.
        validationAuthority: {
          registrationAuthorityId: "RA777777",
          registrationEntityId: "",
          otherRegistrationAuthorityId: "Example Supervisory Register",
        },
      },
      lists,
      { ...context, channel: "VLA", stage: "VLA", actorType: "STAFF" },
    );
    expect(result.hard).toEqual([]);
  });

  it("checks event and relationship dates for D-08", () => {
    const result = evaluateEntity(
      {
        ...valid,
        events: [{ effectiveDate: "2020-01-01", recordedDate: "0020-01-01" }],
        relationships: [{ kind: "DIRECT", periods: [{ startDate: "0999-01-01" }] }],
      },
      lists,
      context,
    );
    expect(result.hard.map((item) => item.path).sort()).toEqual([
      "events.0.recordedDate",
      "relationships.0.periods.0.startDate",
    ]);
  });

  it("catches a rule that throws and reports ERROR", () => {
    const evil = {
      ...valid,
      get legalAddress(): never {
        throw new Error("boom");
      },
    } as unknown as CanonicalEntityPayload;
    const result = evaluateEntity(evil, lists, context);
    expect(result.complete).toBe(false);
  });

  it("does not change behaviour of the drafts: category and ELF name are not required", () => {
    const result = evaluateEntity({ legalName: "Draft Co" }, lists, { ...context, stage: "DRAFT" });
    expect(result.hard).toEqual([]);
  });
});

describe("evaluateField", () => {
  it("runs the rules of a field and of the fields it depends on", () => {
    const payload = {
      ...valid,
      legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" },
    };
    expect(
      evaluateField("legalAddress.postalCode", payload, lists, context).hard.map(
        (item) => item.rule,
      ),
    ).toEqual(["POSTAL_FORMAT"]);
    expect(
      evaluateField("legalAddress.country", payload, lists, context).hard.map((item) => item.rule),
    ).toEqual(["POSTAL_FORMAT"]);
    expect(evaluateField("legalName", payload, lists, context).hard).toEqual([]);
  });

  it("gives the same finding as the full evaluation", () => {
    const payload = {
      ...valid,
      otherAddress: [{ language: "nl", country: "NL", postalCode: "3054VG" }],
    };
    const field = evaluateField("otherAddress[0].postalCode", payload, lists, context).hard;
    const full = evaluateEntity(payload, lists, context).hard;
    expect(field).toEqual(full);
  });

  it("maps array indices to the rule field pattern", () => {
    expect(intakeFieldPattern("otherAddress.3.postalCode")).toBe("otherAddress[].postalCode");
    expect(intakeFieldPattern("relationships[1].periods[0].startDate")).toBe(
      "relationships[].periods[].startDate",
    );
  });

  it("is fast enough for a form (Q-01)", () => {
    const payload = {
      ...valid,
      legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" },
    };
    const start = performance.now();
    for (let index = 0; index < 200; index += 1)
      evaluateField("legalAddress.postalCode", payload, lists, context);
    const average = (performance.now() - start) / 200;
    expect(average).toBeLessThan(20);
  });
});

describe("evaluateBatch", () => {
  it("keeps input order and given row numbers, and isolates a bad row", () => {
    const items = [
      valid,
      "bad" as unknown as CanonicalEntityPayload,
      { ...valid, legalAddress: { language: "nl", country: "NL", postalCode: "3054VG" } },
    ];
    const batch = evaluateBatch(
      items,
      lists,
      { ...context, channel: "BULK" },
      { rows: [7, 19, 33] },
    );
    expect(batch.results.map((item) => item.row)).toEqual([7, 19, 33]);
    expect(batch.results[0]?.result.findings).toEqual([]);
    expect(batch.results[1]?.result.complete).toBe(false);
    expect(batch.results[2]?.result.hard[0]?.rule).toBe("POSTAL_FORMAT");
    expect(batch.referenceRevision).toBe(7);
  });

  it("accepts 500 items and refuses 501", () => {
    expect(
      evaluateBatch(Array(MAX_INTAKE_BATCH_SIZE).fill(valid), lists, context).results,
    ).toHaveLength(500);
    expect(() => evaluateBatch(Array(501).fill(valid), lists, context)).toThrow(RangeError);
  });
});

describe("normalisation", () => {
  it("only trims, replaces space-like characters and fixes postal codes", () => {
    expect(normaliseText("\u00a0 Café  Ltd.\u202f")).toBe("Café  Ltd.");
    expect(normalisePostalCode(" 3054   vg ")).toBe("3054 VG");
    expect(normalisePostalCode("01310-100")).toBe("01310-100");
  });

  it("is idempotent and keeps leading zeros, accents and dates", () => {
    const payload: CanonicalEntityPayload = {
      legalName: "  Ölwerk  GmbH ",
      registrationEntityId: " 00123 ",
      entityCreationDate: " 0201-01-01",
      legalAddress: {
        language: "nl",
        country: "NL",
        postalCode: "3054   vg",
        line1: "\u00a0Main 1",
      },
      otherAddress: [{ postalCode: " ab1 " }],
    };
    const once = normalisePayload(payload);
    const twice = normalisePayload(once.payload);
    expect(twice.payload).toEqual(once.payload);
    expect(twice.changes).toEqual([]);
    expect(once.payload.legalName).toBe("Ölwerk  GmbH");
    expect(once.payload.registrationEntityId).toBe("00123");
    expect(once.payload.entityCreationDate).toBe(" 0201-01-01");
    expect(once.payload.legalAddress?.postalCode).toBe("3054 VG");
    expect(once.changes.map((item) => item.path)).toContain("otherAddress.0.postalCode");
    expect(payload.legalName).toBe("  Ölwerk  GmbH ");
  });

  it("does not add fields", () => {
    const { payload } = normalisePayload({ legalName: "A" });
    expect(Object.keys(payload)).toEqual(["legalName"]);
  });
});

describe("field requirements", () => {
  it("comes from the same lists as the rules", () => {
    expect(getIntakeFieldRequirement("registrationEntityId", valid, lists, context)).toMatchObject({
      required: true,
      hidden: false,
    });
    expect(
      getIntakeFieldRequirement(
        "registrationEntityId",
        { ...valid, registrationAuthorityId: "RA000001" },
        lists,
        context,
      ),
    ).toMatchObject({ hidden: true });
    expect(
      getIntakeFieldRequirement(
        "registrationEntityId",
        { ...valid, registrationAuthorityId: "RA000002" },
        lists,
        context,
      ),
    ).toMatchObject({ required: false });
    expect(
      getIntakeFieldRequirement(
        "registrationEntityId",
        valid,
        withoutList("RA_NO_ENTITY_ID"),
        context,
      ).status,
    ).toBe("NOT_EVALUATED");
    expect(
      getIntakeFieldRequirement(
        "otherEntityLegalFormName",
        { ...valid, entityLegalFormCode: "8888" },
        lists,
        context,
      ).required,
    ).toBe(true);
  });
});

describe("messages (P-05)", () => {
  it("has English text for every message key a rule can return", () => {
    for (const rule of INTAKE_RULES)
      for (const key of rule.messageKeys) expect(INTAKE_MESSAGES_EN).toHaveProperty([key]);
  });

  it("uses one namespace and no technical details in client text", () => {
    for (const key of INTAKE_MESSAGE_KEYS) {
      expect(key).toMatch(/^intake\.[a-zA-Z]+\.[a-zA-Z]+$/);
      const text = INTAKE_MESSAGES_EN[key];
      expect(text).not.toMatch(/C\d{6}|\^|\\d|\$\{/);
      // DQC F2 adds region, regionType, expectedTypes (A-04) and value (A-03 repeated element):
      // all plain display text, never patterns or check IDs.
      for (const name of messageParameterNames(text))
        expect([
          "country",
          "example",
          "suggestion",
          "authority",
          "region",
          "regionType",
          "expectedTypes",
          "value",
          // F3 (E-06): the row number of the first use of a duplicated authority.
          "row",
          // F4 (L-01, L-03): ELF codes and legal form names from the active lists.
          "code",
          "codes",
          "names",
          // F6 (T-05, T-06): a language code, its name from LANGUAGE_CHARACTERS, and the
          // disallowed characters of the legal form (shown as "é (U+00E9)").
          "language",
          "languageName",
          "characters",
          // F7 (D-09): the entered creation date, the UTC reference date and the latest allowed
          // date (all dates, no time of the server), and the limit in days.
          "enteredDate",
          "referenceDate",
          "maximumDate",
          "maximumFutureDays",
        ]).toContain(name);
    }
  });

  it("interpolates only own string or number parameters", () => {
    expect(interpolateMessage("A {{x}} B {{y}}", { x: "1" })).toBe("A 1 B ");
    expect(interpolateMessage("{{toString}}", {})).toBe("");
    expect(
      renderIntakeMessageEn({
        messageKey: "intake.postal.formatExample",
        params: { country: "NL", example: "3054 VG" },
      }),
    ).toBe("Enter a postal code in the format used in NL, for example 3054 VG.");
    expect(renderIntakeMessageEn({ messageKey: "intake.unknown.key" })).toBe(
      "Please check this value.",
    );
  });

  it("builds the nested locale object", () => {
    const nested = intakeMessagesAsNestedJson() as { intake: { postal: Record<string, string> } };
    expect(nested.intake.postal["format"]).toBe(INTAKE_MESSAGES_EN["intake.postal.format"]);
  });
});

describe("existing public API stays the same", () => {
  it("keeps validate, validateField, validateCheck, validateBatch and getFieldRequirement", () => {
    const ctx = {
      workflow: "REGISTRATION" as const,
      stage: "CLIENT_SUBMISSION" as const,
      now: new Date("2026-12-01T00:00:00Z"),
    };
    const record = { legalName: "N/A", entityCategory: "GENERAL" };
    expect(validate(record, ctx, entitySubmissionRuleRegistry).errors[0]?.checkId).toBe("C000020");
    expect(validateField("legalName", record, ctx, entitySubmissionRuleRegistry).valid).toBe(false);
    expect(validateCheck("C000020", record, ctx, entitySubmissionRuleRegistry).valid).toBe(false);
    expect(validateBatch([record], ctx, entitySubmissionRuleRegistry).invalidRecords).toBe(1);
    expect(
      getFieldRequirement("legalName", record, ctx, entitySubmissionRuleRegistry).required,
    ).toBe(false);
  });

  it("intake rules reuse the existing check engine for C000020", () => {
    const fromEngine = validateCheck(
      "C000020",
      { legalName: "---" },
      { workflow: "REGISTRATION", stage: "CLIENT_SUBMISSION", now: new Date(0) },
      entitySubmissionRuleRegistry,
    );
    const fromIntake = evaluateEntity({ legalName: "---" }, lists, {
      ...context,
      stage: "FAST_TRACK_START",
      channel: "FAST_TRACK",
    } as IntakeContext);
    expect(fromEngine.valid).toBe(false);
    expect(fromIntake.hard.map((item) => item.rule)).toEqual(["LEGAL_NAME_PLAUSIBLE"]);
  });
});

describe("package purity", () => {
  it("intake sources import nothing from outside the package", () => {
    for (const file of [
      "types",
      "normalise",
      "messages",
      "rules",
      "engine",
      "canonical",
      "golden",
      "index",
    ]) {
      const source = readFileSync(resolve(__dirname, `../../src/intake/${file}.ts`), "utf8");
      const imports = [...source.matchAll(/^(?:import|export)[^;]*?from "([^"]+)"/gms)].map(
        (match) => match[1] ?? "",
      );
      for (const name of imports) expect(name.startsWith(".")).toBe(true);
      expect(source).not.toMatch(/process\.env|fetch\(|require\(|eval\(|new Function/);
    }
  });
});
