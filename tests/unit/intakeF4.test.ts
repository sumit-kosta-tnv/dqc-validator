// DQC v3.6 F4: L-01 (free legal form text that is a listed legal form) and L-03 (legal form that
// fits a UK or Indian register number). Register numbers are synthetic; they are not claimed to be
// real registrations.
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  evaluateBatch,
  evaluateEntity,
  findListedLegalForm,
  foldLegalForm,
  getAllowedLegalFormsForEntityId,
  gleifLegalFormCheckApplicability,
  legalFormGuidance,
  legalFormIndex,
  listIntakeRules,
  parseAbbreviations,
  validateCodeListRows,
  type CanonicalEntityPayload,
  type IntakeContext,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const lists = INTAKE_GOLDEN_LISTS;
const client = INTAKE_GOLDEN_CONTEXT;

type Rows = Record<string, string>[];
function withLists(changes: Record<string, { version: string; rows: Rows } | undefined>) {
  const next = Object.fromEntries(
    Object.entries({ ...lists.lists, ...changes }).filter(([, value]) => value !== undefined),
  );
  return { revision: lists.revision, lists: next } as IntakeListSnapshot;
}
const run = (
  payload: CanonicalEntityPayload,
  snapshot: IntakeListSnapshot = lists,
  context: IntakeContext = client,
) => evaluateEntity(payload, snapshot, context);
const ruleFindings = (result: ReturnType<typeof run>, rule: string) =>
  result.findings.filter((item) => item.rule === rule);

const german = (elf: string, other: string, extra: Partial<CanonicalEntityPayload> = {}) => ({
  ...valid,
  legalJurisdiction: "DE",
  entityLegalFormCode: elf,
  otherEntityLegalFormName: other,
  ...extra,
});

// --------------------------------------------------------------------------------------- L-01

describe("L-01 LEGAL_FORM_TEXT_IS_LISTED (C000283)", () => {
  it.each([
    ["8888", "GmbH", "LOCAL_ABBREVIATION", "2HBR"],
    ["8888", "gmbh", "LOCAL_ABBREVIATION", "2HBR"],
    ["9999", "G.M.B.H.", "LOCAL_ABBREVIATION", "2HBR"],
    ["9999", "2HBR", "ELF_CODE", "2HBR"],
    ["8888", "2-hbr", "ELF_CODE", "2HBR"],
    ["8888", "Gesellschaft mit beschränkter Haftung", "LOCAL_NAME", "2HBR"],
    ["8888", "  GESELLSCHAFT MIT BESCHRANKTER HAFTUNG ", "LOCAL_NAME", "2HBR"],
    ["8888", "Gesellschaft mit beschra\u0308nkter Haftung", "LOCAL_NAME", "2HBR"],
  ])("DE %s with %j is refused (%s, offers %s)", (elf, other, matchType, code) => {
    const findings = ruleFindings(run(german(elf, other)), "LEGAL_FORM_TEXT_IS_LISTED");
    expect(findings).toHaveLength(1);
    expect(findings[0]?.severity).toBe("HARD");
    expect(findings[0]?.checks).toEqual(["C000283"]);
    expect(findings[0]?.params).toMatchObject({ matchType, code, country: "DE" });
    expect(findings[0]?.messageKey).toBe("intake.legalForm.textIsListed");
    // The fix is another field: no suggestion text is written into the free text.
    expect(findings[0]?.suggestion).toBeUndefined();
  });

  it.each(["8888", "9999", " 8 888 "])(
    "the text %j is refused as a code, with nothing offered",
    (other) => {
      const findings = ruleFindings(run(german("8888", other)), "LEGAL_FORM_TEXT_IS_LISTED");
      expect(findings[0]?.params).toMatchObject({ matchType: "SPECIAL_CODE", codes: "" });
      expect(findings[0]?.messageKey).toBe("intake.legalForm.textIsCode");
    },
  );

  it("a specific ELF with any text is refused once, by the existing L-02 rule", () => {
    const result = run(german("2HBR", "GmbH"));
    expect(result.hard.map((item) => item.rule)).toContain("LEGAL_FORM_TEXT_NOT_EXPECTED");
    expect(ruleFindings(result, "LEGAL_FORM_TEXT_IS_LISTED")).toEqual([]);
    expect(ruleFindings(run(german("2HBR", "")), "LEGAL_FORM_TEXT_NOT_EXPECTED")).toEqual([]);
  });

  it("whole values only: a longer real name that contains an abbreviation passes", () => {
    for (const other of [
      "GmbH & Co. Familienstiftung",
      "Verein AG Freunde",
      "Nicht-GmbH-Vereinigung",
    ])
      expect(ruleFindings(run(german("8888", other)), "LEGAL_FORM_TEXT_IS_LISTED"), other).toEqual(
        [],
      );
  });

  it("the stored text is never changed by the comparison", () => {
    const payload = german("8888", " g.m.b.h. ");
    const result = run(payload);
    expect(payload.otherEntityLegalFormName).toBe(" g.m.b.h. ");
    expect(ruleFindings(result, "LEGAL_FORM_TEXT_IS_LISTED")[0]?.value).toBe(" g.m.b.h. ");
  });

  it("transliterated names and abbreviations of the jurisdiction are matched too", () => {
    const greek = (other: string) => ({ ...german("8888", other), legalJurisdiction: "GR" });
    for (const [other, matchType] of [
      ["Ανώνυμη Εταιρεία Συνθετική", "LOCAL_NAME"],
      ["anonymi etaireia synthetiki", "TRANSLITERATED_NAME"],
      ["ΑΕΣ", "LOCAL_ABBREVIATION"],
      ["A.E.S.", "TRANSLITERATED_ABBREVIATION"],
    ] as const)
      expect(
        ruleFindings(run(greek(other)), "LEGAL_FORM_TEXT_IS_LISTED")[0]?.params,
        other,
      ).toMatchObject({
        matchType,
        code: "T0G1",
      });
  });

  it("abbreviation mode exact: only the exact abbreviation; names and codes stay folded", () => {
    const exact = { ...client, evidence: { legalFormAbbreviationMode: "exact" } };
    const find = (other: string) =>
      ruleFindings(run(german("8888", other), lists, exact), "LEGAL_FORM_TEXT_IS_LISTED");
    expect(find("GmbH")[0]?.params?.["matchType"]).toBe("LOCAL_ABBREVIATION");
    expect(find("gmbh")).toEqual([]);
    expect(find("G.M.B.H.")).toEqual([]);
    expect(find("gesellschaft mit beschränkter haftung")[0]?.params?.["matchType"]).toBe(
      "LOCAL_NAME",
    );
    expect(find("2hbr")[0]?.params?.["matchType"]).toBe("ELF_CODE");
  });

  it("an unknown or broken mode setting counts as folded (never relaxes the rule)", () => {
    for (const mode of ["EXACT", "", 1, null, "relaxed"]) {
      const context = { ...client, evidence: { legalFormAbbreviationMode: mode } };
      expect(
        ruleFindings(run(german("8888", "gmbh"), lists, context), "LEGAL_FORM_TEXT_IS_LISTED"),
        String(mode),
      ).toHaveLength(1);
    }
  });

  it("scope: the legal jurisdiction and its country only; never another subdivision or the address country", () => {
    const us = (jurisdiction: string, other: string) => ({
      ...german("8888", other),
      legalJurisdiction: jurisdiction,
    });
    const listed = (payload: CanonicalEntityPayload) =>
      ruleFindings(run(payload), "LEGAL_FORM_TEXT_IS_LISTED").length;
    expect(listed(us("US-DE", "Synthetic Delaware Trust"))).toBe(1);
    expect(listed(us("US-DE", "Synthetic Country Corporation"))).toBe(1);
    expect(listed(us("US-DE", "Synthetic California Company"))).toBe(0);
    expect(listed(us("US", "Synthetic Delaware Trust"))).toBe(0);
    expect(
      listed({
        ...german("8888", "Besloten Vennootschap"),
        legalAddress: { ...valid.legalAddress, country: "NL" },
      }),
    ).toBe(0);
  });

  it("a retired legal form name is not matched; its code is still refused as text, without an offer", () => {
    expect(
      ruleFindings(run(german("8888", "Synthetische Altform")), "LEGAL_FORM_TEXT_IS_LISTED"),
    ).toEqual([]);
    const code = ruleFindings(run(german("8888", "T0D1")), "LEGAL_FORM_TEXT_IS_LISTED");
    expect(code[0]?.params).toMatchObject({ matchType: "ELF_CODE", codes: "" });
    expect(code[0]?.messageKey).toBe("intake.legalForm.textIsCode");
    // A code of another jurisdiction: refused, nothing offered (C000283 checks every code).
    expect(
      ruleFindings(run(german("8888", "Z0EY")), "LEGAL_FORM_TEXT_IS_LISTED")[0]?.params?.["codes"],
    ).toBe("");
  });

  it("an abbreviation of two legal forms returns both and offers neither", () => {
    const shared = withLists({
      ELF_LIST: {
        version: "t-2",
        rows: [
          ...(lists.lists["ELF_LIST"]?.rows as Rows),
          {
            ELF_id: "99",
            ELF_code: "T0D2",
            country: "DE",
            "Country sub-division code (ISO 3166-2)": "",
            entity_legal_form_name: "Synthetische GmbH-Variante",
            entity_legal_form_transliterated_name: "",
            "Abbreviations Local language": "GmbH",
            "Abbreviations transliterated": "",
            "ELF Status ACTV/INAC": "ACTV",
          },
        ],
      },
    });
    const finding = ruleFindings(
      run(german("8888", "GmbH"), shared),
      "LEGAL_FORM_TEXT_IS_LISTED",
    )[0];
    expect(finding?.messageKey).toBe("intake.legalForm.multipleMatches");
    expect(finding?.params).toMatchObject({ codes: "2HBR, T0D2" });
    expect(finding?.params?.["code"]).toBeUndefined();
  });

  it("without ELF data the rule is not evaluated (never a pass)", () => {
    const result = run(german("8888", "GmbH"), withLists({ ELF_LIST: undefined }));
    expect(result.unavailable.map((item) => item.rule)).toContain("LEGAL_FORM_TEXT_IS_LISTED");
  });

  it("browser: the rows loaded for the jurisdiction are used; stale rows of another jurisdiction are not", () => {
    const browser = withLists({ ELF_LIST: undefined });
    const rows = [
      {
        ELF_code: "2HBR",
        jurisdiction_code: "DE",
        elf_code_status: "ACTV",
        isEnabled: true,
        entity_legal_form_name: "Gesellschaft mit beschränkter Haftung",
        abbreviations_local_language: "GmbH",
      },
    ];
    const withRows = (jurisdiction: string) => ({
      ...client,
      evidence: { legalForms: { jurisdiction, rows } },
    });
    expect(
      ruleFindings(
        run(german("8888", "gmbh"), browser, withRows("DE")),
        "LEGAL_FORM_TEXT_IS_LISTED",
      ),
    ).toHaveLength(1);
    expect(
      run(german("8888", "gmbh"), browser, withRows("AT")).unavailable.map((item) => item.rule),
    ).toContain("LEGAL_FORM_TEXT_IS_LISTED");
    // A code-like text not among the loaded rows: only the server, with the full list, decides.
    expect(
      run(german("8888", "ZZ99"), browser, withRows("DE")).unavailable.map((item) => item.rule),
    ).toContain("LEGAL_FORM_TEXT_IS_LISTED");
    // The full list says ZZ99 is no ELF code: not refused for looking like one.
    expect(ruleFindings(run(german("8888", "ZZ99")), "LEGAL_FORM_TEXT_IS_LISTED")).toEqual([]);
  });

  it("L-02 still runs next to L-01", () => {
    expect(run(german("8888", "")).hard.map((item) => item.rule)).toContain(
      "LEGAL_FORM_OTHER_NAME_REQUIRED",
    );
    expect(run(german("9999", "N/A")).hard.map((item) => item.rule)).toContain(
      "LEGAL_FORM_OTHER_NAME_PLACEHOLDER",
    );
    const trust = run({ ...german("8888", "Trust"), legalName: "Trust" });
    expect(trust.hard.map((item) => item.rule)).not.toContain("LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME");
    expect(
      run(german("8888", "Verein")).hard.filter((item) => item.path === "otherEntityLegalFormName"),
    ).toEqual([]);
  });
});

describe("L-01 helpers", () => {
  it("fold: case, spaces, punctuation and accents; composed and decomposed alike", () => {
    expect(foldLegalForm(" G.m.b.H. ")).toBe("GMBH");
    expect(foldLegalForm("beschränkt")).toBe(foldLegalForm("beschra\u0308nkt"));
    expect(foldLegalForm("Société")).toBe("SOCIETE");
    expect(foldLegalForm("Ανώνυμη")).toBe("ΑΝΩΝΥΜΗ");
    expect(foldLegalForm(42)).toBe("");
  });

  it("abbreviations are split on ';' and empty entries are ignored", () => {
    expect(parseAbbreviations("GmbH;GesmbH")).toEqual(["GmbH", "GesmbH"]);
    expect(parseAbbreviations(" ;GmbH;; ;")).toEqual(["GmbH"]);
    expect(parseAbbreviations(undefined)).toEqual([]);
    const index = legalFormIndex(
      [
        {
          ELF_code: "T0X1",
          country: "AT",
          entity_legal_form_name: "Synthetic",
          "Abbreviations Local language": "GmbH;GesmbH",
          "ELF Status ACTV/INAC": "ACTV",
        },
      ],
      true,
    );
    expect(findListedLegalForm("GmbH;GesmbH", "AT", index)).toEqual({ status: "NO_MATCH" });
    expect(findListedLegalForm("gesmbh", "AT", index)).toMatchObject({ status: "MATCH" });
  });

  it("very long input is bounded", () => {
    const index = legalFormIndex(lists.lists["ELF_LIST"]?.rows as Rows, true);
    const started = Date.now();
    expect(findListedLegalForm("G".repeat(100000), "DE", index).status).toBe("NO_MATCH");
    expect(Date.now() - started).toBeLessThan(200);
  });
});

// --------------------------------------------------------------------------------------- L-03

// The 17 rows of "ELF Entity ID Regex v.1.0.0" in workbook v1.16, copied for this test only (the
// test folder is not published). The workbook test below checks the copy.
const WORKBOOK_ROWS: Rows = [
  ["0", "GB", "^(SE\\d{6}$)", "468Q", "United Kingdom Societas"],
  ["1", "GB", "^(LP|NL|SL)\\d{6}$", "4HTX", "Private Fund Limited Partnership"],
  ["2", "GB", "^(CE)\\d{6}$", "7T8N", "Charitable Incorporated Organisation"],
  ["3", "GB", "^(AC|NA|SA)\\d{6}$", "8CF0", "Assurance Company"],
  ["4", "GB", "^(RC|NR|SR)\\d{6}$", "9B78", "Royal Charter Company"],
  ["5", "GB", "^(LP|NL|SL)\\d{6}$", "ID30", "Limited Partnership"],
  ["6", "GB", "^(SG\\d{6})$", "NBTW", "Scottish Partnership"],
  ["7", "GB", "^(ZC|SZ|NZ)\\d{6}$", "Q0M5", "Unregistered Company"],
  ["8", "GB", "^(CS\\d{6})$", "STX7", "Scottish Charitable Incorporated Organisation"],
  ["9", "GB", "^(PC)\\d{6}$", "TT2H", "Protected Cell Company"],
  ["10", "GB", "^(IC|SI)\\d{6}$", "VV0W", "Investment Company with Variable Capital"],
  ["11", "GB", "^(GE|GN|GS)\\d{6}$", "VYF8", "United Kingdom Economic Interest Grouping"],
  ["12", "GB", "^(RS|SP)\\d{6}$", "XLZV", "Registered Society"],
  ["13", "GB", "^(OC|SO|NC)\\d{6}$", "Z0EY", "Limited Liability Partnership"],
  [
    "14",
    "IN",
    "^([0-9]{2}[A-Z]{3}P[A-Z][0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])$",
    "4QIE",
    "Sole Proprietorship",
  ],
  [
    "15",
    "IN",
    "^([0-9]{2}[A-Z]{3}G[A-Z][0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])$",
    "70GJ",
    "Government Organization",
  ],
  ["16", "IN", "^([0-9]{2}[A-Z]{3}T[A-Z][0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])$", "W9FI", "Trust"],
].map(([ID, country_code, regex_pattern, elf, description]) => ({
  ID: ID as string,
  country_code: country_code as string,
  regex_pattern: regex_pattern as string,
  elf: elf as string,
  description: description as string,
}));
const full = withLists({ ELF_ENTITY_ID_REGEX: { version: "1.0.0", rows: WORKBOOK_ROWS } });
const allowed = (jurisdiction: string, number: string, snapshot = full) =>
  getAllowedLegalFormsForEntityId(jurisdiction, number, snapshot);

describe("L-03 allowed legal forms (all 17 workbook rows)", () => {
  it("the 17 rows stage as one list; rows with the same pattern are both kept", () => {
    expect(validateCodeListRows("ELF_ENTITY_ID_REGEX", WORKBOOK_ROWS).issues).toEqual([]);
    expect(validateCodeListRows("ELF_ENTITY_ID_REGEX", WORKBOOK_ROWS).rows).toHaveLength(17);
  });

  it.each([
    ["SE123456", "468Q"],
    ["LP123456", "4HTX, ID30"],
    ["NL123456", "4HTX, ID30"],
    ["SL012345", "4HTX, ID30"],
    ["CE123456", "7T8N"],
    ["AC123456", "8CF0"],
    ["NA123456", "8CF0"],
    ["SA123456", "8CF0"],
    ["RC123456", "9B78"],
    ["NR123456", "9B78"],
    ["SR123456", "9B78"],
    ["SG123456", "NBTW"],
    ["ZC123456", "Q0M5"],
    ["SZ123456", "Q0M5"],
    ["NZ123456", "Q0M5"],
    ["CS123456", "STX7"],
    ["PC123456", "TT2H"],
    ["IC123456", "VV0W"],
    ["SI123456", "VV0W"],
    ["GE123456", "VYF8"],
    ["GN123456", "VYF8"],
    ["GS123456", "VYF8"],
    ["RS123456", "XLZV"],
    ["SP123456", "XLZV"],
    ["OC123456", "Z0EY"],
    ["SO123456", "Z0EY"],
    ["NC123456", "Z0EY"],
  ])("GB %s -> %s", (number, codes) => {
    for (const jurisdiction of ["GB", "GB-ENG", "GB-SCT", "gb-nir"]) {
      const result = allowed(jurisdiction, number);
      expect(result.status, jurisdiction).toBe("MATCH");
      expect(result.status === "MATCH" && result.codes.join(", ")).toBe(codes);
    }
  });

  it.each([
    ["27ABCPD1234E1Z5", "4QIE"],
    ["27ABCGD1234E1Z5", "70GJ"],
    ["27ABCTD1234E1Z5", "W9FI"],
  ])("IN %s -> %s (sixth character)", (number, code) => {
    for (const jurisdiction of ["IN", "IN-MH"]) {
      const result = allowed(jurisdiction, number);
      expect(result.status === "MATCH" && result.codes).toEqual([code]);
    }
  });

  it("the requirements example 27ABCDP1234E1Z5 (P in seventh place) matches no pattern", () => {
    expect(allowed("IN-MH", "27ABCDP1234E1Z5").status).toBe("NO_MATCH");
  });

  it.each([
    ["123456", "missing prefix"],
    ["XX123456", "unexpected prefix"],
    ["OC12345", "too few digits"],
    ["OC1234567", "too many digits"],
    ["OC123456A", "extra suffix"],
    ["AOC123456", "extra leading character"],
    ["OC123456\n", "trailing new line"],
    ["oc123456", "lower case (the value is not changed to match)"],
    ["OC١٢٣٤٥٦", "Arabic-Indic digits"],
    ["12345678", "plain company number"],
    [`OC${"1".repeat(5000)}`, "very long value"],
  ])("GB %j (%s) matches no pattern", (number) => {
    expect(allowed("GB", number).status).toBe("NO_MATCH");
  });

  it("missing input, other countries and a missing list are told apart", () => {
    expect(allowed("GB", "").status).toBe("MISSING_INPUT");
    expect(allowed("", "OC123456").status).toBe("MISSING_INPUT");
    expect(allowed("DE", "OC123456").status).toBe("NOT_IN_SCOPE");
    expect(allowed("FR", "27ABCPD1234E1Z5").status).toBe("NOT_IN_SCOPE");
    expect(allowed("GB", "OC123456", withLists({ ELF_ENTITY_ID_REGEX: undefined })).status).toBe(
      "UNAVAILABLE",
    );
    const broken = withLists({
      ELF_ENTITY_ID_REGEX: {
        version: "bad",
        rows: [
          { ID: "1", country_code: "GB", regex_pattern: "(a+)+$", elf: "Z0EY", description: "x" },
        ],
      },
    });
    expect(allowed("GB", "OC123456", broken).status).toBe("UNAVAILABLE");
  });

  it("staging refuses unsafe patterns and malformed ELF codes", () => {
    const row = {
      ID: "1",
      country_code: "GB",
      regex_pattern: "^(OC)\\d{6}$",
      elf: "Z0EY",
      description: "LLP",
    };
    expect(
      validateCodeListRows("ELF_ENTITY_ID_REGEX", [{ ...row, regex_pattern: "(a+)+$" }]).issues
        .length,
    ).toBeGreaterThan(0);
    expect(
      validateCodeListRows("ELF_ENTITY_ID_REGEX", [{ ...row, elf: "Z0E" }]).issues.length,
    ).toBeGreaterThan(0);
  });
});

describe("L-03 LEGAL_FORM_VS_ENTITY_ID (C000541)", () => {
  const uk = (number: string, elf: string, jurisdiction = "GB") => ({
    ...valid,
    legalJurisdiction: jurisdiction,
    registrationAuthorityId: "RA000585",
    registrationEntityId: number,
    entityLegalFormCode: elf,
  });
  const mismatch = (payload: CanonicalEntityPayload, snapshot = full) =>
    ruleFindings(run(payload, snapshot), "LEGAL_FORM_VS_ENTITY_ID");

  it.each([
    ["OC123456", "H0PO", "Z0EY", "GB"],
    ["SL012345", "H0PO", undefined, "GB"],
    ["27ABCPD1234E1Z5", "H0PO", "4QIE", "IN-MH"],
    ["27ABCGD1234E1Z5", "4QIE", "70GJ", "IN"],
    ["27ABCTD1234E1Z5", "70GJ", "W9FI", "IN"],
  ])("%s with %s is HARD", (number, elf, suggestion, jurisdiction) => {
    const finding = mismatch(uk(number, elf, jurisdiction))[0];
    expect(finding?.severity).toBe("HARD");
    expect(finding?.path).toBe("entityLegalFormCode");
    expect(finding?.checks).toEqual(["C000541"]);
    expect(finding?.suggestion).toBe(suggestion);
    expect(finding?.messageKey).toBe("intake.legalForm.entityIdMismatch");
  });

  it("fitting codes pass; both LP/NL/SL codes are accepted", () => {
    expect(mismatch(uk("OC123456", "Z0EY"))).toEqual([]);
    expect(mismatch(uk("SL012345", "4HTX"))).toEqual([]);
    expect(mismatch(uk("SL012345", "ID30"))).toEqual([]);
    expect(mismatch(uk("SL012345", "H0PO"))[0]?.params).toMatchObject({
      codes: "4HTX, ID30",
      currentElf: "H0PO",
    });
  });

  it("no pattern, another country, no ELF chosen: no L-03 finding", () => {
    expect(mismatch(uk("12345678", "H0PO"))).toEqual([]);
    expect(mismatch(uk("OC123456", "H0PO", "IE"))).toEqual([]);
    expect(mismatch(uk("OC123456", ""))).toEqual([]);
    expect(mismatch(uk("27ABCDP1234E1Z5", "H0PO", "IN"))).toEqual([]);
  });

  it("8888 is not one of the fitting codes", () => {
    expect(
      mismatch({ ...uk("OC123456", "8888"), otherEntityLegalFormName: "Partnership" }),
    ).toHaveLength(1);
  });

  it("uses the primary register number only, and the legal jurisdiction, not the address", () => {
    const viaVa = {
      ...uk("12345678", "H0PO"),
      validationAuthority: {
        registrationAuthorityId: "RA000585",
        registrationEntityId: "OC123456",
      },
    };
    expect(mismatch(viaVa)).toEqual([]);
    expect(
      mismatch({
        ...uk("OC123456", "H0PO", "DE"),
        legalAddress: { ...valid.legalAddress, country: "GB" },
      }),
    ).toEqual([]);
  });

  it("missing ELF_ENTITY_ID_REGEX: not evaluated (never a pass)", () => {
    expect(
      run(uk("OC123456", "H0PO"), withLists({ ELF_ENTITY_ID_REGEX: undefined })).unavailable.map(
        (item) => item.rule,
      ),
    ).toContain("LEGAL_FORM_VS_ENTITY_ID");
  });

  it("order: an E-08 ineligible number gets no L-03 finding; other rules still run", () => {
    const ineligibleRegex = withLists({
      ELF_ENTITY_ID_REGEX: {
        version: "t",
        rows: [
          {
            ID: "1",
            country_code: "US",
            regex_pattern: "^G\\d{11}$",
            elf: "T0U1",
            description: "x",
          },
        ],
      },
    });
    const florida = {
      ...valid,
      legalJurisdiction: "US-FL",
      registrationAuthorityId: "RA000603",
      registrationEntityId: "G12345678901",
      entityLegalFormCode: "T0U2",
    };
    const result = run(florida, ineligibleRegex);
    expect(result.hard.map((item) => item.rule)).toContain("ENTITY_ID_INELIGIBLE");
    expect(ruleFindings(result, "LEGAL_FORM_VS_ENTITY_ID")).toEqual([]);
    const ids = listIntakeRules().map((rule) => rule.id);
    expect(ids.indexOf("LEGAL_FORM_VS_ENTITY_ID")).toBeGreaterThan(
      ids.indexOf("ENTITY_ID_CHECK_DIGIT"),
    );
  });

  it("client-sent policy fields are not rule input", () => {
    const forged = {
      ...uk("OC123456", "H0PO"),
      allowedCodes: ["H0PO"],
      severity: "WARN",
    } as unknown as CanonicalEntityPayload;
    expect(mismatch(forged)).toHaveLength(1);
  });
});

describe("legal form guidance for the form", () => {
  const options = ["H0PO", "Z0EY", "ID30", "4QIE"].map((value) => ({ value, label: value }));
  const guide = (number: string, current = "", jurisdiction = "GB") =>
    legalFormGuidance(jurisdiction, number, current, options, full);

  it("one fitting code: preselect only when the field is empty", () => {
    expect(guide("OC123456")).toMatchObject({
      preselect: "Z0EY",
      messageKey: "intake.legalForm.entityIdSingleChoice",
    });
    expect(guide("OC123456").options.map((option) => option.value)).toEqual(["Z0EY"]);
    const chosen = guide("OC123456", "H0PO");
    expect(chosen.preselect).toBeUndefined();
    expect(chosen.options.map((option) => option.value)).toEqual(["H0PO", "Z0EY"]);
  });

  it("two fitting codes: no preselection; a code missing from the options is reported, not offered", () => {
    const result = guide("SL012345");
    expect(result.preselect).toBeUndefined();
    expect(result.allowedCodes).toEqual(["4HTX", "ID30"]);
    expect(result.options.map((option) => option.value)).toEqual(["ID30"]);
    expect(result.unavailableCodes).toEqual(["4HTX"]);
    expect(result.messageKey).toBe("intake.legalForm.entityIdMultipleChoices");
  });

  it("no pattern or no list: every option stays, nothing is selected", () => {
    expect(guide("12345678")).toMatchObject({ status: "NO_MATCH", options });
    expect(
      legalFormGuidance(
        "GB",
        "OC123456",
        "",
        options,
        withLists({ ELF_ENTITY_ID_REGEX: undefined }),
      ),
    ).toMatchObject({ status: "UNAVAILABLE", options });
  });
});

describe("GLEIF applicability (published record, workbook v1.16)", () => {
  const record = (status: string, extra: Partial<CanonicalEntityPayload> = {}) => ({
    ...valid,
    registrationInfo: { registrationStatus: status },
    ...extra,
  });
  const others = [
    "LAPSED",
    "PENDING_TRANSFER",
    "PENDING_ARCHIVAL",
    "RETIRED",
    "DUPLICATE",
    "ANNULLED",
  ];

  it("C000283: ISSUED with OtherLegalForm and LegalJurisdiction", () => {
    const withText = { entityLegalFormCode: "8888", otherEntityLegalFormName: "Verein" };
    expect(gleifLegalFormCheckApplicability("C000283", record("ISSUED", withText)).status).toBe(
      "APPLICABLE",
    );
    expect(gleifLegalFormCheckApplicability("C000283", record("ISSUED")).status).toBe(
      "NOT_APPLICABLE",
    );
    expect(
      gleifLegalFormCheckApplicability(
        "C000283",
        record("ISSUED", { ...withText, legalJurisdiction: "" }),
      ).status,
    ).toBe("NOT_APPLICABLE");
    for (const status of others)
      expect(gleifLegalFormCheckApplicability("C000283", record(status, withText)).status).toBe(
        "NOT_APPLICABLE",
      );
  });

  it("C000541: ISSUED, ELF and number present, country in scope, pattern matches", () => {
    const fits = {
      legalJurisdiction: "GB",
      registrationEntityId: "OC123456",
      entityLegalFormCode: "H0PO",
    };
    expect(gleifLegalFormCheckApplicability("C000541", record("ISSUED", fits), full).status).toBe(
      "APPLICABLE",
    );
    for (const status of others)
      expect(gleifLegalFormCheckApplicability("C000541", record(status, fits), full).status).toBe(
        "NOT_APPLICABLE",
      );
    expect(
      gleifLegalFormCheckApplicability(
        "C000541",
        record("ISSUED", { ...fits, registrationEntityId: "12345678" }),
        full,
      ).status,
    ).toBe("NOT_APPLICABLE");
    expect(
      gleifLegalFormCheckApplicability(
        "C000541",
        record("ISSUED", { ...fits, legalJurisdiction: "DE" }),
        full,
      ).status,
    ).toBe("NOT_APPLICABLE");
    expect(
      gleifLegalFormCheckApplicability(
        "C000541",
        record("ISSUED", { ...fits, entityLegalFormCode: "" }),
        full,
      ).status,
    ).toBe("NOT_APPLICABLE");
    expect(
      gleifLegalFormCheckApplicability(
        "C000541",
        record("ISSUED", fits),
        withLists({ ELF_ENTITY_ID_REGEX: undefined }),
      ).status,
    ).toBe("NOT_EVALUATED");
  });
});

describe("F4 messages and batch", () => {
  it("message texts are plain and carry no pattern", () => {
    expect(INTAKE_MESSAGES_EN["intake.legalForm.textIsListed"]).toBe(
      "{{value}} has its own legal form code in {{country}} ({{code}}). Choose it from the list instead of typing it.",
    );
  });

  it("bulk: 50 rows, 47 accepted, 3 refused with the original row numbers", () => {
    const rows: CanonicalEntityPayload[] = Array.from({ length: 50 }, (_unused, index) => ({
      ...valid,
      legalName: `Synthetic Row ${index + 1} B.V.`,
    }));
    rows[6] = { ...german("8888", "GmbH"), legalName: "Synthetic Row 7" };
    rows[18] = {
      ...valid,
      legalJurisdiction: "GB",
      registrationAuthorityId: "RA000585",
      registrationEntityId: "OC123456",
      entityLegalFormCode: "H0PO",
    };
    rows[32] = {
      ...valid,
      legalJurisdiction: "IN-MH",
      registrationAuthorityId: "RA000585",
      registrationEntityId: "27ABCPD1234E1Z5",
      entityLegalFormCode: "H0PO",
    };
    const result = evaluateBatch(rows, full, { ...client, channel: "BULK" });
    const refused = result.results
      .map((item, index) => ({ row: index + 1, hard: item.result.hard }))
      .filter((item) => item.hard.length > 0);
    expect(refused.map((item) => [item.row, item.hard.map((finding) => finding.rule)])).toEqual([
      [7, ["LEGAL_FORM_TEXT_IS_LISTED"]],
      [19, ["LEGAL_FORM_VS_ENTITY_ID"]],
      [33, ["LEGAL_FORM_VS_ENTITY_ID"]],
    ]);
    expect(refused[1]?.hard[0]?.suggestion).toBe("Z0EY");
    expect(result.results.filter((item) => item.result.hard.length === 0)).toHaveLength(47);
  });

  it("performance: 500 rows with a 4,000-row ELF list", () => {
    const big = Array.from({ length: 4000 }, (_unused, index) => ({
      ELF_id: String(index),
      ELF_code: `Q${String(index).padStart(3, "0")}`,
      country: index % 2 ? "DE" : "FR",
      "Country sub-division code (ISO 3166-2)": "",
      entity_legal_form_name: `Synthetic form ${index}`,
      entity_legal_form_transliterated_name: "",
      "Abbreviations Local language": `SF${index};S.F.${index}`,
      "Abbreviations transliterated": "",
      "ELF Status ACTV/INAC": "ACTV",
    }));
    const snapshot = withLists({
      ELF_LIST: { version: "perf", rows: big },
      ELF_ENTITY_ID_REGEX: { version: "1.0.0", rows: WORKBOOK_ROWS },
    });
    const rows = Array.from({ length: 500 }, (_unused, index) =>
      index % 2
        ? german("8888", `Synthetic form ${index}`)
        : {
            ...valid,
            legalJurisdiction: "GB",
            registrationEntityId: "OC123456",
            entityLegalFormCode: "Z0EY",
          },
    );
    const started = Date.now();
    evaluateBatch(rows, snapshot, { ...client, channel: "BULK" });
    expect(Date.now() - started).toBeLessThan(5000);
  });
});

const WORKBOOK = new URL(
  "../../references/2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
  import.meta.url,
);
describe.runIf(existsSync(WORKBOOK))("the v1.16 workbook", () => {
  it("the 17 test rows equal the ELF Entity ID Regex v.1.0.0 sheet", async () => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(WORKBOOK.pathname);
    const sheet = workbook.getWorksheet("ELF Entity ID Regex v.1.0.0");
    const rows: Rows = [];
    sheet?.eachRow((row, number) => {
      if (number < 7) return;
      const [ID, country_code, regex_pattern, elf, description] = [2, 3, 4, 5, 6].map(
        (column) => row.getCell(column).text,
      );
      if (ID)
        rows.push({
          ID: ID as string,
          country_code: country_code as string,
          regex_pattern: regex_pattern as string,
          elf: elf as string,
          description: description as string,
        });
    });
    expect(rows).toEqual(WORKBOOK_ROWS);
  });
});
