// DQC v3.6 F3: E-06 (current, unique other validation authorities; no RA999999), E-07 (registers
// only for the supporting role) and E-08 (registration numbers that cannot get an LEI).
// Synthetic data only. The OVA-only codes of the workbook are public GLEIF register codes.
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  evaluateBatch,
  evaluateEntity,
  filterAuthorityOptions,
  gleifCheckApplicability,
  listIntakeRules,
  validateCodeListRows,
  type CanonicalAuthority,
  type CanonicalEntityPayload,
  type IntakeContext,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const lists = INTAKE_GOLDEN_LISTS;
const client = INTAKE_GOLDEN_CONTEXT;
const vla: IntakeContext = { ...client, channel: "VLA", stage: "VLA", actorType: "STAFF" };

type Rows = Record<string, string>[];
function withLists(changes: Record<string, { version: string; rows: Rows } | undefined>) {
  const next = Object.fromEntries(
    Object.entries({ ...lists.lists, ...changes }).filter(([, value]) => value !== undefined),
  );
  return { revision: lists.revision, lists: next } as IntakeListSnapshot;
}
const ovaOnly = (codes: string[]) =>
  withLists({
    OTHER_VALIDATION_AUTHORITY_ONLY: {
      version: "test-2",
      rows: codes.map((ra_code) => ({ ra_code })),
    },
  });

const run = (
  payload: CanonicalEntityPayload,
  context: IntakeContext = client,
  snapshot: IntakeListSnapshot = lists,
) => evaluateEntity(payload, snapshot, context);
const rulesOf = (items: readonly { rule: string }[]) => items.map((item) => item.rule);
const F3_RULES = new Set([
  "OTHER_VA_CODE_CURRENT",
  "OTHER_VA_DUPLICATE",
  "OTHER_VA_IS_RA999999",
  "RA_ONLY_AS_OTHER_VA",
  "ENTITY_ID_INELIGIBLE",
]);
const f3Of = (items: readonly { rule: string }[]) =>
  rulesOf(items).filter((rule) => F3_RULES.has(rule));
const florida = (registrationEntityId: string, registrationAuthorityId = "RA000603") => ({
  ...valid,
  registrationAuthorityId,
  registrationEntityId,
});
const others = (...codes: string[]): CanonicalAuthority[] =>
  codes.map((code, index) => ({
    registrationAuthorityId: code,
    registrationEntityId: `${index + 1}`,
  }));

// --------------------------------------------------------------------------------------- E-08

describe("E-08 ENTITY_ID_INELIGIBLE (C000535)", () => {
  it.each(["G12345678901", "T12345", "W12345", "G12345", "T12345678901", "W12345678901"])(
    "RA000603 %s is refused with the Florida message and nothing else on the number",
    (id) => {
      const result = run(florida(id));
      const finding = result.hard.find((item) => item.path === "registrationEntityId");
      expect(finding?.rule).toBe("ENTITY_ID_INELIGIBLE");
      expect(finding?.messageKey).toBe("intake.entityId.ineligibleFlorida");
      expect(finding?.checks).toEqual(["C000535"]);
      expect(finding?.suggestion).toBeUndefined();
      // E-08 before E-01: no format or check-digit finding for the same number.
      expect(
        result.findings
          .filter((item) => item.path === "registrationEntityId")
          .map((item) => item.rule),
      ).toEqual(["ENTITY_ID_INELIGIBLE"]);
    },
  );

  it.each([
    ["P12000012345", "eligible prefix"],
    ["G1234", "four digits"],
    ["G123456", "six digits"],
    ["G1234567890", "ten digits"],
    ["G123456789012", "twelve digits"],
    ["X12345", "other prefix"],
    ["12345", "no prefix"],
    ["G12345A", "extra suffix"],
    ["AG12345", "extra leading character"],
    ["G12345\n", "trailing new line"],
    ["G١٢٣٤٥", "Arabic-Indic digits"],
    ["g12345", "lower-case prefix (the value is not changed to match)"],
    [`G${"1".repeat(5000)}`, "very long value"],
  ])("RA000603 %s (%s) is not ineligible", (id) => {
    expect(rulesOf(run(florida(id)).hard)).not.toContain("ENTITY_ID_INELIGIBLE");
  });

  it("another register, an empty number, or no register: no E-08 finding", () => {
    expect(rulesOf(run(florida("G12345678901", "RA000003")).findings)).not.toContain(
      "ENTITY_ID_INELIGIBLE",
    );
    expect(
      run(florida("")).statuses.find((item) => item.rule === "ENTITY_ID_INELIGIBLE")?.status,
    ).not.toBe("FAIL");
    const none = run({ ...valid, registrationAuthorityId: "", registrationEntityId: "G12345" });
    expect(rulesOf(none.findings)).not.toContain("ENTITY_ID_INELIGIBLE");
  });

  it("applies to the primary registration authority only, not to validation authorities", () => {
    const result = run(
      {
        ...valid,
        validationAuthority: {
          registrationAuthorityId: "RA000603",
          registrationEntityId: "G12345",
        },
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000603", registrationEntityId: "T12345" },
        ],
      },
      vla,
    );
    expect(rulesOf(result.findings)).not.toContain("ENTITY_ID_INELIGIBLE");
  });

  it("a malformed number that is not ineligible still gets the E-01 format check", () => {
    const result = run({ ...valid, registrationEntityId: "12-AB" });
    expect(rulesOf(result.hard)).toContain("ENTITY_ID_FORMAT");
    expect(rulesOf(result.hard)).not.toContain("ENTITY_ID_INELIGIBLE");
  });

  it("a register without a specific message gets the generic one; a new row needs no code change", () => {
    const snapshot = withLists({
      INELIGIBLE_RA_FORMATS: {
        version: "test-2",
        rows: [{ registration_authority: "RA000004", regex: "^TM\\d{4}$" }],
      },
    });
    const finding = run(
      { ...valid, registrationAuthorityId: "RA000004", registrationEntityId: "TM1234" },
      client,
      snapshot,
    ).hard.find((item) => item.rule === "ENTITY_ID_INELIGIBLE");
    expect(finding?.messageKey).toBe("intake.entityId.ineligible");
  });

  it("a missing list is NOT_EVALUATED (never a pass); an unusable pattern too", () => {
    const missing = run(florida("G12345"), client, withLists({ INELIGIBLE_RA_FORMATS: undefined }));
    expect(missing.complete).toBe(false);
    expect(missing.unavailable.map((item) => item.rule)).toContain("ENTITY_ID_INELIGIBLE");
    const broken = run(
      florida("G12345"),
      client,
      withLists({
        INELIGIBLE_RA_FORMATS: {
          version: "bad",
          rows: [{ registration_authority: "RA000603", regex: "(a+)+$" }],
        },
      }),
    );
    expect(broken.unavailable.map((item) => item.rule)).toContain("ENTITY_ID_INELIGIBLE");
  });

  it("staging accepts the workbook sheet and refuses unsafe patterns and extra columns", () => {
    expect(
      validateCodeListRows("INELIGIBLE_RA_FORMATS", [
        { registration_authority: "RA000603", regex: "^[GTW](?:\\d{5}|\\d{11})$" },
      ]).issues,
    ).toEqual([]);
    expect(
      validateCodeListRows("INELIGIBLE_RA_FORMATS", [
        { registration_authority: "RA000603", regex: "(a+)+$" },
      ]).issues.length,
    ).toBeGreaterThan(0);
    expect(
      validateCodeListRows("INELIGIBLE_RA_FORMATS", [
        {
          registration_authority: "RA000603",
          regex: "^G\\d{5}$",
          messageKey: "<b>Free text</b>",
        },
      ]).issues.length,
    ).toBeGreaterThan(0);
  });
});

// --------------------------------------------------------------------------------------- E-07

describe("E-07 RA_ONLY_AS_OTHER_VA (C000528)", () => {
  it("an explicitly empty active list restricts nothing", () => {
    const result = run(
      {
        ...valid,
        validationAuthority: { registrationAuthorityId: "RA000003", registrationEntityId: "1" },
      },
      vla,
    );
    expect(rulesOf(result.findings)).not.toContain("RA_ONLY_AS_OTHER_VA");
    expect(result.statuses.find((item) => item.rule === "RA_ONLY_AS_OTHER_VA")?.status).toBe(
      "PASS",
    );
  });

  it("a missing list is NOT_EVALUATED, not a pass", () => {
    const result = run(valid, client, withLists({ OTHER_VALIDATION_AUTHORITY_ONLY: undefined }));
    expect(result.complete).toBe(false);
    expect(result.unavailable.map((item) => item.rule)).toContain("RA_ONLY_AS_OTHER_VA");
  });

  it("a listed code is refused as registration authority and as main validation authority", () => {
    const snapshot = ovaOnly(["RA000001"]);
    const asRa = run(
      { ...valid, registrationAuthorityId: "RA000001", registrationEntityId: "" },
      client,
      snapshot,
    );
    const finding = asRa.hard.find((item) => item.rule === "RA_ONLY_AS_OTHER_VA");
    expect(finding?.path).toBe("registrationAuthorityId");
    expect(finding?.checks).toEqual(["C000528"]);
    expect(finding?.messageKey).toBe("intake.entityId.otherAuthorityOnly");
    const asVa = run(
      { ...valid, validationAuthority: { registrationAuthorityId: "RA000001" } },
      vla,
      snapshot,
    );
    expect(asVa.hard.find((item) => item.rule === "RA_ONLY_AS_OTHER_VA")?.path).toBe(
      "validationAuthority.registrationAuthorityId",
    );
  });

  it("the same code is allowed as another validation authority (other rules still run)", () => {
    const result = run(
      { ...valid, otherValidationAuthority: others("RA000001", "RA000001") },
      vla,
      ovaOnly(["RA000001"]),
    );
    expect(rulesOf(result.findings)).not.toContain("RA_ONLY_AS_OTHER_VA");
    expect(rulesOf(result.hard)).toContain("OTHER_VA_DUPLICATE");
  });

  it("the five workbook codes restrict the main roles once that version is the active one", () => {
    const workbook = ["RA000372", "RA000714", "RA000762", "RA001085", "RA001193"];
    expect(
      validateCodeListRows(
        "OTHER_VALIDATION_AUTHORITY_ONLY",
        workbook.map((ra_code) => ({ ra_code })),
      ).issues,
    ).toEqual([]);
    const active = ovaOnly(workbook);
    for (const code of workbook) {
      const result = run(
        { ...valid, registrationAuthorityId: code, registrationEntityId: "" },
        client,
        active,
      );
      expect(rulesOf(result.hard), code).toContain("RA_ONLY_AS_OTHER_VA");
    }
    // Rolling back to the empty version removes the restriction.
    const back = run({ ...valid, registrationAuthorityId: "RA000372", registrationEntityId: "" });
    expect(rulesOf(back.findings)).not.toContain("RA_ONLY_AS_OTHER_VA");
  });

  it("E-07 and E-03 are separate: the OVA-only list does not change identifier rules", () => {
    const result = run(
      { ...valid, registrationAuthorityId: "RA000001", registrationEntityId: "99" },
      client,
      ovaOnly(["RA000001"]),
    );
    // RA000001 never issues numbers (RA_NO_ENTITY_ID): both findings, each from its own rule.
    expect(rulesOf(result.hard).sort()).toEqual(["ENTITY_ID_NOT_ISSUED", "RA_ONLY_AS_OTHER_VA"]);
  });
});

// --------------------------------------------------------------------------------------- E-06

describe("E-06 other validation authorities", () => {
  it("current codes pass; an empty collection is fine", () => {
    expect(rulesOf(run({ ...valid, otherValidationAuthority: [] }, vla).findings)).toEqual([]);
    expect(
      f3Of(
        run({ ...valid, otherValidationAuthority: others("RA000003", "RA000004") }, vla).findings,
      ),
    ).toEqual([]);
  });

  it("a code not on RA_LIST is HARD (C000521) with no suggestion", () => {
    const result = run({ ...valid, otherValidationAuthority: others("RA000003", "RA000010") }, vla);
    const finding = result.hard.find((item) => item.rule === "OTHER_VA_CODE_CURRENT");
    expect(finding?.path).toBe("otherValidationAuthority.1.registrationAuthorityId");
    expect(finding?.checks).toEqual(["C000521"]);
    expect(finding?.messageKey).toBe("intake.entityId.otherAuthorityInvalid");
    expect(finding?.suggestion).toBeUndefined();
  });

  it("Decision 10: a code kept from the published record is a VLA warning, not HARD", () => {
    const result = run(
      { ...valid, otherValidationAuthority: others("RA000010") },
      { ...vla, evidence: { issuedOtherValidationAuthorities: ["RA000010"] } },
    );
    expect(rulesOf(result.hard)).not.toContain("OTHER_VA_CODE_CURRENT");
    const warning = result.warnings.find((item) => item.rule === "OTHER_VA_CODE_CURRENT");
    expect(warning?.messageKey).toBe("intake.entityId.otherAuthorityRetired");
    expect(warning?.needsStaffAck).toBe(true);
    expect(warning?.params).toMatchObject({ authority: "RA000010" });
    // A code newly added in the same case is still HARD.
    const mixed = run(
      { ...valid, otherValidationAuthority: others("RA000010", "RA000011") },
      { ...vla, evidence: { issuedOtherValidationAuthorities: ["RA000010"] } },
    );
    expect(mixed.hard.map((item) => item.path)).toEqual([
      "otherValidationAuthority.1.registrationAuthorityId",
    ]);
  });

  it("without RA_LIST the check is NOT_EVALUATED (the browser leaves it to the server)", () => {
    const result = run(
      { ...valid, otherValidationAuthority: others("RA000003") },
      vla,
      withLists({ RA_LIST: undefined }),
    );
    expect(result.unavailable.map((item) => item.rule)).toContain("OTHER_VA_CODE_CURRENT");
  });

  it("duplicates: same code with the same or a different number, every later row, every group", () => {
    const result = run(
      {
        ...valid,
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000003", registrationEntityId: "1" },
          { registrationAuthorityId: "RA000004", registrationEntityId: "2" },
          { registrationAuthorityId: "RA000003", registrationEntityId: "1" },
          { registrationAuthorityId: "RA000004", registrationEntityId: "9" },
          { registrationAuthorityId: "RA000003", registrationEntityId: "7" },
        ],
      },
      vla,
    );
    const duplicates = result.hard.filter((item) => item.rule === "OTHER_VA_DUPLICATE");
    expect(duplicates.map((item) => [item.path, item.params?.["row"]])).toEqual([
      ["otherValidationAuthority.2.registrationAuthorityId", "1"],
      ["otherValidationAuthority.3.registrationAuthorityId", "2"],
      ["otherValidationAuthority.4.registrationAuthorityId", "1"],
    ]);
  });

  it("an unknown code that is also repeated gets both findings, each on its own row", () => {
    const result = run({ ...valid, otherValidationAuthority: others("RA000010", "RA000010") }, vla);
    expect(result.hard.map((item) => `${item.rule}@${item.path}`).sort()).toEqual([
      "OTHER_VA_CODE_CURRENT@otherValidationAuthority.0.registrationAuthorityId",
      "OTHER_VA_CODE_CURRENT@otherValidationAuthority.1.registrationAuthorityId",
      "OTHER_VA_DUPLICATE@otherValidationAuthority.1.registrationAuthorityId",
    ]);
  });

  it("RA999999 gets its own message only (no duplicate or current-code finding)", () => {
    const result = run(
      {
        ...valid,
        otherValidationAuthority: [
          { registrationAuthorityId: "RA999999" },
          { registrationAuthorityId: "RA999999" },
        ],
      },
      vla,
    );
    const rules = result.hard
      .filter((item) => item.path.endsWith("registrationAuthorityId"))
      .map((item) => item.rule);
    expect(rules).toEqual(["OTHER_VA_IS_RA999999", "OTHER_VA_IS_RA999999"]);
    expect(result.hard[0]?.messageKey).toBe("intake.entityId.otherAuthorityNoRegister");
  });

  it("RA999999 as the registration authority keeps its E-03/E-04 behaviour", () => {
    const result = run({ ...valid, registrationAuthorityId: "RA999999", registrationEntityId: "" });
    expect(rulesOf(result.hard)).toEqual([]);
  });

  it("a digits-only code gets only the E-03 finding; RA777777/RA888888 rows are left to E-05", () => {
    const digits = run({ ...valid, otherValidationAuthority: others("123") }, vla);
    expect(rulesOf(digits.hard)).toEqual(["OTHER_VA_CODE_DIGITS_ONLY"]);
    const named = run(
      {
        ...valid,
        otherValidationAuthority: [
          { registrationAuthorityId: "RA888888", registrationEntityId: "Register A" },
          { registrationAuthorityId: "RA888888", registrationEntityId: "Register B" },
        ],
      },
      vla,
    );
    expect(rulesOf(named.hard)).not.toContain("OTHER_VA_DUPLICATE");
    expect(rulesOf(named.hard)).not.toContain("OTHER_VA_CODE_CURRENT");
  });

  it("a request cannot lower the severity: client-sent fields are not rule input", () => {
    const payload = {
      ...valid,
      otherValidationAuthority: others("RA999999"),
      severity: "WARN",
      evidence: { issuedOtherValidationAuthorities: ["RA999999"] },
    } as unknown as CanonicalEntityPayload;
    expect(rulesOf(run(payload, vla).hard)).toContain("OTHER_VA_IS_RA999999");
  });
});

// ------------------------------------------------------------------------------ option filter

describe("authority option filter", () => {
  const options = ["RA000001", "RA000003", "RA000010", "RA999999"].map((value) => ({ value }));
  const codeOf = (option: { value: string }) => option.value;

  it("main roles leave out OVA-only codes; the supporting role keeps them", () => {
    const snapshot = ovaOnly(["RA000001"]);
    for (const role of ["REGISTRATION_AUTHORITY", "VALIDATION_AUTHORITY"] as const) {
      const result = filterAuthorityOptions(snapshot, role, options, codeOf);
      expect(result.options.map(codeOf)).toEqual(["RA000003", "RA000010", "RA999999"]);
    }
    const other = filterAuthorityOptions(snapshot, "OTHER_VALIDATION_AUTHORITY", options, codeOf, [
      "RA000003",
    ]);
    // RA000010 is not current, RA999999 is never a supporting source, RA000003 is already chosen.
    expect(other.options.map(codeOf)).toEqual(["RA000001"]);
    expect(other.removed.sort()).toEqual(["RA000003", "RA000010", "RA999999"]);
  });

  it("named-register rows (RA888888) may repeat, so they are not hidden by another row", () => {
    const named = [{ value: "RA888888" }, { value: "RA000003" }];
    const result = filterAuthorityOptions(lists, "OTHER_VALIDATION_AUTHORITY", named, codeOf, [
      "RA888888",
    ]);
    expect(result.options.map(codeOf)).toEqual(["RA888888", "RA000003"]);
  });

  it("an empty OVA list removes nothing; a missing list is reported", () => {
    expect(
      filterAuthorityOptions(lists, "REGISTRATION_AUTHORITY", options, codeOf).options,
    ).toHaveLength(4);
    const missing = filterAuthorityOptions(
      withLists({ OTHER_VALIDATION_AUTHORITY_ONLY: undefined }),
      "REGISTRATION_AUTHORITY",
      options,
      codeOf,
    );
    expect(missing.reason).toBe("OVA_LIST_UNAVAILABLE");
    expect(missing.options).toHaveLength(4);
  });
});

// ---------------------------------------------------------------------- workbook applicability

describe("GLEIF check applicability (published record, workbook v1.16)", () => {
  const record = (status: string, extra: Partial<CanonicalEntityPayload> = {}) => ({
    ...valid,
    registrationInfo: { registrationStatus: status },
    ...extra,
  });
  const notApplicable = [
    "LAPSED",
    "RETIRED",
    "ANNULLED",
    "PENDING_ARCHIVAL",
    "PENDING_TRANSFER",
    "DUPLICATE",
  ];

  it("C000521: ISSUED with other validation authorities only", () => {
    expect(
      gleifCheckApplicability(
        "C000521",
        record("ISSUED", { otherValidationAuthority: others("RA000003") }),
      ).status,
    ).toBe("APPLICABLE");
    expect(gleifCheckApplicability("C000521", record("ISSUED")).status).toBe("NOT_APPLICABLE");
    for (const status of notApplicable)
      expect(
        gleifCheckApplicability(
          "C000521",
          record(status, { otherValidationAuthority: others("RA000003") }),
        ).status,
      ).toBe("NOT_APPLICABLE");
  });

  it("C000528: ISSUED only", () => {
    expect(gleifCheckApplicability("C000528", record("ISSUED")).status).toBe("APPLICABLE");
    for (const status of notApplicable)
      expect(gleifCheckApplicability("C000528", record(status)).status).toBe("NOT_APPLICABLE");
  });

  it("C000535: ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL with a listed register and a number", () => {
    for (const status of ["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"])
      expect(
        gleifCheckApplicability("C000535", record(status, florida("P12000012345")), lists).status,
      ).toBe("APPLICABLE");
    for (const status of ["RETIRED", "DUPLICATE", "ANNULLED"])
      expect(
        gleifCheckApplicability("C000535", record(status, florida("G12345")), lists).status,
      ).toBe("NOT_APPLICABLE");
    expect(
      gleifCheckApplicability("C000535", record("ISSUED", { registrationAuthorityId: "" }), lists)
        .status,
    ).toBe("NOT_APPLICABLE");
    expect(gleifCheckApplicability("C000535", record("ISSUED", florida("")), lists).status).toBe(
      "NOT_APPLICABLE",
    );
    expect(gleifCheckApplicability("C000535", record("ISSUED"), lists).status).toBe(
      "NOT_APPLICABLE",
    );
    expect(
      gleifCheckApplicability(
        "C000535",
        record("ISSUED", florida("G1")),
        withLists({ INELIGIBLE_RA_FORMATS: undefined }),
      ).status,
    ).toBe("NOT_EVALUATED");
  });
});

// ------------------------------------------------------------------------- registry and batch

describe("F3 registry, messages and batch", () => {
  it("rules are registered once; E-08 runs before E-01", () => {
    const ids = listIntakeRules().map((rule) => rule.id);
    for (const id of [
      "OTHER_VA_CODE_CURRENT",
      "OTHER_VA_DUPLICATE",
      "OTHER_VA_IS_RA999999",
      "RA_ONLY_AS_OTHER_VA",
      "ENTITY_ID_INELIGIBLE",
    ])
      expect(
        ids.filter((item) => item === id),
        id,
      ).toHaveLength(1);
    expect(ids.indexOf("ENTITY_ID_INELIGIBLE")).toBeLessThan(ids.indexOf("ENTITY_ID_FORMAT"));
    expect(ids.indexOf("ENTITY_ID_FORMAT")).toBeLessThan(ids.indexOf("ENTITY_ID_CHECK_DIGIT"));
  });

  it("the Florida message is the approved text", () => {
    expect(INTAKE_MESSAGES_EN["intake.entityId.ineligibleFlorida"]).toBe(
      "This number is a Florida fictitious name or trademark registration, which can't have an LEI. Enter the registration number of the legal entity itself.",
    );
  });

  it("bulk: 50 rows, 47 accepted, 3 refused with the original row numbers", () => {
    const snapshot = ovaOnly(["RA000001"]);
    const rows: CanonicalEntityPayload[] = Array.from({ length: 50 }, (_unused, index) => ({
      ...valid,
      legalName: `Synthetic Row ${index + 1} B.V.`,
    }));
    rows[6] = florida("G12345678901");
    rows[18] = { ...valid, registrationAuthorityId: "RA000001", registrationEntityId: "" };
    rows[32] = florida("W12345678901");
    rows[33] = florida("P12000012345");
    const result = evaluateBatch(rows, snapshot, { ...client, channel: "BULK" });
    const refused = result.results
      .map((item, index) => ({ index, hard: item.result.hard }))
      .filter((item) => item.hard.length > 0);
    expect(refused.map((item) => [item.index + 1, item.hard[0]?.rule])).toEqual([
      [7, "ENTITY_ID_INELIGIBLE"],
      [19, "RA_ONLY_AS_OTHER_VA"],
      [33, "ENTITY_ID_INELIGIBLE"],
    ]);
    expect(result.results.filter((item) => item.result.hard.length === 0)).toHaveLength(47);
  });

  it("500 rows with authorities are evaluated quickly", () => {
    const rows = Array.from({ length: 500 }, (_unused, index) => ({
      ...florida(index % 2 ? "G12345678901" : "P12000012345"),
      otherValidationAuthority: others("RA000003", "RA000004", "RA000003"),
    }));
    const started = Date.now();
    evaluateBatch(rows, lists, { ...vla, channel: "BULK" });
    expect(Date.now() - started).toBeLessThan(3000);
  });
});
