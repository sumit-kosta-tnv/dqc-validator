// E3 (E-03, E-04, E-05, L-02): mandatory form rules. All list data here is synthetic and made
// for these tests; it is not an official GLEIF list.

import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  checkElfRequestDate,
  elfConfirmationMatches,
  evaluateEntity,
  getIntakeFieldRequirement,
  gleifNormalized,
  listIntakeRules,
  type CanonicalEntityPayload,
  type IntakeContext,
} from "../../src/intake";
import type { IntakeListSnapshot } from "../../src/referenceLists/referenceRules";

function snapshot(
  raRows: Record<string, string>,
  version: string,
  revision = 11,
): IntakeListSnapshot {
  return {
    revision,
    lists: {
      ...INTAKE_GOLDEN_LISTS.lists,
      RA_NO_ENTITY_ID: {
        version,
        rows: Object.entries(raRows).map(([RA_Code, EntityID_available]) => ({
          RA_Code,
          EntityID_available,
        })),
      },
      PLACEHOLDERS: {
        version: "test-1.4",
        rows: [
          { Placeholders: "N/A", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "NOT AVAILABLE", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "OTHER", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "UNKNOWN", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "HMRC", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "0", Applicable_for_OtherLegalForm: "yes" },
          { Placeholders: "TRUST", Applicable_for_OtherLegalForm: "no" },
        ],
      },
    },
  };
}

// Like v1.2.10 (RA000372 Sometimes) and v1.3.0 (RA000372 Never) in shape only.
const BASE_ROWS = {
  RA000372: "sometimes",
  RA001124: "never",
  RA999999: "never",
  RA888888: "sometimes",
  RA777777: "sometimes",
  RA000002: "sometimes",
};
const OLD = snapshot(BASE_ROWS, "test-1.2.10");
const NEW = snapshot({ ...BASE_ROWS, RA000372: "never" }, "test-1.3.0", 12);

const client = INTAKE_GOLDEN_CONTEXT;
const vla: IntakeContext = { ...client, channel: "VLA", stage: "VLA", actorType: "STAFF" };
const issue: IntakeContext = { ...vla, stage: "ISSUE", channel: "DQM" };
const valid = INTAKE_GOLDEN_VALID_ENTITY;

const run = (given: CanonicalEntityPayload, context: IntakeContext = client, lists = OLD) =>
  evaluateEntity(given, lists, context);
const rules = (given: CanonicalEntityPayload, context: IntakeContext = client, lists = OLD) =>
  run(given, context, lists).findings.map((item) => `${item.rule}@${item.path}`);

describe("E-03 required entity ID", () => {
  const ra = (registrationEntityId: string) => ({
    ...valid,
    registrationAuthorityId: "RA000585",
    registrationEntityId,
  });

  it("RA000585 (not on the exception list) with no identifier is HARD C000310", () => {
    const result = run(ra(""));
    expect(result.hard).toHaveLength(1);
    expect(result.hard[0]).toMatchObject({
      rule: "ENTITY_ID_REQUIRED",
      path: "registrationEntityId",
      checks: ["C000310"],
      messageKey: "intake.entityId.required",
      params: { authority: "RA000585" },
    });
  });

  it("whitespace only is not a number", () => {
    expect(rules(ra("   "))).toEqual(["ENTITY_ID_REQUIRED@registrationEntityId"]);
  });

  it("N/A and NOT AVAILABLE are placeholders (case-insensitive)", () => {
    expect(rules(ra("N/A"))).toEqual(["ENTITY_ID_PLACEHOLDER@registrationEntityId"]);
    expect(rules(ra("not available"))).toEqual(["ENTITY_ID_PLACEHOLDER@registrationEntityId"]);
  });

  it("punctuation only is refused, punctuation inside a number is kept", () => {
    for (const value of ["---", "...", "///"])
      expect(rules(ra(value))).toEqual(["ENTITY_ID_PUNCTUATION@registrationEntityId"]);
    expect(rules(ra("HRB-12/34"))).toEqual([]);
  });

  it("a valid identifier with leading zeros passes and keeps its zeros", () => {
    const result = run(ra("000123"));
    expect(result.findings).toEqual([]);
  });

  it("the primary validation authority uses its own code and C000348", () => {
    const result = run(
      { ...valid, validationAuthority: { registrationAuthorityId: "RA000585" } },
      vla,
    );
    expect(result.hard.map((item) => [item.path, item.checks])).toEqual([
      ["validationAuthority.registrationEntityId", ["C000348"]],
    ]);
  });

  it("every other validation authority is checked on its own (C000349), with its index", () => {
    const result = run(
      {
        ...valid,
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000585", registrationEntityId: "1" },
          { registrationAuthorityId: "RA000585", registrationEntityId: "" },
          { registrationAuthorityId: "RA000586", registrationEntityId: "" },
        ],
      },
      vla,
    );
    expect(result.hard.map((item) => [item.path, item.checks])).toEqual([
      // F3 (E-06): RA000585 is used twice, so row 2 is also a duplicate authority (local rule,
      // no GLEIF check).
      ["otherValidationAuthority.1.registrationAuthorityId", []],
      ["otherValidationAuthority.1.registrationEntityId", ["C000349"]],
      ["otherValidationAuthority.2.registrationEntityId", ["C000349"]],
    ]);
  });

  it("a missing RA No Entity ID list gives an explicit unavailable result, not Optional", () => {
    const lists = { revision: 1, lists: { ...OLD.lists } } as IntakeListSnapshot;
    delete (lists.lists as Record<string, unknown>)["RA_NO_ENTITY_ID"];
    const result = run(ra(""), client, lists);
    expect(result.complete).toBe(false);
    expect(result.unavailable.map((item) => item.rule)).toContain("ENTITY_ID_REQUIRED");
  });

  it("a Fast Track start without a known RA does not require an identifier", () => {
    const fast: IntakeContext = { ...client, stage: "FAST_TRACK_START", channel: "FAST_TRACK" };
    const given = { legalName: "Example", registrationEntityId: "" };
    expect(rules(given, fast)).toEqual([]);
    expect(rules({ legalName: "Example", registrationEntityId: "N/A" }, fast)).toEqual([
      "ENTITY_ID_PLACEHOLDER@registrationEntityId",
    ]);
    expect(rules({ legalName: "Example", registrationEntityId: "---" }, fast)).toEqual([
      "ENTITY_ID_PUNCTUATION@registrationEntityId",
    ]);
  });
});

describe("E-03 Sometimes warning", () => {
  const sometimes = (validationSources: string, entityCategory = "GENERAL", id = "") => ({
    ...valid,
    entityCategory,
    registrationAuthorityId: "RA000372",
    registrationEntityId: id,
    registrationInfo: { validationSources },
  });

  it("the client may leave a Sometimes number empty", () => {
    expect(rules(sometimes("FULLY_CORROBORATED"))).toEqual([]);
  });

  it.each(["FULLY_CORROBORATED", "PARTIALLY_CORROBORATED"])(
    "%s, not a fund: WARN for staff",
    (sources) => {
      const result = run(sometimes(sources), vla);
      expect(result.hard).toEqual([]);
      expect(result.warnings).toHaveLength(1);
      expect(result.warnings[0]).toMatchObject({
        rule: "ENTITY_ID_SOMETIMES_MISSING",
        severity: "WARN",
        needsStaffAck: true,
        checks: ["C000310"],
        listVersions: { RA_NO_ENTITY_ID: "test-1.2.10" },
      });
    },
  );

  it("no warning for a fund, for entity-supplied data or when a number is given", () => {
    expect(run(sometimes("FULLY_CORROBORATED", "FUND"), vla).warnings).toEqual([]);
    expect(run(sometimes("ENTITY_SUPPLIED_ONLY"), vla).warnings).toEqual([]);
    expect(run(sometimes("FULLY_CORROBORATED", "GENERAL", "A-1"), vla).warnings).toEqual([]);
  });

  it("a Sometimes register still refuses a placeholder", () => {
    expect(rules(sometimes("FULLY_CORROBORATED", "GENERAL", "N/A"), vla)).toEqual([
      "ENTITY_ID_PLACEHOLDER@registrationEntityId",
    ]);
  });
});

describe("E-03 other validation authority code", () => {
  it("refuses a code made only of digits, but not a numeric entity ID", () => {
    const result = run(
      {
        ...valid,
        otherValidationAuthority: [
          { registrationAuthorityId: "000123", registrationEntityId: "456" },
          { registrationAuthorityId: "RA000585", registrationEntityId: "123456" },
        ],
      },
      vla,
    );
    expect(result.hard.map((item) => `${item.rule}@${item.path}`)).toContain(
      "OTHER_VA_CODE_DIGITS_ONLY@otherValidationAuthority.0.registrationAuthorityId",
    );
    expect(result.hard.map((item) => item.path)).not.toContain(
      "otherValidationAuthority.1.registrationEntityId",
    );
  });
});

describe("E-04 forbidden entity ID", () => {
  it("Never registration, primary and other authorities refuse a number, with their own check", () => {
    const result = run(
      {
        ...valid,
        registrationAuthorityId: "RA001124",
        registrationEntityId: "123",
        validationAuthority: { registrationAuthorityId: "RA001124", registrationEntityId: "9" },
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000585", registrationEntityId: "7" },
          { registrationAuthorityId: "RA001124", registrationEntityId: "8" },
        ],
      },
      vla,
    );
    expect(
      result.hard
        .filter((item) => item.rule === "ENTITY_ID_NOT_ISSUED")
        .map((item) => [item.path, item.checks, item.value])
        .sort(),
    ).toEqual([
      ["otherValidationAuthority.1.registrationEntityId", ["C000376"], "8"],
      ["registrationEntityId", ["C000350"], "123"],
      ["validationAuthority.registrationEntityId", ["C000375"], "9"],
    ]);
  });

  it("Never authorities without a number pass", () => {
    expect(
      rules(
        {
          ...valid,
          registrationAuthorityId: "RA001124",
          registrationEntityId: "",
          validationAuthority: { registrationAuthorityId: "RA001124" },
          otherValidationAuthority: [{ registrationAuthorityId: "RA001124" }],
        },
        vla,
      ),
    ).toEqual([]);
  });

  it("the active list version decides: Sometimes in one version, Never in the next", () => {
    const given = { ...valid, registrationAuthorityId: "RA000372", registrationEntityId: "55" };
    expect(rules(given, client, OLD)).toEqual([]);
    const refused = run(given, client, NEW);
    expect(refused.hard.map((item) => item.rule)).toEqual(["ENTITY_ID_NOT_ISSUED"]);
    expect(refused.listVersions["RA_NO_ENTITY_ID"]).toBe("test-1.3.0");
    expect(refused.referenceRevision).toBe(12);
    // Rolling back to the older snapshot restores the older result.
    expect(rules(given, client, OLD)).toEqual([]);
  });

  it("RA999999 keeps its own rule (C000292) and hides the field", () => {
    const given = { ...valid, registrationAuthorityId: "RA999999", registrationEntityId: "1" };
    expect(rules(given)).toEqual(["ENTITY_ID_NOT_ALLOWED@registrationEntityId"]);
    expect(getIntakeFieldRequirement("registrationEntityId", given, OLD, client).hidden).toBe(true);
  });

  it("field requirement follows the list: Required, Sometimes, Never, and changes with the code", () => {
    const req = (registrationAuthorityId: string, lists = OLD) =>
      getIntakeFieldRequirement(
        "registrationEntityId",
        { ...valid, registrationAuthorityId },
        lists,
        client,
      );
    expect(req("RA000585")).toMatchObject({ required: true, hidden: false });
    expect(req("RA000372")).toMatchObject({ required: false, hidden: false });
    expect(req("RA001124")).toMatchObject({ required: false, hidden: true });
    expect(req("RA000372", NEW)).toMatchObject({ required: false, hidden: true });
    expect(req("RA888888")).toMatchObject({
      required: true,
      hidden: false,
      rules: ["OTHER_RA_REQUIRED"],
    });
  });
});

describe("E-05 other registration authority (RA888888)", () => {
  const other = (registrationEntityId: string, legalName = "ABC Holdings Ltd") => ({
    ...valid,
    legalName,
    registrationAuthorityId: "RA888888",
    registrationEntityId,
  });

  it.each([
    ["Registro Mercantil de Madrid", []],
    ["", ["OTHER_RA_REQUIRED"]],
    ["   ", ["OTHER_RA_REQUIRED"]],
    ["HMRC", ["OTHER_RA_PLACEHOLDER"]],
    ["N/A", ["OTHER_RA_PLACEHOLDER"]],
    ["---", ["OTHER_RA_PUNCT_ONLY"]],
    ["RA000123", ["OTHER_RA_LOOKS_LIKE_CODE"]],
    ["RA-000123", ["OTHER_RA_LOOKS_LIKE_CODE"]],
    ["ra 000123", ["OTHER_RA_LOOKS_LIKE_CODE"]],
    ["ra000123", ["OTHER_RA_LOOKS_LIKE_CODE"]],
    ["123456", ["OTHER_RA_DIGITS_ONLY"]],
    ["12-34", ["OTHER_RA_DIGITS_ONLY"]],
    ["12 34", ["OTHER_RA_DIGITS_ONLY"]],
    ["ABC Holdings Ltd", ["OTHER_RA_EQUALS_LEGAL_NAME"]],
    ["abc holdings ltd", ["OTHER_RA_EQUALS_LEGAL_NAME"]],
    ["abc-holdings ltd.", ["OTHER_RA_EQUALS_LEGAL_NAME"]],
    ["Companies Register of Somewhere", []],
  ])("%j", (value, expected) => {
    const result = run(other(value));
    expect(result.hard.map((item) => item.rule)).toEqual(expected);
    for (const item of result.hard) expect(item.checks).toEqual(["C000340"]);
  });

  it("does not replace the entered value with the normalized one", () => {
    const result = run(other("RA-000123"));
    expect(result.hard[0]?.value).toBe("RA-000123");
  });

  it("does not run the register number rules on the register name", () => {
    expect(rules(other("Registro Mercantil de Madrid"))).toEqual([]);
  });
});

describe("E-05 other validation authority name (C000339)", () => {
  const va = (registrationAuthorityId: string, otherRegistrationAuthorityId?: string) => ({
    ...valid,
    validationAuthority: {
      registrationAuthorityId,
      ...(otherRegistrationAuthorityId !== undefined ? { otherRegistrationAuthorityId } : {}),
    },
  });

  it.each(["RA777777", "RA888888"])("%s needs a real name", (code) => {
    expect(rules(va(code), vla)).toEqual([
      "OTHER_VA_REQUIRED@validationAuthority.otherRegistrationAuthorityId",
    ]);
    expect(rules(va(code, "N/A"), vla)).toEqual([
      "OTHER_VA_PLACEHOLDER@validationAuthority.otherRegistrationAuthorityId",
    ]);
    expect(rules(va(code, "..."), vla)).toEqual([
      "OTHER_VA_PUNCT_ONLY@validationAuthority.otherRegistrationAuthorityId",
    ]);
    expect(rules(va(code, "Example Supervisory Register"), vla)).toEqual([]);
  });

  it("registration-only checks (looks like a code, digits only) are not applied to the VA name", () => {
    expect(rules(va("RA777777", "12-34"), vla)).toEqual([]);
  });

  it("a listed validation authority does not need a name and hides the name field", () => {
    const given = va("RA000585");
    expect(
      getIntakeFieldRequirement(
        "validationAuthority.otherRegistrationAuthorityId",
        given,
        OLD,
        vla,
      ),
    ).toMatchObject({ hidden: true, required: false });
    expect(
      getIntakeFieldRequirement(
        "validationAuthority.otherRegistrationAuthorityId",
        va("RA777777"),
        OLD,
        vla,
      ),
    ).toMatchObject({ hidden: false, required: true });
  });
});

describe("L-02 legal form text", () => {
  const form = (code: string, text?: string, legalName = "ABC Holdings") => ({
    ...valid,
    legalName,
    entityLegalFormCode: code,
    ...(text !== undefined ? { otherEntityLegalFormName: text } : {}),
  });

  it.each([
    ["9999", "Unincorporated association", "ABC Holdings", []],
    ["9999", "", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_REQUIRED"]],
    ["9999", "   ", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_REQUIRED"]],
    ["9999", "Other", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_PLACEHOLDER"]],
    ["9999", "N/A", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_PLACEHOLDER"]],
    ["9999", "Unknown", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_PLACEHOLDER"]],
    ["8888", "123", "ABC Holdings", ["LEGAL_FORM_TEXT_NO_LETTERS"]],
    ["8888", "123-456", "ABC Holdings", ["LEGAL_FORM_TEXT_NO_LETTERS"]],
    ["8888", "---", "ABC Holdings", ["LEGAL_FORM_OTHER_NAME_PLACEHOLDER"]],
    // DQC F6: these rows give the legal address the language of the text, so only L-02 is
    // tested here (T-06 checks the script against the legal address language; see intakeF6).
    ["8888", "Общество с ограниченной ответственностью", "ABC Holdings", [], "ru"],
    ["8888", "有限会社", "ABC Holdings", [], "ja"],
    ["9999", "ABC Holdings", "ABC Holdings", ["LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME"]],
    ["9999", "abc holdings", "ABC Holdings", ["LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME"]],
    ["9999", "A.B.C. Holdings", "ABC Holdings", ["LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME"]],
    ["9999", "Trust", "Trust", []],
    ["9999", "Trust", "ABC Holdings", []],
    ["54M6", "Something", "ABC Holdings", ["LEGAL_FORM_TEXT_NOT_EXPECTED"]],
    ["54M6", "", "ABC Holdings", []],
  ] as [string, string, string, string[], string?][])(
    "ELF %s, text %j, legal name %j",
    (code, text, legalName, expected, language) => {
      const given = form(code, text, legalName);
      const result = run(
        language ? { ...given, legalAddress: { ...given.legalAddress, language } } : given,
      );
      expect(result.hard.map((item) => item.rule)).toEqual(expected);
    },
  );

  it("TRUST is allowed because its list row is not marked for OtherLegalForm", () => {
    expect(rules(form("9999", "TRUST"))).toEqual([]);
  });

  it("text is required at client submission but not for a draft", () => {
    expect(rules(form("9999"), { ...client, stage: "DRAFT" })).toEqual([]);
  });

  it("field requirement: shown and required for 8888 and 9999, hidden for a listed code", () => {
    const req = (code: string) =>
      getIntakeFieldRequirement("otherEntityLegalFormName", form(code), OLD, client);
    expect(req("8888")).toMatchObject({ required: true, hidden: false });
    expect(req("9999")).toMatchObject({ required: true, hidden: false });
    expect(req("54M6")).toMatchObject({ required: false, hidden: true });
  });
});

describe("L-02 ELF 8888 request evidence", () => {
  const elf = (text = "Unincorporated association") => ({
    ...valid,
    entityLegalFormCode: "8888",
    otherEntityLegalFormName: text,
  });
  const withEvidence = (elfRequest: unknown): IntakeContext => ({
    ...issue,
    evidence: { elfRequest },
  });
  const good = {
    date: "2026-11-30",
    confirmedText: "Unincorporated association",
    confirmedElfCode: "8888",
  };

  it("is not required at client, VLA or Pre-Check", () => {
    for (const stage of ["CLIENT_SUBMISSION", "VLA", "PRE_CHECK"] as const)
      expect(rules(elf(), { ...vla, stage })).toEqual([]);
  });

  it("blocks Issue when nothing is recorded", () => {
    expect(rules(elf(), withEvidence(null))).toEqual(["ELF_REQUEST_EVIDENCE@elfRequestDate"]);
  });

  it("cannot run (fail closed) when the backend supplies no evidence", () => {
    const result = run(elf(), issue);
    expect(result.complete).toBe(false);
    expect(result.unavailable.map((item) => item.rule)).toEqual(["ELF_REQUEST_EVIDENCE"]);
  });

  it("passes with a valid date and a matching confirmation", () => {
    expect(rules(elf(), withEvidence(good))).toEqual([]);
  });

  it("refuses a future or invalid date", () => {
    const future = run(elf(), withEvidence({ ...good, date: "2026-12-02" }));
    expect(future.hard[0]?.messageKey).toBe("intake.legalForm.elfRequestDateFuture");
    const invalid = run(elf(), withEvidence({ ...good, date: "2026-02-30" }));
    expect(invalid.hard[0]?.messageKey).toBe("intake.legalForm.elfRequestDateMissing");
  });

  it("a confirmation for other text or another code no longer applies", () => {
    expect(rules(elf("Changed text"), withEvidence(good))).toEqual([
      "ELF_REQUEST_EVIDENCE@otherEntityLegalFormName",
    ]);
    expect(rules(elf(), withEvidence({ ...good, confirmedElfCode: "9999" }))).toEqual([
      "ELF_REQUEST_EVIDENCE@otherEntityLegalFormName",
    ]);
    expect(rules(elf(), withEvidence({ date: good.date }))).toEqual([
      "ELF_REQUEST_EVIDENCE@otherEntityLegalFormName",
    ]);
  });

  it("is not required for 9999 or a listed code", () => {
    expect(rules({ ...elf(), entityLegalFormCode: "9999" }, withEvidence(null))).toEqual([]);
    expect(rules({ ...valid, entityLegalFormCode: "54M6" }, withEvidence(null))).toEqual([]);
  });

  it("checkElfRequestDate checks the raw text before parsing", () => {
    const now = new Date("2026-12-17T23:30:00Z");
    expect(checkElfRequestDate("2026-12-17", now)).toBe("OK");
    expect(checkElfRequestDate("2026-12-18", now)).toBe("FUTURE");
    for (const bad of [
      "2026-12-17T00:00:00Z",
      "17/12/2026",
      "0026-12-17",
      "2026-13-01",
      "",
      20261217,
      null,
    ])
      expect(checkElfRequestDate(bad, now)).toBe("INVALID");
    expect(elfConfirmationMatches(null, "8888", "x")).toBe(false);
  });
});

describe("E3 metadata and helpers", () => {
  it("gleifNormalized removes spaces and punctuation, ignores case, keeps accents and digits", () => {
    expect(gleifNormalized(" ra-000 123 ")).toBe("RA000123");
    expect(gleifNormalized("Société Générale")).toBe("SOCIÉTÉGÉNÉRALE");
    expect(gleifNormalized("007")).toBe("007");
    expect(gleifNormalized(undefined)).toBe("");
  });

  it("every E3 rule is in the registry with an English message", () => {
    const ids = listIntakeRules().map((rule) => rule.id);
    for (const id of [
      "ENTITY_ID_SOMETIMES_MISSING",
      "OTHER_VA_CODE_DIGITS_ONLY",
      "OTHER_RA_REQUIRED",
      "OTHER_RA_PLACEHOLDER",
      "OTHER_RA_PUNCT_ONLY",
      "OTHER_RA_LOOKS_LIKE_CODE",
      "OTHER_RA_DIGITS_ONLY",
      "OTHER_RA_EQUALS_LEGAL_NAME",
      "OTHER_VA_REQUIRED",
      "OTHER_VA_PLACEHOLDER",
      "OTHER_VA_PUNCT_ONLY",
      "LEGAL_FORM_TEXT_NO_LETTERS",
      "LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME",
      "LEGAL_FORM_TEXT_NOT_EXPECTED",
      "ELF_REQUEST_EVIDENCE",
    ])
      expect(ids).toContain(id);
    for (const rule of listIntakeRules())
      for (const key of rule.messageKeys) expect(INTAKE_MESSAGES_EN).toHaveProperty([key]);
  });

  it("a very long or hostile value is handled quickly and safely", () => {
    const long = `${"a".repeat(100_000)}!`;
    const started = Date.now();
    run({ ...valid, registrationAuthorityId: "RA888888", registrationEntityId: long });
    run({ ...valid, entityLegalFormCode: "9999", otherEntityLegalFormName: long });
    expect(Date.now() - started).toBeLessThan(1000);
    const hostile = JSON.parse('{"__proto__":{"polluted":1},"registrationAuthorityId":"RA888888"}');
    expect(() => run({ ...valid, ...hostile })).not.toThrow();
    expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
  });
});
