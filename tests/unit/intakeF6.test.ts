// DQC v3.6 F6: T-05 (address language, C000519), T-05 rule 4 (language tags, C000334) and T-06
// (legal form characters, C000536). Synthetic entities; the language ranges are GLEIF's
// Language Characters v2.8.2 rows (a subset in the golden lists, all rows from the workbook when
// it is present locally; the workbook is never part of the package).
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  MAX_INVALID_CHARACTERS,
  buildLanguageCharacters,
  checkLegalFormCharacters,
  evaluateBatch,
  evaluateC000519,
  evaluateC000536,
  evaluateEntity,
  evaluateField,
  getAddressLanguageRecommendation,
  listIntakeRules,
  parseUnicodeRanges,
  prepareLanguageCharacters,
  validateCodeListRows,
  type CanonicalAddress,
  type CanonicalEntityPayload,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const lists = INTAKE_GOLDEN_LISTS;
const context = INTAKE_GOLDEN_CONTEXT;
const run = (payload: CanonicalEntityPayload, snapshot: IntakeListSnapshot | undefined = lists) =>
  evaluateEntity(payload, snapshot, context);
const findings = (result: ReturnType<typeof run>, rule: string) =>
  result.findings.filter((item) => item.rule === rule);

type Rows = Record<string, string>[];
function withLists(changes: Record<string, { version: string; rows: Rows } | undefined>) {
  const next = Object.fromEntries(
    Object.entries({ ...lists.lists, ...changes }).filter(([, value]) => value !== undefined),
  );
  return { ...lists, lists: next } as IntakeListSnapshot;
}

const address = (country: string, language?: string, extra: Partial<CanonicalAddress> = {}) => ({
  ...(language === undefined ? {} : { language }),
  line1: "Main Street 1",
  city: "Testville",
  country,
  ...extra,
});
const entity = (legal: CanonicalAddress, hq: CanonicalAddress = legal): CanonicalEntityPayload => ({
  ...valid,
  legalAddress: legal,
  headquartersAddress: hq,
});
const legalForm = (text: string, language: string | undefined, code = "8888") => ({
  ...valid,
  entityLegalFormCode: code,
  otherEntityLegalFormName: text,
  legalAddress: address("NL", language, { postalCode: "3054 VG" }),
});

// ------------------------------------------------------------------------- Unicode parsing

describe("Unicode range parser", () => {
  it("parses single code points and ranges, merges duplicates and overlaps", () => {
    const parsed = parseUnicodeRanges("0061-007A, 0041-005A, 00C4, 00C4, 0050-0060");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect([...parsed.starts]).toEqual([0x41, 0xc4]);
    expect([...parsed.ends]).toEqual([0x7a, 0xc4]);
    expect(parsed.tokenCount).toBe(5);
  });

  it.each([
    ["", "EMPTY"],
    ["   ", "EMPTY"],
    ["005A-0041", "REVERSED_RANGE"],
    ["00G1", "INVALID_TOKEN"],
    ["41", "INVALID_TOKEN"],
    ["0041-005a", "INVALID_TOKEN"],
    ["110000", "ABOVE_MAXIMUM"],
    ["0041-110000", "ABOVE_MAXIMUM"],
    ["D800", "SURROGATE"],
    ["D7FF-E000", "SURROGATE"],
    ["[a-z]", "INVALID_TOKEN"],
    [".*", "INVALID_TOKEN"],
    ["(a+)+$", "INVALID_TOKEN"],
    ["0041,,0042", "INVALID_TOKEN"],
    ["0041 - 005A", "INVALID_TOKEN"],
  ])("refuses %j (%s)", (value, problem) => {
    const parsed = parseUnicodeRanges(value);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.problem).toBe(problem);
  });

  it("refuses non-strings, too long strings and too many tokens", () => {
    expect(parseUnicodeRanges(undefined).ok).toBe(false);
    expect(parseUnicodeRanges(65 as unknown as string).ok).toBe(false);
    const many = Array.from({ length: 6001 }, () => "0041").join(",");
    expect(parseUnicodeRanges(many)).toMatchObject({ ok: false, problem: "TOO_MANY_TOKENS" });
    expect(parseUnicodeRanges("0041,".repeat(7000))).toMatchObject({
      ok: false,
      problem: "TOO_LONG",
    });
    const tokens = Array.from({ length: 6001 }, () => "41").join(",");
    expect(tokens.length).toBeLessThan(32767);
    expect(parseUnicodeRanges(tokens.replace(/41/g, "0041").slice(0, 32000))).toMatchObject({
      ok: false,
    });
  });

  it("accepts supplementary code points up to U+10FFFF", () => {
    const parsed = parseUnicodeRanges("1D400-1D7FF, 10FFFF");
    expect(parsed.ok).toBe(true);
  });

  it("the prepared set matches a reference regular expression for every code point", () => {
    // The reference is built here, in the test, from the validated numbers only.
    const preparation = prepareLanguageCharacters(lists);
    expect(preparation.ok).toBe(true);
    if (!preparation.ok) return;
    for (const code of ["de", "ru", "th"]) {
      const row = lists.lists["LANGUAGE_CHARACTERS"]?.rows.find(
        (item) => item["lang_code"] === code,
      );
      const parsed = parseUnicodeRanges(row?.["unicode_range"]);
      if (!parsed.ok) throw new Error("bad golden row");
      const hex = (value: number) => value.toString(16);
      const reference = new RegExp(
        `^[${[...parsed.starts].map((start, index) => `\\u{${hex(start)}}-\\u{${hex(parsed.ends[index] as number)}}`).join("")}]$`,
        "u",
      );
      const set = preparation.prepared.languages.get(code)?.characters;
      for (let codePoint = 0; codePoint <= 0x10ffff; codePoint += codePoint < 0x30000 ? 1 : 97) {
        if (codePoint >= 0xd800 && codePoint <= 0xdfff) continue;
        expect(set?.has(codePoint)).toBe(reference.test(String.fromCodePoint(codePoint)));
      }
    }
  });
});

// ------------------------------------------------------------------- reference list checks

describe("LANGUAGE_CHARACTERS and ADDRESS_LANGUAGE_BY_COUNTRY staging (E1)", () => {
  const row = (lang_code: string, unicode_range: string) => ({
    lang: lang_code,
    lang_code,
    lang_range: "x",
    unicode_range,
  });
  const punct = row("punct", "0020-0040");

  it("a valid list with the punctuation row is accepted", () => {
    expect(validateCodeListRows("LANGUAGE_CHARACTERS", [row("de", "0041-005A"), punct]).valid).toBe(
      true,
    );
  });

  it.each([
    ["reversed", [row("de", "005A-0041"), punct]],
    ["above U+10FFFF", [row("de", "110000"), punct]],
    ["surrogates", [row("de", "D800-DBFF"), punct]],
    ["no punctuation row", [row("de", "0041-005A")]],
    ["two punctuation rows", [row("de", "0041-005A"), punct, { ...punct, lang: "Other" }]],
  ])("a list with %s cannot be staged as valid", (_label, rows) => {
    const result = validateCodeListRows("LANGUAGE_CHARACTERS", rows);
    expect(result.valid).toBe(false);
    expect(result.rows).toEqual([]);
  });

  it("a forged snapshot with a bad row is never used (not evaluated, not not-applicable)", () => {
    const forged = withLists({
      LANGUAGE_CHARACTERS: { version: "x", rows: [row("de", "0041-005A"), row("punct", "[^]")] },
    });
    const result = run(legalForm("Société", "de"), forged);
    expect(findings(result, "LEGAL_FORM_SCRIPT")).toEqual([]);
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({
        rule: "LEGAL_FORM_SCRIPT",
        reason: "UNUSABLE_REFERENCE_DATA",
      }),
    );
    expect(result.complete).toBe(false);
    expect(buildLanguageCharacters("x", [row("de", "0041-005A")])).toMatchObject({
      ok: false,
      reason: "INVALID",
    });
  });

  it("address language rows: plain codes and well-formed aliases only", () => {
    const ok = validateCodeListRows("ADDRESS_LANGUAGE_BY_COUNTRY", [
      { country: "RU", language: "ru", aliases: "ba=bak|cv=chv" },
      { country: "TH", language: "th" },
    ]);
    expect(ok.valid).toBe(true);
    for (const bad of [
      { country: "RU", language: "ru", aliases: "ba-bak" },
      { country: "RU", language: "ru", aliases: "ba=ba" },
      { country: "RU", language: "ru", aliases: "ba=bak|" },
      { country: "RU", language: "ru-RU" },
      { country: "ru", language: "ru" },
    ])
      expect(validateCodeListRows("ADDRESS_LANGUAGE_BY_COUNTRY", [bad]).valid).toBe(false);
  });
});

// ------------------------------------------------------------------------------------ T-06

describe("T-06 LEGAL_FORM_SCRIPT", () => {
  const script = (text: string, language: string | undefined, snapshot?: IntakeListSnapshot) =>
    findings(run(legalForm(text, language), snapshot), "LEGAL_FORM_SCRIPT");

  it.each([
    ["Kommanditgesellschaft", "PASS"],
    ["GmbH & Co. KG", "PASS"],
    ["GmbH 2 & Co. KG", "PASS"],
    ["Gesellschaft mit beschränkter Haftung", "PASS"],
    ["Общество", "FAIL"],
    ["Société", "FAIL"],
    ["123", "NOT_APPLICABLE"],
    ["", "NOT_APPLICABLE"],
  ])("German golden table: %j is %s", (text, expected) => {
    expect(checkLegalFormCharacters(text, "de", lists).status).toBe(expected);
    expect(script(text, "de").length).toBe(expected === "FAIL" ? 1 : 0);
  });

  it("the finding: HARD, C000536, the field, the language name and the bad characters", () => {
    const [finding] = script("Société", "de");
    expect(finding).toMatchObject({
      rule: "LEGAL_FORM_SCRIPT",
      severity: "HARD",
      req: "T-06",
      checks: ["C000536"],
      path: "otherEntityLegalFormName",
      messageKey: "intake.legalForm.scriptMismatch",
      params: { language: "de", languageName: "German", characters: "é (U+00E9)" },
    });
    expect(finding?.needsStaffAck).toBeUndefined();
  });

  it("a language not on a complete list is not applicable; other rules still run", () => {
    expect(checkLegalFormCharacters("GmbH", "xx", lists)).toEqual({
      status: "NOT_APPLICABLE",
      reason: "LANGUAGE_NOT_LISTED",
    });
    const result = run(legalForm("GmbH", "xx"));
    expect(result.complete).toBe(true);
  });

  it("a missing list is NOT_EVALUATED, never NOT_APPLICABLE", () => {
    const result = run(legalForm("Société", "de"), withLists({ LANGUAGE_CHARACTERS: undefined }));
    expect(findings(result, "LEGAL_FORM_SCRIPT")).toEqual([]);
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({
        rule: "LEGAL_FORM_SCRIPT",
        reason: "MISSING_REFERENCE_LIST",
      }),
    );
  });

  it("digits only: T-06 does not apply, but L-02 still refuses it for 8888 and 9999", () => {
    for (const code of ["8888", "9999"]) {
      const result = run(legalForm("123", "de", code));
      expect(findings(result, "LEGAL_FORM_SCRIPT")).toEqual([]);
      expect(result.hard.map((item) => item.rule)).toContain("LEGAL_FORM_TEXT_NO_LETTERS");
    }
  });

  it("no legal address language: T-06 does not apply; LANGUAGE_TAG_PRESENT refuses", () => {
    const result = run(legalForm("Société", undefined));
    expect(findings(result, "LEGAL_FORM_SCRIPT")).toEqual([]);
    expect(findings(result, "LANGUAGE_TAG_PRESENT").map((item) => item.path)).toContain(
      "legalAddress.language",
    );
  });

  it("uses the legal address language only (not the HQ, name or jurisdiction language)", () => {
    const payload = {
      ...legalForm("Société", "de"),
      legalNameLanguage: "fr",
      legalJurisdiction: "FR",
      headquartersAddress: address("FR", "fr", { postalCode: "75008" }),
    };
    expect(findings(run(payload), "LEGAL_FORM_SCRIPT")).toHaveLength(1);
    const french = { ...payload, legalAddress: { ...payload.legalAddress, language: "fr" } };
    expect(findings(run(french), "LEGAL_FORM_SCRIPT")).toEqual([]);
  });

  it("changing the legal address language re-runs T-06 (field dependency)", () => {
    const payload = legalForm("Société", "fr");
    expect(
      findings(
        evaluateField("legalAddress.language", payload, lists, context),
        "LEGAL_FORM_SCRIPT",
      ),
    ).toEqual([]);
    const german = { ...payload, legalAddress: { ...payload.legalAddress, language: "de" } };
    expect(
      findings(evaluateField("legalAddress.language", german, lists, context), "LEGAL_FORM_SCRIPT"),
    ).toHaveLength(1);
    expect(
      findings(
        evaluateField("headquartersAddress.language", german, lists, context),
        "LEGAL_FORM_SCRIPT",
      ),
    ).toEqual([]);
  });

  it("Unicode: code points, not UTF-16 units; nothing is folded or removed", () => {
    const status = (text: string) => checkLegalFormCharacters(text, "de", lists).status;
    expect(status("GmbH \u{1D400}")).toBe("FAIL"); // supplementary letter
    expect(status("GmbH \uD800")).toBe("FAIL"); // lone surrogate
    expect(status("beschra\u0308nkt")).toBe("FAIL"); // decomposed ä: U+0308 is in no row
    expect(status("beschr\u00e4nkt")).toBe("PASS"); // composed ä
    expect(status("GmbH\u00a0& Co. KG")).toBe("PASS"); // no-break space is in the punct row
    expect(status("GmbH | KG")).toBe("FAIL"); // | is not in the punct row
    expect(status("GmbH \u{1F600}")).toBe("FAIL");
    // The punctuation row itself contains U+200B, tab and line feed: T-06 allows them, the
    // existing text and XML protections decide separately (documented).
    expect(status("Gmb\u200bH")).toBe("PASS");
    expect(status("GmbH\r")).toBe("FAIL");
  });

  it("diagnostics are bounded: distinct characters, at most ten", () => {
    const result = checkLegalFormCharacters("абвгдеёжзийклмнопрстуф Ж Ж", "de", lists);
    expect(result.status).toBe("FAIL");
    if (result.status !== "FAIL") return;
    expect(result.invalidCharacters).toHaveLength(MAX_INVALID_CHARACTERS);
    expect(result.invalidCount).toBe(24);
    expect(new Set(result.invalidCharacters).size).toBe(MAX_INVALID_CHARACTERS);
  });

  it("an oversized legal form is not evaluated (refused as unchecked, never passed)", () => {
    const result = run(legalForm(`GmbH ${"a".repeat(1000)}`, "de"));
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({
        rule: "LEGAL_FORM_SCRIPT",
        reason: "INVALID_PAYLOAD",
      }),
    );
  });

  it("INTAKE_SEVERITY may lower T-06 to WARN (rollout); the body cannot", () => {
    const lowered = withLists({
      INTAKE_SEVERITY: { version: "x", rows: [{ rule: "LEGAL_FORM_SCRIPT", severity: "WARN" }] },
    });
    expect(
      findings(run(legalForm("Société", "de"), lowered), "LEGAL_FORM_SCRIPT")[0]?.severity,
    ).toBe("WARN");
    const forged = { ...legalForm("Société", "de"), severity: "WARN" } as CanonicalEntityPayload;
    expect(findings(run(forged), "LEGAL_FORM_SCRIPT")[0]?.severity).toBe("HARD");
  });
});

// ------------------------------------------------------------------------------------ T-05

const F6 = new Set(["ADDRESS_LOCAL_LANGUAGE", "LANGUAGE_TAG_PRESENT", "LEGAL_FORM_SCRIPT"]);
const NINE = [
  ["BG", "bg"],
  ["GE", "ka"],
  ["KH", "km"],
  ["KR", "ko"],
  ["MK", "mk"],
  ["RU", "ru"],
  ["TH", "th"],
  ["UA", "uk"],
  ["VN", "vi"],
] as const;

describe("T-05 ADDRESS_LOCAL_LANGUAGE", () => {
  const local = (payload: CanonicalEntityPayload, snapshot?: IntakeListSnapshot) =>
    findings(run(payload, snapshot), "ADDRESS_LOCAL_LANGUAGE");

  it.each(NINE)(
    "%s: %s is accepted; en is a WARN needing staff acknowledgement",
    (country, lang) => {
      expect(local(entity(address(country, lang)))).toEqual([]);
      const legalOnly = local(entity(address(country, "en"), address("NL", "nl")));
      expect(legalOnly).toHaveLength(1);
      expect(legalOnly[0]).toMatchObject({
        severity: "WARN",
        needsStaffAck: true,
        path: "legalAddress.language",
        checks: ["C000519"],
        value: "en",
        params: { country, language: lang },
      });
      const hqOnly = local(entity(address("NL", "nl"), address(country, "en")));
      expect(hqOnly.map((item) => item.path)).toEqual(["headquartersAddress.language"]);
      // A T-05 mismatch is never a local HARD finding.
      expect(run(entity(address(country, "en"))).hard.filter((item) => F6.has(item.rule))).toEqual(
        [],
      );
    },
  );

  it("the message names the language from LANGUAGE_CHARACTERS and does not claim a GLEIF result", () => {
    const [finding] = local(entity(address("TH", "en")));
    expect(finding?.params).toMatchObject({ country: "TH", language: "th", languageName: "Thai" });
    expect(INTAKE_MESSAGES_EN["intake.address.localLanguage"]).toContain("expected to fail");
  });

  it.each(["ru", "ba", "bak", "cv", "chv", "RU", " ba "])("RU %j: no warning", (lang) => {
    expect(local(entity(address("RU", lang)))).toEqual([]);
  });

  it("RU en: warning that lists the regional alternatives", () => {
    const [finding] = local(entity(address("RU", "en")));
    expect(finding?.messageKey).toBe("intake.address.localLanguageRegional");
    expect(finding?.params?.["codes"]).toBe("ba, bak, chv, cv");
  });

  it("regional codes are accepted only for their own country", () => {
    for (const country of ["TH", "BG", "UA"])
      for (const lang of ["ba", "bak", "cv", "chv"])
        expect(local(entity(address(country, lang)))).toHaveLength(2);
  });

  it("matching never changes the stored tag", () => {
    const payload = entity(address("RU", "ba"));
    const before = JSON.stringify(payload);
    run(payload);
    expect(JSON.stringify(payload)).toBe(before);
  });

  it("countries outside the list: no warning, whatever the language", () => {
    expect(local(entity(address("DE", "en"), address("FR", "en")))).toEqual([]);
  });

  it("each address uses its own country, never the jurisdiction", () => {
    const payload = {
      ...entity(address("TH", "en"), address("DE", "en")),
      legalJurisdiction: "GB",
    };
    const result = local(payload);
    expect(result.map((item) => [item.path, item.params?.["language"]])).toEqual([
      ["legalAddress.language", "th"],
    ]);
  });

  it("other and transliterated addresses are not restricted by T-05", () => {
    const payload = {
      ...entity(address("TH", "th")),
      otherAddress: [{ ...address("TH", "en"), type: "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS" }],
      entityOtherTransliteratedAddress: [
        { ...address("TH", "en"), type: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS" },
      ],
    };
    expect(local(payload)).toEqual([]);
  });

  it("a missing tag is LANGUAGE_TAG_PRESENT's finding, not a T-05 mismatch", () => {
    const result = run(entity(address("TH", undefined)));
    expect(findings(result, "ADDRESS_LOCAL_LANGUAGE")).toEqual([]);
    expect(findings(result, "LANGUAGE_TAG_PRESENT")).toHaveLength(2);
  });

  it("legal and HQ get separate warnings with separate identities", () => {
    const result = local(entity(address("TH", "en"), address("GE", "en")));
    expect(result.map((item) => item.path).sort()).toEqual([
      "headquartersAddress.language",
      "legalAddress.language",
    ]);
    expect(result[0]?.identity).not.toBe(result[1]?.identity);
  });

  it("the identity changes with the country, the language, the address text and the list", () => {
    const identity = (payload: CanonicalEntityPayload, snapshot?: IntakeListSnapshot) =>
      local(payload, snapshot)[0]?.identity;
    const base = entity(address("TH", "en"), address("NL", "nl"));
    const first = identity(base);
    expect(identity(base)).toBe(first);
    expect(identity(entity(address("GE", "en"), address("NL", "nl")))).not.toBe(first);
    expect(identity(entity(address("TH", "fr"), address("NL", "nl")))).not.toBe(first);
    expect(
      identity(entity(address("TH", "en", { line1: "Other Street 2" }), address("NL", "nl"))),
    ).not.toBe(first);
    const changedList = withLists({
      ADDRESS_LANGUAGE_BY_COUNTRY: {
        version: "test-2",
        rows: [{ country: "TH", language: "th", aliases: "th=tha" }],
      },
    });
    expect(identity(base, changedList)).not.toBe(first);
  });

  it("without ADDRESS_LANGUAGE_BY_COUNTRY the rule is NOT_EVALUATED, never silent", () => {
    const result = run(
      entity(address("TH", "en")),
      withLists({ ADDRESS_LANGUAGE_BY_COUNTRY: undefined }),
    );
    expect(result.unavailable).toContainEqual(
      expect.objectContaining({
        rule: "ADDRESS_LOCAL_LANGUAGE",
        reason: "MISSING_REFERENCE_LIST",
      }),
    );
  });

  it("without REGIONAL_LANGUAGES only the administrative language is known to pass", () => {
    const snapshot = withLists({ REGIONAL_LANGUAGES: undefined });
    expect(run(entity(address("RU", "ru")), snapshot).complete).toBe(true);
    expect(run(entity(address("RU", "bak")), snapshot).unavailable).toContainEqual(
      expect.objectContaining({
        rule: "ADDRESS_LOCAL_LANGUAGE",
        reason: "MISSING_REFERENCE_LIST",
      }),
    );
  });
});

// ---------------------------------------------------------------------------- T-05 rule 4

describe("T-05 rule 4 LANGUAGE_TAG_PRESENT", () => {
  const tags = (payload: CanonicalEntityPayload, stage = context.stage) =>
    evaluateEntity(payload, lists, { ...context, stage })
      .findings.filter((item) => item.rule === "LANGUAGE_TAG_PRESENT")
      .map((item) => item.path);

  it.each([undefined, null, "", "   "])("refuses a missing tag (%j) on every field", (missing) => {
    const nl = address("NL", missing as string | undefined, { postalCode: "3054 VG" });
    const payload = {
      ...valid,
      legalNameLanguage: missing,
      legalAddress: nl,
      headquartersAddress: nl,
      otherAddress: [{ ...nl, type: "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS" }],
      entityOtherTransliteratedAddress: [
        { ...nl, type: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS" },
      ],
      otherEntityNames: [{ name: "Alpha", type: "TRADING_OR_OPERATING_NAME", language: missing }],
      transliteratedOtherEntityNames: [
        { name: "Alpha", type: "AUTO_ASCII_TRANSLITERATED_LEGAL_NAME", language: missing },
      ],
    } as unknown as CanonicalEntityPayload;
    expect(tags(payload).sort()).toEqual([
      "entityOtherTransliteratedAddress.0.language",
      "headquartersAddress.language",
      "legalAddress.language",
      "legalNameLanguage",
      "otherAddress.0.language",
      "otherEntityNames.0.language",
      "transliteratedOtherEntityNames.0.language",
    ]);
    const [finding] = run(payload).findings.filter((item) => item.rule === "LANGUAGE_TAG_PRESENT");
    expect(finding).toMatchObject({ severity: "HARD", checks: ["C000334"] });
  });

  it("an explicit tag passes, even an unknown code (code validity is another check)", () => {
    expect(tags(valid)).toEqual([]);
    expect(tags({ ...valid, legalNameLanguage: "xx" })).toEqual([]);
  });

  it("only fields that are given need a tag; drafts are not refused", () => {
    expect(
      tags({ legalName: "", legalAddress: { language: "" } } as CanonicalEntityPayload),
    ).toEqual([]);
    expect(tags({ ...valid, legalNameLanguage: "" }, "DRAFT")).toEqual([]);
  });
});

// ------------------------------------------------------------------------ preselection

describe("language preselection policy", () => {
  const recommend = (
    country: string,
    currentLanguage: string,
    selectionOrigin: "AUTOMATIC" | "MANUAL" | "LOADED",
    referenceSnapshot: IntakeListSnapshot | undefined = lists,
  ) =>
    getAddressLanguageRecommendation({
      country,
      currentLanguage,
      selectionOrigin,
      referenceSnapshot,
    });

  it("TH or GE with no language: preselect th or ka", () => {
    expect(recommend("TH", "", "AUTOMATIC")).toMatchObject({ recommended: "th", preselect: true });
    expect(recommend("GE", "", "MANUAL")).toMatchObject({ recommended: "ka", preselect: true });
  });

  it("an automatic th follows a change to GE; a manual en is kept with ka recommended", () => {
    expect(recommend("GE", "th", "AUTOMATIC")).toMatchObject({
      recommended: "ka",
      preselect: true,
    });
    expect(recommend("GE", "en", "MANUAL")).toMatchObject({
      recommended: "ka",
      preselect: false,
      preserveCurrent: true,
    });
  });

  it("loaded values are kept; an accepted value is kept", () => {
    expect(recommend("TH", "en", "LOADED")).toMatchObject({
      preselect: false,
      preserveCurrent: true,
    });
    expect(recommend("RU", "ba", "AUTOMATIC")).toMatchObject({ preselect: false });
  });

  it("outside the list or without reference data: nothing is preselected", () => {
    expect(recommend("DE", "en", "AUTOMATIC")).toMatchObject({
      preselect: false,
      unavailable: false,
    });
    expect(
      recommend("TH", "en", "AUTOMATIC", withLists({ ADDRESS_LANGUAGE_BY_COUNTRY: undefined })),
    ).toMatchObject({ preselect: false, unavailable: true });
    expect(
      getAddressLanguageRecommendation({
        country: "TH",
        currentLanguage: "en",
        selectionOrigin: "AUTOMATIC",
        referenceSnapshot: undefined,
      }),
    ).toMatchObject({ preselect: false, unavailable: true });
  });
});

// ----------------------------------------------------------------------- workbook checks

describe("local workbook readings (never GLEIF results)", () => {
  const issued = (payload: CanonicalEntityPayload, status = "ISSUED") => ({
    ...payload,
    registrationInfo: { registrationStatus: status },
  });

  it.each([
    "LAPSED",
    "RETIRED",
    "ANNULLED",
    "PENDING_ARCHIVAL",
    "PENDING_TRANSFER",
    "DUPLICATE",
    "",
  ])("%j: C000519 and C000536 are NOT_APPLICABLE", (status) => {
    const payload = issued(legalForm("Société", "de"), status);
    expect(evaluateC000519(payload, lists).status).toBe("NOT_APPLICABLE");
    expect(evaluateC000536(payload, lists).status).toBe("NOT_APPLICABLE");
  });

  it("C000519 3.1.0 address combinations", () => {
    const status = (legal: CanonicalAddress, hq: CanonicalAddress) =>
      evaluateC000519(issued(entity(legal, hq)), lists);
    expect(status(address("TH", "th"), address("GE", "ka"))).toMatchObject({
      status: "PASS",
      version: "3.1.0",
      tag: "Consultation",
      source: "LOCAL_WORKBOOK_EVALUATION",
    });
    expect(status(address("TH", "en"), address("GE", "ka"))).toMatchObject({
      status: "FAIL",
      failedPaths: ["legalAddress.language"],
    });
    expect(status(address("TH", "th"), address("DE", "de")).status).toBe("NEEDS_VERIFICATION");
    expect(status(address("DE", "de"), address("TH", "th")).status).toBe("NEEDS_VERIFICATION");
    expect(status(address("TH", "th"), address("GE", undefined)).status).toBe("NEEDS_VERIFICATION");
    expect(status(address("DE", "de"), address("FR", "fr")).status).toBe("NOT_APPLICABLE");
    expect(status(address("TH", undefined), address("GE", undefined)).status).toBe(
      "NOT_APPLICABLE",
    );
    expect(status(address("RU", "bak"), address("RU", "chv")).status).toBe("PASS");
    // ba and cv are local aliases: GLEIF test file 27 decides.
    expect(status(address("RU", "ba"), address("RU", "ru")).status).toBe("NEEDS_VERIFICATION");
    expect(
      evaluateC000519(
        issued(entity(address("TH", "th"))),
        withLists({ ADDRESS_LANGUAGE_BY_COUNTRY: undefined }),
      ).status,
    ).toBe("NOT_EVALUATED");
  });

  it("C000536 3.0.0: language range only is PASS; punctuation row needed is NEEDS_VERIFICATION", () => {
    const status = (text: string, language?: string) =>
      evaluateC000536(issued(legalForm(text, language)), lists).status;
    expect(status("Kommanditgesellschaft", "de")).toBe("PASS");
    expect(status("GmbH & Co. KG", "de")).toBe("NEEDS_VERIFICATION");
    expect(status("Société", "de")).toBe("FAIL");
    expect(status("123", "de")).toBe("NOT_APPLICABLE");
    expect(status("GmbH", "xx")).toBe("NOT_APPLICABLE");
    expect(status("GmbH", undefined)).toBe("NOT_APPLICABLE");
    expect(
      evaluateC000536(
        issued(legalForm("GmbH", "de")),
        withLists({ LANGUAGE_CHARACTERS: undefined }),
      ).status,
    ).toBe("NOT_EVALUATED");
  });
});

// ------------------------------------------------------------------------- registry, Bulk

describe("registry and Bulk", () => {
  it("registers the three F6 rules with their checks and severities", () => {
    const rules = new Map(listIntakeRules().map((rule) => [rule.id, rule]));
    expect(rules.get("ADDRESS_LOCAL_LANGUAGE")).toMatchObject({
      req: "T-05",
      checks: ["C000519"],
      defaultSeverity: "WARN",
    });
    expect(rules.get("LANGUAGE_TAG_PRESENT")).toMatchObject({
      req: "T-05",
      checks: ["C000334"],
      defaultSeverity: "HARD",
    });
    expect(rules.get("LEGAL_FORM_SCRIPT")).toMatchObject({
      req: "T-06",
      checks: ["C000536"],
      defaultSeverity: "HARD",
      dependsOn: ["legalAddress.language"],
    });
  });

  it("50 rows: 3 refused (missing tag, Cyrillic, é), the TH en row keeps its warning", () => {
    const rows: CanonicalEntityPayload[] = Array.from({ length: 50 }, (_unused, index) => ({
      ...valid,
      legalName: `Synthetic Row ${index + 1} B.V.`,
    }));
    rows[6] = { ...valid, legalAddress: { ...valid.legalAddress, language: "" } };
    rows[18] = legalForm("Общество", "de");
    rows[32] = legalForm("Société", "de");
    rows[40] = entity(address("TH", "en", { postalCode: "10110", region: "TH-10" }));
    const batch = evaluateBatch(rows, lists, { ...context, channel: "BULK" });
    const refused = batch.results.filter((item) => item.result.hard.length);
    expect(
      refused.map((item) => [item.row, item.result.hard.map((finding) => finding.rule)]),
    ).toEqual([
      [7, ["LANGUAGE_TAG_PRESENT"]],
      [19, ["LEGAL_FORM_SCRIPT"]],
      [33, ["LEGAL_FORM_SCRIPT"]],
    ]);
    const th = batch.results[40]?.result;
    expect(th?.hard).toEqual([]);
    expect(th?.warnings.map((item) => item.rule)).toContain("ADDRESS_LOCAL_LANGUAGE");
    expect(rows[40]?.legalAddress?.language).toBe("en");
  });

  it("performance: preparation is cached; 500 rows stay well inside Q-01", () => {
    const first = prepareLanguageCharacters(lists);
    expect(prepareLanguageCharacters(lists)).toBe(first);
    const rows = Array.from({ length: 500 }, () =>
      legalForm("Gesellschaft mit beschränkter Haftung", "de"),
    );
    const start = performance.now();
    evaluateBatch(rows, lists, { ...context, channel: "BULK" });
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

// -------------------------------------------------------------------- the real workbook

const WORKBOOK = new URL(
  "../../references/2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
  import.meta.url,
);

async function readSheet(name: string) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(WORKBOOK.pathname);
  const sheet = workbook.getWorksheet(name);
  const rows: string[][] = [];
  sheet?.eachRow((row) => {
    const values: string[] = [];
    for (let column = 1; column <= 6; column += 1) values.push(row.getCell(column).text);
    rows.push(values);
  });
  return rows;
}

describe.runIf(existsSync(WORKBOOK))("Language Characters v2.8.2 (all rows, local only)", () => {
  it("every row prepares; boundaries are in, neighbours outside both sets are out", async () => {
    const raw = await readSheet("Language Characters v2.8.2");
    const header = raw.findIndex((row) => row[1] === "lang");
    const rows = raw
      .slice(header + 1)
      .filter((row) => row[2])
      .map((row) => ({
        lang: row[1] as string,
        lang_code: row[2] as string,
        lang_range: "x",
        unicode_range: (row[4] as string).trim(),
      }));
    expect(rows).toHaveLength(97);
    expect(rows.filter((row) => row.lang_code === "punct")).toHaveLength(1);
    expect(validateCodeListRows("LANGUAGE_CHARACTERS", rows).valid).toBe(true);
    const start = performance.now();
    const prepared = buildLanguageCharacters("2.8.2", rows);
    const preparationMs = performance.now() - start;
    expect(prepared.ok).toBe(true);
    if (!prepared.ok) return;
    expect(preparationMs).toBeLessThan(500);
    expect(prepared.prepared.languages.size).toBe(96);
    for (const row of rows) {
      const parsed = parseUnicodeRanges(row.unicode_range);
      if (!parsed.ok) throw new Error(row.lang_code);
      const set =
        row.lang_code === "punct"
          ? prepared.prepared.punctuation
          : prepared.prepared.languages.get(row.lang_code)?.characters;
      parsed.starts.forEach((start, index) => {
        const end = parsed.ends[index] as number;
        expect(set?.has(start)).toBe(true);
        expect(set?.has(end)).toBe(true);
        expect(set?.has(start + Math.floor((end - start) / 2))).toBe(true);
        expect(set?.has(start - 1)).toBe(false);
        expect(set?.has(end + 1)).toBe(false);
      });
    }
  });

  it("Regional Languages v1.0.0 is RU bak and RU chv; C000519 3.1.0 and C000536 3.0.0", async () => {
    const regional = (await readSheet("Regional Languages v1.0.0"))
      .filter((row) => row[1] === "RU")
      .map((row) => row[2]);
    expect(regional).toEqual(["bak", "chv"]);
    const checks = (await readSheet("Check Specification"))
      .filter((row) => row[1] === "C000519" || row[1] === "C000536" || row[1] === "C000334")
      .map((row) => `${row[1]} ${row[2]} ${row[3]}`);
    expect(checks.sort()).toEqual([
      "C000334 3.4.0 Report",
      "C000519 3.1.0 Consultation",
      "C000536 3.0.0 Consultation",
    ]);
  });
});
