import ExcelJS from "exceljs";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validateCheck } from "../../src/core/validationEngine";
import {
  CODE_LIST_DEFINITIONS,
  clientRows,
  getCodeListDefinition,
  parseListSheetTitle,
  validateCodeListRows,
} from "../../src/referenceLists/codeListRegistry";
import {
  checkListPattern,
  hasNestedUnboundedQuantifier,
  MAX_LIST_PATTERN_LENGTH,
  testListPattern,
} from "../../src/referenceLists/listPatterns";
import {
  checkEntityIdFormat,
  checkRegistrationEntityId,
  getEntityIdAvailability,
  isOtherValidationAuthorityOnly,
  isPlaceholderValue,
  toValidatorReferenceLists,
  type IntakeListSnapshot,
} from "../../src/referenceLists/referenceRules";
import { localDqcRules } from "../../src/rules/localRules";

const WORKBOOK = new URL(
  "../../references/2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
  import.meta.url,
);

describe("list registry", () => {
  it("has unique names, keys made of defined columns, and owners GLEIF or TNV", () => {
    const names = new Set<string>();
    for (const definition of CODE_LIST_DEFINITIONS) {
      expect(names.has(definition.name)).toBe(false);
      names.add(definition.name);
      const columns = definition.columns.map((column) => column.name);
      for (const key of definition.key) expect(columns).toContain(key);
      expect(["GLEIF", "TNV"]).toContain(definition.owner);
    }
    for (const name of [
      "POSTAL_CODES",
      "REGION_CODE_HELPER",
      "ISO_3166_2",
      "RA_FORMATS",
      "RA_NO_ENTITY_ID",
      "PLACEHOLDERS",
      "INELIGIBLE_RA_FORMATS",
      "ELF_ENTITY_ID_REGEX",
      "LANGUAGE_CHARACTERS",
      "REGIONAL_LANGUAGES",
      "RA_LIST",
      "ELF_LIST",
      "OTHER_VALIDATION_AUTHORITY_ONLY",
    ]) {
      expect(getCodeListDefinition(name)?.mandatory).toBe(true);
    }
    for (const name of [
      "CHECK_DIGIT_REGISTERS",
      "ADDRESS_LANGUAGE_BY_COUNTRY",
      "REGION_LEVELS",
      "RA_INPUT_MASKS",
      "POSTAL_CODE_EXAMPLES",
      "TRANSLITERATION_OVERRIDES",
      "INTAKE_SEVERITY",
    ]) {
      expect(getCodeListDefinition(name)?.owner).toBe("TNV");
    }
    expect(getCodeListDefinition("__proto__")).toBeUndefined();
    expect(getCodeListDefinition(undefined)).toBeUndefined();
  });

  it("reads list names and versions from sheet titles, including 'v.' and unknown sheets", () => {
    expect(parseListSheetTitle("Postal Codes v1.5.3")).toEqual({
      name: "POSTAL_CODES",
      version: "1.5.3",
    });
    expect(parseListSheetTitle("ELF Entity ID Regex v.1.0.0")).toEqual({
      name: "ELF_ENTITY_ID_REGEX",
      version: "1.0.0",
    });
    expect(parseListSheetTitle("OVA Only v1.0.0")).toEqual({
      name: "OTHER_VALIDATION_AUTHORITY_ONLY",
      version: "1.0.0",
    });
    expect(parseListSheetTitle("RA No Entity ID v1.2.10")).toEqual({
      name: "RA_NO_ENTITY_ID",
      version: "1.2.10",
    });
    expect(parseListSheetTitle("Overview")).toBeUndefined();
    expect(parseListSheetTitle("Check Specification")).toBeUndefined();
    expect(parseListSheetTitle("Postal Codes")).toBeUndefined();
    expect(parseListSheetTitle("Unknown List v1.0.0")).toBeUndefined();
  });
});

describe("row validation", () => {
  it("accepts valid rows and keeps leading zeros, Unicode and backslashes", () => {
    const result = validateCodeListRows("POSTAL_CODES", [
      { country_code: "NL", regex: "^\\d{4}\\s?[A-Z]{2}$" },
      { country_code: "ES", regex: "^0\\d{4}$" },
    ]);
    expect(result.valid).toBe(true);
    expect(result.rows[0]?.["regex"]).toBe("^\\d{4}\\s?[A-Z]{2}$");
    const placeholders = validateCodeListRows("PLACEHOLDERS", [
      { Placeholders: "000", Applicable_for_OtherLegalForm: "yes" },
      { Placeholders: "ALTRO ENTE CON PERSONALITÀ", Applicable_for_OtherLegalForm: "no" },
    ]);
    expect(placeholders.rows.map((row) => row["Placeholders"])).toEqual([
      "000",
      "ALTRO ENTE CON PERSONALITÀ",
    ]);
  });

  it("reports the row, column and code of every problem", () => {
    const result = validateCodeListRows("RA_FORMATS", [
      { registration_authority: "RA00001", regex: "\\d+" },
      { registration_authority: "RA000002", regex: "([" },
      { registration_authority: "RA000003", regex: "(a+)+" },
      { registration_authority: "RA000003", regex: "\\d" },
      { registration_authority: "RA000002", regex: "([" },
      { registration_authority: "RA000004", regex: "\\d", extra: "x" },
      { registration_authority: "RA000005" },
    ]);
    expect(result.valid).toBe(false);
    expect(result.rows).toEqual([]);
    const codes = result.issues.map((issue) => `${issue.row}:${issue.column}:${issue.code}`);
    expect(codes).toEqual([
      "1:registration_authority:INVALID_VALUE",
      "2:regex:INVALID_REGEX",
      "3:regex:UNSAFE_REGEX",
      "4:registration_authority:DUPLICATE_KEY",
      "5:regex:INVALID_REGEX",
      "6:extra:UNKNOWN_COLUMN",
      "7:regex:REQUIRED_VALUE",
    ]);
  });

  it("keeps one copy of an exact duplicate row with a warning; different values fail", () => {
    const copy = validateCodeListRows("ELF_SOLE_PROPRIETORSHIP", [
      { ELFCode: "CZPI", is_sole_proprietorship: "no" },
      { ELFCode: "CZPI", is_sole_proprietorship: "no" },
    ]);
    expect(copy.valid).toBe(true);
    expect(copy.rows).toHaveLength(1);
    expect(copy.warnings[0]).toMatchObject({ row: 2, code: "DUPLICATE_ROW" });
    const conflict = validateCodeListRows("ELF_SOLE_PROPRIETORSHIP", [
      { ELFCode: "CZPI", is_sole_proprietorship: "no" },
      { ELFCode: "CZPI", is_sole_proprietorship: "yes" },
    ]);
    expect(conflict.issues[0]).toMatchObject({ row: 2, code: "DUPLICATE_KEY" });
  });

  it("applies the empty-list policy and the row limit", () => {
    expect(validateCodeListRows("POSTAL_CODES", []).issues[0]?.code).toBe("EMPTY_LIST");
    expect(validateCodeListRows("OTHER_VALIDATION_AUTHORITY_ONLY", []).valid).toBe(true);
    const tooMany = Array.from({ length: 1001 }, (_, i) => ({
      country_code: "NL",
      regex: String(i),
    }));
    expect(validateCodeListRows("POSTAL_CODES", tooMany).issues[0]?.code).toBe("TOO_MANY_ROWS");
    expect(validateCodeListRows("NOT_A_LIST", []).valid).toBe(false);
  });

  it("checks country, RA, ELF, language and enum values", () => {
    expect(
      validateCodeListRows("POSTAL_CODES", [{ country_code: "nl", regex: "1" }]).issues[0]?.code,
    ).toBe("INVALID_VALUE");
    expect(
      validateCodeListRows("RA_NO_ENTITY_ID", [
        { RA_Code: "RA000001", EntityID_available: "always" },
      ]).issues[0]?.code,
    ).toBe("INVALID_VALUE");
    expect(
      validateCodeListRows("ELF_RA", [{ elf_code: "abc1", registration_authority: "RA000001" }])
        .issues[0]?.column,
    ).toBe("elf_code");
    expect(
      validateCodeListRows("REGIONAL_LANGUAGES", [
        { jurisdiction: "RU", language_alpha_3_code: "BAK" },
      ]).valid,
    ).toBe(false);
    expect(
      validateCodeListRows("LANGUAGE_CHARACTERS", [
        { lang: "x", lang_code: "af", lang_range: "a", unicode_range: "0041-005A, 00C1" },
        // DQC F6: a usable list must have the punctuation row (tested on its own in intakeF6).
        { lang: "Punctuation", lang_code: "punct", lang_range: "&", unicode_range: "0020-0040" },
      ]).valid,
    ).toBe(true);
    expect(
      validateCodeListRows("LANGUAGE_CHARACTERS", [
        { lang: "x", lang_code: "af", lang_range: "a", unicode_range: "A-Z" },
      ]).valid,
    ).toBe(false);
  });

  it("refuses objects that are not plain rows and does not read prototype keys", () => {
    const polluted = JSON.parse('{"__proto__": {"x": 1}, "country_code": "NL", "regex": "1"}');
    const result = validateCodeListRows("POSTAL_CODES", [polluted, ["NL", "1"], null]);
    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain("INVALID_SCHEMA");
    expect(({} as Record<string, unknown>)["x"]).toBeUndefined();
  });

  it("checks ISO 3166-2 parents: same list and country, no loops", () => {
    const base = { name: "n" };
    expect(
      validateCodeListRows("ISO_3166_2", [
        { ...base, code: "FR-IDF", country_code: "FR" },
        { ...base, code: "FR-75", country_code: "FR", parent_code: "FR-IDF" },
      ]).valid,
    ).toBe(true);
    expect(
      validateCodeListRows("ISO_3166_2", [
        { ...base, code: "FR-75", country_code: "FR", parent_code: "FR-XX" },
      ]).issues[0]?.code,
    ).toBe("INVALID_REFERENCE");
    expect(
      validateCodeListRows("ISO_3166_2", [
        { ...base, code: "FR-A", country_code: "FR", parent_code: "FR-B" },
        { ...base, code: "FR-B", country_code: "FR", parent_code: "FR-A" },
      ]).issues.some((issue) => issue.message.includes("loop")),
    ).toBe(true);
  });

  it("sends Language Characters to browsers without the expanded characters", () => {
    const definition = getCodeListDefinition("LANGUAGE_CHARACTERS");
    if (!definition) throw new Error("LANGUAGE_CHARACTERS is not defined");
    const rows = [
      { lang: "Afrikaans", lang_code: "af", lang_range: "ABC", unicode_range: "0041-0043" },
    ];
    expect(clientRows(definition, rows)).toEqual([
      { lang: "Afrikaans", lang_code: "af", unicode_range: "0041-0043" },
    ]);
    const staffOnly = getCodeListDefinition("RA_LIST");
    if (!staffOnly) throw new Error("RA_LIST is not defined");
    expect(clientRows(staffOnly, [])).toBeUndefined();
  });
});

describe("list patterns", () => {
  it("compiles as a full match without the unicode flag", () => {
    const check = checkListPattern("\\d{4}");
    expect(check.ok && check.regex.test("1234")).toBe(true);
    expect(check.ok && check.regex.test("12345")).toBe(false);
    const lt = checkListPattern("^(LT\\-)?(\\d{5})$");
    expect(lt.ok && lt.regex.test("LT-12345")).toBe(true);
    const alternation = checkListPattern("^(\\d{3})$|^([A-Z]{2})$");
    expect(alternation.ok && alternation.regex.test("AB")).toBe(true);
    expect(alternation.ok && alternation.regex.test("AB1")).toBe(false);
    const unicode = checkListPattern("^([A-ZÑ\\&]{3,4})$");
    expect(unicode.ok && unicode.regex.test("AÑB")).toBe(true);
  });

  it("refuses invalid, too long, unsupported and slow patterns", () => {
    expect(checkListPattern("(")).toMatchObject({ ok: false, code: "PATTERN_INVALID" });
    expect(checkListPattern("\\")).toMatchObject({ ok: false, code: "PATTERN_INVALID" });
    expect(checkListPattern("a".repeat(MAX_LIST_PATTERN_LENGTH + 1))).toMatchObject({
      code: "PATTERN_TOO_LONG",
    });
    expect(checkListPattern("(a)\\1")).toMatchObject({ code: "PATTERN_UNSUPPORTED" });
    expect(checkListPattern("a(?=b)")).toMatchObject({ code: "PATTERN_UNSUPPORTED" });
    for (const slow of [
      "(a+)+",
      "(a*)*",
      "([A-Z]+\\s?)+$",
      "((ab)+c)*",
      "(a{2,})+",
      "(\\d+){2,}",
    ]) {
      expect(checkListPattern(slow)).toMatchObject({ ok: false, code: "PATTERN_UNSAFE" });
    }
    for (const fine of ["(\\d{3})+", "(a|b)+", "^(LT\\-)?(\\d{5})$", "[(]+", "\\(a+\\)+"]) {
      expect(hasNestedUnboundedQuantifier(fine)).toBe(false);
    }
  });

  it("never tests over-long values", () => {
    const check = checkListPattern("\\d+");
    if (!check.ok) throw new Error("expected a pattern");
    expect(testListPattern(check.regex, "1".repeat(300))).toBeUndefined();
  });
});

const snapshot: IntakeListSnapshot = {
  revision: 4,
  lists: {
    RA_NO_ENTITY_ID: {
      version: "1.3.0",
      rows: [
        { RA_Code: "RA000397", EntityID_available: "never" },
        { RA_Code: "RA000500", EntityID_available: "sometimes" },
      ],
    },
    PLACEHOLDERS: {
      version: "1.4.0",
      rows: [
        { Placeholders: "000", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "NOT APPLICABLE", Applicable_for_OtherLegalForm: "no" },
      ],
    },
    RA_FORMATS: {
      version: "1.12.1",
      rows: [{ registration_authority: "RA000754", regex: "^[0-9A-Z]{15}$" }],
    },
    OTHER_VALIDATION_AUTHORITY_ONLY: { version: "1.0.0", rows: [] },
  },
};

describe("entity ID rules from the active lists", () => {
  it("reads availability from RA No Entity ID; unlisted codes always have an ID", () => {
    expect(getEntityIdAvailability(snapshot, "RA000397")).toBe("never");
    expect(getEntityIdAvailability(snapshot, "RA000500")).toBe("sometimes");
    expect(getEntityIdAvailability(snapshot, "RA000754")).toBe("always");
    expect(getEntityIdAvailability({ revision: 1, lists: {} }, "RA000754")).toBeUndefined();
  });

  it("applies placeholders per field", () => {
    expect(isPlaceholderValue(snapshot, " not   applicable ", "registrationEntityId")).toBe(true);
    expect(isPlaceholderValue(snapshot, "not applicable", "otherLegalForm")).toBe(false);
    expect(isPlaceholderValue(snapshot, "000", "otherLegalForm")).toBe(true);
    expect(isPlaceholderValue(undefined, "000", "otherLegalForm")).toBeUndefined();
  });

  it("checks the RA format from RA Formats", () => {
    expect(checkEntityIdFormat(snapshot, "RA000754", "27AAPFU0939F1ZV")).toBe("PASS");
    expect(checkEntityIdFormat(snapshot, "RA000754", "27AAPFU0939F1Z")).toBe("FAIL");
    expect(checkEntityIdFormat(snapshot, "RA000001", "anything")).toBe("NOT_APPLICABLE");
    expect(checkEntityIdFormat({ revision: 1, lists: {} }, "RA000754", "x")).toBe("NOT_EVALUATED");
  });

  it("combines the rules like the form did", () => {
    expect(checkRegistrationEntityId(snapshot, "RA999999", "x").status).toBe("NOT_APPLICABLE");
    expect(checkRegistrationEntityId(snapshot, "RA888888", "").problem).toBe("REQUIRED");
    expect(checkRegistrationEntityId(snapshot, "RA000397", "123").problem).toBe("MUST_BE_EMPTY");
    expect(checkRegistrationEntityId(snapshot, "RA000397", "").status).toBe("PASS");
    expect(checkRegistrationEntityId(snapshot, "RA000500", "").status).toBe("NOT_APPLICABLE");
    expect(checkRegistrationEntityId(snapshot, "RA000001", " ").problem).toBe("REQUIRED");
    expect(checkRegistrationEntityId(snapshot, "RA000001", "000").problem).toBe("PLACEHOLDER");
    expect(checkRegistrationEntityId(snapshot, "RA000001", "--").problem).toBe("PUNCTUATION_ONLY");
    expect(checkRegistrationEntityId(snapshot, "RA000754", "short").problem).toBe("FORMAT");
    const pass = checkRegistrationEntityId(snapshot, "RA000754", "27AAPFU0939F1ZV");
    expect(pass).toMatchObject({
      status: "PASS",
      listVersions: { RA_NO_ENTITY_ID: "1.3.0", RA_FORMATS: "1.12.1" },
    });
  });

  it("never passes when a list is missing", () => {
    expect(checkRegistrationEntityId({ revision: 1, lists: {} }, "RA000001", "ABC").status).toBe(
      "NOT_EVALUATED",
    );
    expect(isOtherValidationAuthorityOnly(snapshot, "RA000372")).toBe(false);
    expect(isOtherValidationAuthorityOnly({ revision: 1, lists: {} }, "RA000372")).toBeUndefined();
  });

  it("a new list version changes the result without a code change", () => {
    const changed: IntakeListSnapshot = {
      ...snapshot,
      lists: { ...snapshot.lists, RA_NO_ENTITY_ID: { version: "9.9.9", rows: [] } },
    };
    expect(checkRegistrationEntityId(snapshot, "RA000397", "123").problem).toBe("MUST_BE_EMPTY");
    expect(checkRegistrationEntityId(changed, "RA000397", "123").problem).toBeUndefined();
  });
});

describe("postal codes through the snapshot adapter", () => {
  const registry = new RuleRegistry(localDqcRules);
  const record = {
    registrationStatus: "ISSUED",
    legalAddress: { country: "NL", postalCode: "3054" },
  };
  const run = (rows: { country_code: string; regex: string }[], version = "1.5.3") =>
    validateCheck(
      "C000402",
      record,
      {
        workflow: "REGISTRATION",
        stage: "PRE_CHECK",
        now: new Date("2026-12-17T00:00:00Z"),
        referenceLists: toValidatorReferenceLists({
          revision: 1,
          lists: { POSTAL_CODES: { version, rows } },
        }),
      },
      registry,
      "3.2.3",
    ).checkResults[0]?.status;

  it("follows the active list: NL ^\\d{4}[A-Z]{2}$ fails 3054, NL ^\\d{4}$ passes it", () => {
    expect(run([{ country_code: "NL", regex: "^\\d{4}[A-Z]{2}$" }])).toBe("FAIL");
    expect(run([{ country_code: "NL", regex: "^\\d{4}$" }])).toBe("PASS");
  });

  it("evaluates patterns that the unicode mode refused (LT, LV)", () => {
    const lt = validateCheck(
      "C000402",
      { registrationStatus: "ISSUED", legalAddress: { country: "LT", postalCode: "LT-12345" } },
      {
        workflow: "REGISTRATION",
        stage: "PRE_CHECK",
        now: new Date("2026-12-17T00:00:00Z"),
        referenceLists: {
          "Postal Codes": {
            version: "1.5.3",
            data: [{ country_code: "LT", regex: "^(LT\\-)?(\\d{5})$" }],
          },
        },
      },
      registry,
      "3.2.3",
    );
    expect(lt.checkResults[0]?.status).toBe("PASS");
  });
});

describe.runIf(existsSync(WORKBOOK))("the v1.16 workbook", () => {
  it("every list sheet validates and every pattern is accepted", async () => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(WORKBOOK.pathname);
    const counts: Record<string, number> = {};
    for (const sheet of workbook.worksheets) {
      const parsed = parseListSheetTitle(sheet.getCell("B2").text);
      if (!parsed) continue;
      const header: string[] = [];
      sheet.getRow(6).eachCell((cell, column) => (header[column] = cell.text));
      const rows: Record<string, string>[] = [];
      sheet.eachRow((row, number) => {
        if (number < 7) return;
        const item: Record<string, string> = {};
        let any = false;
        header.forEach((name, column) => {
          if (!name) return;
          item[name] = row.getCell(column).text;
          if (item[name]) any = true;
        });
        if (any) rows.push(item);
      });
      const result = validateCodeListRows(parsed.name, rows);
      expect(result.issues, `${sheet.name}: ${JSON.stringify(result.issues.slice(0, 3))}`).toEqual(
        [],
      );
      counts[sheet.name] = result.rows.length;
    }
    expect(counts).toMatchObject({
      "Postal Codes v1.4.2": 165,
      "Postal Codes v1.5.3": 192,
      "RA Formats v1.9.17": 345,
      "RA Formats v1.12.1": 399,
      "RA No Entity ID v1.2.10": 79,
      "RA No Entity ID v1.3.0": 79,
      "Placeholders v1.2.0": 51,
      "Placeholders v1.4.0": 60,
      "OVA Only v1.0.0": 5,
      "Language Characters v2.8.2": 97,
      "ELF Sole Proprietorship v3.3.0": 376,
      "RA Funds v1.7.0": 340,
      "City Names v1.3.4": 61610,
    });
  }, 60_000);
});
