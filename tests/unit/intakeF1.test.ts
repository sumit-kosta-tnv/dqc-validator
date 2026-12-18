// DQC v3.6 F1: A-01, A-02, E-01 and E-02.
import { describe, expect, it } from "vitest";

import {
  CHECK_DIGIT_ALGORITHM_IDS,
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_ADDRESS_LANGUAGE,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  applyInputMask,
  checkCnpj,
  checkInputMask,
  entityIdSuggestion,
  evaluateEntity,
  getIntakeFieldRequirement,
  isKnownCheckDigitAlgorithm,
  normalisePayload,
  postalSuggestion,
  runCheckDigitAlgorithm,
  validateCnpjCheckDigits,
  validateCodeListRows,
  compileListPattern,
  type CanonicalEntityPayload,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const context = INTAKE_GOLDEN_CONTEXT;
const lists = INTAKE_GOLDEN_LISTS;

const address = (country: string, postalCode: string) => ({
  // DQC F6 (T-05 rule 4): every address carries a language tag.
  language: INTAKE_GOLDEN_ADDRESS_LANGUAGE[country] ?? "en",
  line1: "Main Street 1",
  city: "Testville",
  country,
  postalCode,
});

function withLists(
  changes: Record<string, { version: string; rows: Record<string, string>[] } | undefined>,
): IntakeListSnapshot {
  const next = Object.fromEntries(
    [...Object.entries(lists.lists), ...Object.entries(changes)].filter(
      ([name]) => !(name in changes) || changes[name] !== undefined,
    ),
  );
  for (const [name, value] of Object.entries(changes)) if (value) next[name] = value;
  return { revision: lists.revision, lists: next } as IntakeListSnapshot;
}

const status = (result: ReturnType<typeof evaluateEntity>, rule: string) =>
  result.statuses.find((item) => item.rule === rule);

// Patterns copied from the GLEIF workbook "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx" (public
// GLEIF reference data). Test fixture only: never shipped as configuration.
const WORKBOOK = {
  RA000585:
    "^(\\d{8}|(AC|BR|FC|GE|GN|GS|IC|IP|LP|NA|NF|NI|NL|NO|NP|NR|NZ|OC|R|RC|SA|SC|SE|SF|SG|SI|SL|SO|SP|SR|SZ|ZC)\\d{6}|R\\d{7}|IP\\d{5}R)$",
  RA000629: "(^([A-Z]{2})\\d+$)|(^\\d+$)|(^\\d+[A-Z]$)",
  NL_v153: "^(([1-9]\\d{3} [A-Z]{2})|([1-9]\\d{3}[A-Z]{2}))$",
  MA_v153: "[1-9]\\d{4}",
};

describe("E-02 CNPJ_MOD11", () => {
  it("accepts the acceptance values and refuses a wrong digit", () => {
    expect(validateCnpjCheckDigits("11.222.333/0001-81")).toBe(true);
    expect(validateCnpjCheckDigits("11222333000181")).toBe(true);
    expect(validateCnpjCheckDigits("11.222.333/0001-82")).toBe(false);
    expect(validateCnpjCheckDigits("12.ABC.345/01DE-35")).toBe(true);
    expect(validateCnpjCheckDigits("12.abc.345/01de-35")).toBe(true);
    expect(validateCnpjCheckDigits("12.ABC.345/01DE-36")).toBe(false);
  });

  it("refuses malformed input instead of guessing", () => {
    for (const value of [
      "",
      "1122233300018",
      "112223330001811",
      "11.222.333/0001-8A",
      "１１２２２３３３０００１８１", // full-width digits
      "11 222 333 0001 81", // spaces are not CNPJ separators
      "11222333000181\n",
      "x".repeat(10_000),
      null,
      42,
    ]) {
      expect(checkCnpj(value)).toBe("MALFORMED");
    }
  });

  it("runs only algorithms in the static registry", () => {
    expect(CHECK_DIGIT_ALGORITHM_IDS).toEqual(["CNPJ_MOD11"]);
    expect(isKnownCheckDigitAlgorithm("CNPJ_MOD11")).toBe(true);
    for (const id of ["cnpj_mod11", "toString", "__proto__", "constructor", "", null]) {
      expect(isKnownCheckDigitAlgorithm(id)).toBe(false);
      expect(runCheckDigitAlgorithm(id, "11222333000181")).toBe("UNKNOWN_ALGORITHM");
    }
  });
});

describe("E-01 input masks", () => {
  const mask = "##.###.###/####-##";

  it("writes the value in the mask without adding or changing characters", () => {
    expect(applyInputMask(mask, "11222333000181")).toBe("11.222.333/0001-81");
    expect(applyInputMask(mask, "12abc34501de35")).toBe("12.ABC.345/01DE-35");
    expect(applyInputMask(mask, "11 222 333 0001 81")).toBe("11.222.333/0001-81");
    expect(applyInputMask(mask, "1122233300018")).toBeUndefined();
    expect(applyInputMask(mask, "112223330001811")).toBeUndefined();
    expect(applyInputMask(mask, "1122233300018１")).toBeUndefined();
    expect(applyInputMask(mask, "11222333000181;DROP")).toBeUndefined();
  });

  it("refuses masks outside the allowed syntax", () => {
    expect(checkInputMask(mask)).toBeUndefined();
    expect(checkInputMask("")).toBe("EMPTY");
    expect(checkInputMask("..--")).toBe("NO_SLOT");
    expect(checkInputMask("##[a-z]")).toBe("INVALID_CHARACTER");
    expect(checkInputMask("#".repeat(65))).toBe("TOO_LONG");
  });

  it("only suggests a value that matches the active pattern", () => {
    const pattern = compileListPattern("^\\d{2}\\.\\d{3}\\.\\d{3}\\/\\d{4}-\\d{2}$");
    expect(entityIdSuggestion("11222333000181", pattern, mask)).toBe("11.222.333/0001-81");
    // Fits the mask, but the pattern allows digits only: no suggestion.
    expect(entityIdSuggestion("12ABC34501DE35", pattern, mask)).toBeUndefined();
    // Never the entered value itself.
    expect(entityIdSuggestion("11.222.333/0001-81", pattern, mask)).toBeUndefined();
    expect(entityIdSuggestion("x".repeat(65), pattern, mask)).toBeUndefined();
  });
});

describe("A-01 postal suggestion order", () => {
  const p = (source: string) => compileListPattern(source);

  it("follows the guidance examples", () => {
    expect(postalSuggestion("3054VG", p("^[1-9]\\d{3} [A-Z]{2}$"))).toBe("3054 VG");
    expect(postalSuggestion("3054 vg", p("^[1-9]\\d{3} [A-Z]{2}$"))).toBe("3054 VG");
    expect(postalSuggestion("01310100", p("^\\d{5}-\\d{3}$"))).toBe("01310-100");
    expect(postalSuggestion("75 008", p("^\\d{5}$"))).toBe("75008");
    expect(postalSuggestion("75-008", p("^\\d{5}$"))).toBe("75008");
    expect(postalSuggestion("60001", p("^[0-5]\\d{4}$"))).toBeUndefined();
  });

  it("never offers the unchanged value and stays bounded", () => {
    expect(postalSuggestion("75008", p("^\\d{5}$"))).toBeUndefined();
    expect(postalSuggestion("1".repeat(33), p("^\\d+$"))).toBeUndefined();
    expect(postalSuggestion("", p("^$"))).toBeUndefined();
  });

  it("the tidy step never inserts the suggested space", () => {
    const tidy = normalisePayload({ ...valid, legalAddress: address("NL", " 3054  vg ") });
    expect(tidy.payload.legalAddress?.postalCode).toBe("3054 VG");
    const kept = normalisePayload({ ...valid, legalAddress: address("NL", "3054VG") });
    expect(kept.payload.legalAddress?.postalCode).toBe("3054VG");
  });
});

describe("A-01 and E-01 with real workbook patterns", () => {
  const real = withLists({
    POSTAL_CODES: {
      version: "1.5.3",
      rows: [
        { country_code: "NL", regex: WORKBOOK.NL_v153 },
        { country_code: "MA", regex: WORKBOOK.MA_v153 },
      ],
    },
    RA_FORMATS: {
      version: "1.12.1",
      rows: [
        { registration_authority: "RA000585", regex: WORKBOOK.RA000585 },
        { registration_authority: "RA000629", regex: WORKBOOK.RA000629 },
      ],
    },
  });
  const run = (payload: CanonicalEntityPayload) => evaluateEntity(payload, real, context);
  const rules = (payload: CanonicalEntityPayload) =>
    run(payload).findings.map((item) => `${item.rule}@${item.path}`);

  it("RA000585 OC12345 is refused; OC123456 is accepted", () => {
    const base = { ...valid, registrationAuthorityId: "RA000585" };
    expect(rules({ ...base, registrationEntityId: "OC12345" })).toEqual([
      "ENTITY_ID_FORMAT@registrationEntityId",
    ]);
    expect(rules({ ...base, registrationEntityId: "OC123456" })).toEqual([]);
  });

  it("RA000629 (unanchored in the workbook) refuses extra characters at the end", () => {
    const base = { ...valid, registrationAuthorityId: "RA000629" };
    expect(rules({ ...base, registrationEntityId: "AB12345" })).toEqual([]);
    expect(rules({ ...base, registrationEntityId: "AB12345-X" })).toEqual([
      "ENTITY_ID_FORMAT@registrationEntityId",
    ]);
  });

  it("MA (unanchored) needs a full match", () => {
    expect(rules({ ...valid, legalAddress: address("MA", "12345") })).toEqual([]);
    expect(rules({ ...valid, legalAddress: address("MA", "123456") })).toEqual([
      "POSTAL_FORMAT@legalAddress.postalCode",
    ]);
  });

  it("documents the discrepancy: workbook v1.5.3 accepts NL 3054VG (AC1 assumes v1.5.2)", () => {
    expect(rules({ ...valid, legalAddress: address("NL", "3054VG") })).toEqual([]);
  });
});

describe("A-01 per-address checks and adversarial values", () => {
  it("names C000402 for legal and HQ, C000539 for other and transliterated addresses", () => {
    const result = evaluateEntity(
      {
        ...valid,
        legalAddress: address("NL", "3054VG"),
        headquartersAddress: address("NL", "3054VG"),
        otherAddress: [{ ...address("NL", "3054VG"), type: "BRANCH" }],
        entityOtherTransliteratedAddress: [{ ...address("NL", "3054VG"), type: "AUTO" }],
      },
      lists,
      context,
    );
    expect(result.hard.map((item) => [item.path, item.checks]).sort()).toEqual([
      ["entityOtherTransliteratedAddress.0.postalCode", ["C000539"]],
      ["headquartersAddress.postalCode", ["C000402"]],
      ["legalAddress.postalCode", ["C000402"]],
      ["otherAddress.0.postalCode", ["C000539"]],
    ]);
  });

  it("refuses look-alike and hidden characters", () => {
    for (const value of ["3054 VG\n", "3054\u200bVG", "３０５４ VG", "3054 VG<script>"]) {
      const result = evaluateEntity(
        { ...valid, legalAddress: address("NL", value) },
        lists,
        context,
      );
      expect(result.hard.map((item) => item.rule)).toContain("POSTAL_FORMAT");
    }
  });

  it("an oversized payload is refused as a whole; a long value gets no suggestion", () => {
    const started = Date.now();
    const huge = evaluateEntity(
      { ...valid, legalAddress: address("NL", "9".repeat(100_000)) },
      lists,
      context,
    );
    expect(Date.now() - started).toBeLessThan(1000);
    expect(huge.complete).toBe(false);
    expect(huge.unavailable[0]?.reason).toBe("INVALID_PAYLOAD");
    const long = evaluateEntity(
      { ...valid, legalAddress: address("NL", "9".repeat(200)) },
      lists,
      context,
    );
    expect(long.hard[0]?.rule).toBe("POSTAL_FORMAT");
    expect(long.hard[0]?.suggestion).toBeUndefined();
  });

  it("a country listed twice cannot be checked (fail closed)", () => {
    const twice = withLists({
      POSTAL_CODES: {
        version: "x",
        rows: [
          { country_code: "NL", regex: "^\\d{4}$" },
          { country_code: "NL", regex: "^.*$" },
        ],
      },
    });
    const result = evaluateEntity(valid, twice, context);
    expect(result.complete).toBe(false);
    expect(status(result, "POSTAL_FORMAT")?.status).toBe("NOT_EVALUATED");
  });
});

describe("A-02 postal code required", () => {
  it("is not evaluated (never treated as an empty list) without POSTAL_CODE_EXAMPLES", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: address("DE", "") },
      withLists({ POSTAL_CODE_EXAMPLES: undefined }),
      context,
    );
    expect(result.complete).toBe(false);
    expect(status(result, "POSTAL_REQUIRED")?.status).toBe("NOT_EVALUATED");
    expect(result.hard).toEqual([]);
  });

  it("country codes are compared in capitals", () => {
    const result = evaluateEntity({ ...valid, legalAddress: address(" de ", "") }, lists, context);
    expect(result.hard.map((item) => item.rule)).toEqual(["POSTAL_REQUIRED"]);
  });

  it("does not run at Fast Track start", () => {
    const result = evaluateEntity({ ...valid, legalAddress: address("DE", "") }, lists, {
      ...context,
      channel: "FAST_TRACK",
      stage: "FAST_TRACK_START",
    });
    expect(result.findings.map((item) => item.rule)).not.toContain("POSTAL_REQUIRED");
  });
});

describe("E-02 check-digit rule", () => {
  const cnpj = (registrationEntityId: string, ra = "RA000681") => ({
    ...valid,
    registrationAuthorityId: ra,
    registrationEntityId,
  });

  it("unproven: plain WARN without staff acknowledgement", () => {
    const result = evaluateEntity(cnpj("11.222.333/0001-82"), lists, context);
    expect(result.hard).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toMatchObject({
      rule: "ENTITY_ID_CHECK_DIGIT",
      severity: "WARN",
      checks: ["C000501"],
      messageKey: "intake.entityId.cnpjCheckDigit",
    });
    expect(result.warnings[0]?.needsStaffAck).toBeUndefined();
    expect(result.complete).toBe(true);
  });

  it("proven: HARD, and INTAKE_SEVERITY cannot lower it", () => {
    const severity = withLists({
      INTAKE_SEVERITY: {
        version: "x",
        rows: [{ rule: "ENTITY_ID_CHECK_DIGIT", severity: "WARN" }],
      },
    });
    const result = evaluateEntity(cnpj("11222333000182", "RA000990"), severity, context);
    expect(result.hard.map((item) => item.rule)).toEqual(["ENTITY_ID_CHECK_DIGIT"]);
  });

  it("checks the validation authority and other validation authority numbers", () => {
    const result = evaluateEntity(
      {
        ...valid,
        validationAuthority: {
          registrationAuthorityId: "RA000990",
          registrationEntityId: "11222333000182",
        },
        otherValidationAuthority: [
          { registrationAuthorityId: "RA000990", registrationEntityId: "11222333000182" },
        ],
      },
      lists,
      context,
    );
    expect(result.hard.map((item) => item.path).sort()).toEqual([
      "otherValidationAuthority.0.registrationEntityId",
      "validationAuthority.registrationEntityId",
    ]);
  });

  it("missing CHECK_DIGIT_REGISTERS: not evaluated, never a pass", () => {
    const result = evaluateEntity(
      cnpj("11.222.333/0001-82"),
      withLists({ CHECK_DIGIT_REGISTERS: undefined }),
      context,
    );
    expect(result.complete).toBe(false);
    expect(status(result, "ENTITY_ID_CHECK_DIGIT")?.status).toBe("NOT_EVALUATED");
  });

  it("an unknown algorithm id is a configuration error, never a pass", () => {
    const result = evaluateEntity(
      cnpj("11.222.333/0001-82"),
      withLists({
        CHECK_DIGIT_REGISTERS: {
          version: "x",
          rows: [
            { ra: "RA000681", algorithm: "MOD97_GUESS", proven: "true", fromCreationDate: "" },
          ],
        },
      }),
      context,
    );
    expect(result.complete).toBe(false);
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({ rule: "ENTITY_ID_CHECK_DIGIT", reason: "UNUSABLE_REFERENCE_DATA" }),
    );
    expect(result.hard).toEqual([]);
  });

  it("no local algorithm: NOT_APPLICABLE with a reason, not PASS, and not blocking", () => {
    const result = evaluateEntity(cnpj("123456", "RA000992"), lists, context);
    expect(result.complete).toBe(true);
    const item = status(result, "ENTITY_ID_CHECK_DIGIT");
    expect(item?.status).toBe("NOT_APPLICABLE");
    expect(item?.reason).toMatch(/No local check-digit algorithm for RA000992/);
  });

  it("creation date condition: missing or invalid date is not evaluated", () => {
    const withoutDate: CanonicalEntityPayload = Object.fromEntries(
      Object.entries(cnpj("11222333000182", "RA000991")).filter(
        ([key]) => key !== "entityCreationDate",
      ),
    );
    expect(
      status(evaluateEntity(withoutDate, lists, context), "ENTITY_ID_CHECK_DIGIT")?.status,
    ).toBe("NOT_EVALUATED");
    for (const entityCreationDate of ["", "2016-02-30", "01/01/2016", "2016"]) {
      const result = evaluateEntity(
        { ...cnpj("11222333000182", "RA000991"), entityCreationDate },
        lists,
        context,
      );
      expect(status(result, "ENTITY_ID_CHECK_DIGIT")?.status).toBe("NOT_EVALUATED");
    }
  });

  it("creation date condition is compared in UTC", () => {
    const at = (entityCreationDate: string) =>
      evaluateEntity({ ...cnpj("11222333000182", "RA000991"), entityCreationDate }, lists, context)
        .hard.length;
    expect(at("2015-12-31T23:59:59Z")).toBe(0);
    expect(at("2016-01-01T00:30:00+01:00")).toBe(0); // 2015-12-31T23:30Z
    expect(at("2016-01-01T00:00:00Z")).toBe(1);
  });

  it("a number that fails E-01 gets only the format finding", () => {
    const result = evaluateEntity(cnpj("11.222.333/0001-8X"), lists, context);
    expect(result.findings.map((item) => item.rule)).toEqual(["ENTITY_ID_FORMAT"]);
  });
});

describe("field requirements and hints", () => {
  const requirement = (path: string, payload: CanonicalEntityPayload, snapshot = lists) =>
    getIntakeFieldRequirement(path, payload, snapshot, context);

  it("postal code: required mark, hint and exceptions", () => {
    expect(
      requirement("legalAddress.postalCode", { ...valid, legalAddress: address("NL", "") }),
    ).toEqual({
      required: true,
      hidden: false,
      rules: ["POSTAL_REQUIRED"],
      status: "KNOWN",
      hint: { messageKey: "intake.common.formatHint", params: { example: "3054 VG" } },
    });
    expect(
      requirement("headquartersAddress.postalCode", {
        ...valid,
        headquartersAddress: address("HK", ""),
      }).required,
    ).toBe(false);
    expect(
      requirement("otherAddress.0.postalCode", { ...valid, otherAddress: [address("AE", "")] })
        .required,
    ).toBe(false);
    // ES example contradicts its pattern: no hint.
    expect(
      requirement("legalAddress.postalCode", { ...valid, legalAddress: address("ES", "") }).hint,
    ).toBeUndefined();
    expect(
      requirement(
        "legalAddress.postalCode",
        { ...valid, legalAddress: address("DE", "") },
        withLists({ POSTAL_CODE_EXAMPLES: undefined }),
      ).status,
    ).toBe("NOT_EVALUATED");
  });

  it("register number: example hint, never the pattern", () => {
    const result = requirement("registrationEntityId", {
      ...valid,
      registrationAuthorityId: "RA000681",
    });
    expect(result.hint).toEqual({
      messageKey: "intake.common.formatHint",
      params: { example: "11.222.333/0001-81" },
    });
    expect(JSON.stringify(result)).not.toMatch(/\[0-9A-Z\]|\\d/);
  });
});

describe("reference-list staging checks", () => {
  it("CHECK_DIGIT_REGISTERS: empty algorithm allowed, unknown algorithm refused", () => {
    expect(
      validateCodeListRows("CHECK_DIGIT_REGISTERS", [
        { ra: "RA000681", algorithm: "CNPJ_MOD11", proven: "false", fromCreationDate: "" },
        { ra: "RA000013", algorithm: "", proven: "false", fromCreationDate: "" },
        { ra: "RA000092", algorithm: "", proven: "false", fromCreationDate: "2016-01-01" },
      ]).valid,
    ).toBe(true);
    const unknown = validateCodeListRows("CHECK_DIGIT_REGISTERS", [
      { ra: "RA000681", algorithm: "eval", proven: "false", fromCreationDate: "" },
    ]);
    expect(unknown.valid).toBe(false);
    expect(unknown.issues[0]?.column).toBe("algorithm");
    const proven = validateCodeListRows("CHECK_DIGIT_REGISTERS", [
      { ra: "RA000013", algorithm: "", proven: "true", fromCreationDate: "" },
    ]);
    expect(proven.valid).toBe(false);
  });

  it("RA_INPUT_MASKS: mask syntax and example shape", () => {
    expect(
      validateCodeListRows("RA_INPUT_MASKS", [
        { ra: "RA000681", mask: "##.###.###/####-##", example: "11.222.333/0001-81", nameKey: "" },
      ]).valid,
    ).toBe(true);
    expect(
      validateCodeListRows("RA_INPUT_MASKS", [
        { ra: "RA000681", mask: "(?=x)##", example: "", nameKey: "" },
      ]).valid,
    ).toBe(false);
    expect(
      validateCodeListRows("RA_INPUT_MASKS", [
        { ra: "RA000681", mask: "##.###.###/####-##", example: "11222333000181", nameKey: "" },
      ]).valid,
    ).toBe(false);
  });
});
