// DQC v3.6 F2: A-03, A-04, A-05 (no local rule) and A-06.
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_ADDRESS_LANGUAGE,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  buildCountriesWithSubdivisions,
  evaluateBatch,
  evaluateEntity,
  evaluateField,
  filterRegionOptions,
  getIntakeFieldRequirement,
  listIntakeRules,
  normalisePayload,
  regionLevelConfig,
  regionRequirement,
  subdivisionCountries,
  validateCodeListRows,
  type CanonicalAddress,
  type CanonicalEntityPayload,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const context = INTAKE_GOLDEN_CONTEXT;
const lists = INTAKE_GOLDEN_LISTS;

const address = (country: string, extra: Partial<CanonicalAddress> = {}): CanonicalAddress => ({
  // DQC F6 (T-05 rule 4): every address carries a language tag.
  language: INTAKE_GOLDEN_ADDRESS_LANGUAGE[country] ?? "en",
  line1: "Main Street 1",
  city: "Testville",
  country,
  ...extra,
});

type Rows = Record<string, string>[];
function withLists(changes: Record<string, { version: string; rows: Rows } | undefined>) {
  const next = Object.fromEntries(
    Object.entries({ ...lists.lists, ...changes }).filter(([, value]) => value !== undefined),
  );
  return { revision: lists.revision, lists: next } as IntakeListSnapshot;
}

const iso = (code: string, type: string, name = code, parent = "") => ({
  code,
  country_code: code.slice(0, 2),
  name,
  subdivision_type: type,
  parent_code: parent,
});

// Real ISO 3166-2 codes and types (Debian iso-codes 4.20.1) for the brief's examples. Test
// fixture only.
const EXAMPLE_ISO = [
  ...(lists.lists["ISO_3166_2"]?.rows ?? []),
  iso("BR-SP", "State", "São Paulo"),
  iso("BR-DF", "Federal district", "Distrito Federal"),
  iso("ES-MD", "Autonomous community", "Madrid, Comunidad de"),
  iso("ES-M", "Province", "Madrid", "ES-MD"),
  iso("ES-CE", "Autonomous city in north africa", "Ceuta"),
  iso("FR-ARA", "Metropolitan region", "Auvergne-Rhône-Alpes"),
  iso("FR-69", "Metropolitan department", "Rhône", "FR-ARA"),
];
const EXAMPLE_LEVELS = [
  ...(lists.lists["REGION_LEVELS"]?.rows ?? []),
  {
    country: "BR",
    allowedTypes: "State|Federal district",
    allowedCodes: "",
    helperText: "states; Federal District",
    approved: "false",
  },
  {
    country: "ES",
    allowedTypes: "Province|Autonomous city in north africa",
    allowedCodes: "",
    helperText: "provinces; autonomous cities in North Africa",
    approved: "false",
  },
  {
    country: "FR",
    allowedTypes: "Metropolitan department",
    allowedCodes: "",
    helperText: "metropolitan departments; ...",
    approved: "false",
  },
];
const examples = withLists({
  ISO_3166_2: { version: "test-2", rows: EXAMPLE_ISO },
  REGION_LEVELS: { version: "test-2", rows: EXAMPLE_LEVELS },
});

const findings = (payload: CanonicalEntityPayload, snapshot: IntakeListSnapshot = lists) =>
  evaluateEntity(payload, snapshot, context).findings;
const rulesOf = (payload: CanonicalEntityPayload, snapshot: IntakeListSnapshot = lists) =>
  findings(payload, snapshot).map((item) => `${item.rule}@${item.path}`);
const status = (result: ReturnType<typeof evaluateEntity>, rule: string) =>
  result.statuses.find((item) => item.rule === rule);

// The compact browser snapshot: no ISO_3166_2 rows, only the countries that have subdivisions.
const browser: IntakeListSnapshot = {
  ...withLists({ ISO_3166_2: undefined }),
  countriesWithSubdivisions: buildCountriesWithSubdivisions(lists) ?? {
    version: "",
    countries: [],
  },
};

describe("F2 region data (A-03)", () => {
  it("builds the compact country list from the full list only", () => {
    expect(buildCountriesWithSubdivisions(lists)).toEqual({
      version: "test-1",
      countries: ["ID", "IL", "IT", "PT", "RU", "TH"],
    });
    expect(buildCountriesWithSubdivisions(browser)).toBeUndefined();
  });

  it("knows required, recommended and not expected, and never guesses without data", () => {
    expect(regionRequirement(lists, "ID")).toBe("REQUIRED");
    expect(regionRequirement(lists, "IL")).toBe("RECOMMENDED");
    expect(regionRequirement(lists, "RU")).toBe("RECOMMENDED");
    expect(regionRequirement(lists, "NL")).toBe("NOT_EXPECTED");
    expect(regionRequirement(browser, "ID")).toBe("REQUIRED");
    expect(regionRequirement(withLists({ ISO_3166_2: undefined }), "ID")).toBeUndefined();
  });

  it("refuses a malformed compact list as a whole", () => {
    for (const bad of [
      { version: "v", countries: ["ID", "id"] },
      { version: "", countries: ["ID"] },
      { version: "v", countries: "ID" },
      { version: "v", countries: Array.from({ length: 301 }, () => "ID") },
    ]) {
      const snapshot = {
        ...withLists({ ISO_3166_2: undefined }),
        countriesWithSubdivisions: bad,
      } as unknown as IntakeListSnapshot;
      expect(subdivisionCountries(snapshot)).toBeUndefined();
    }
  });
});

describe("F2 A-03 rules", () => {
  it("a missing ISO list is NOT_EVALUATED, never a pass or 'no subdivisions'", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: address("ID") },
      withLists({ ISO_3166_2: undefined }),
      context,
    );
    expect(result.complete).toBe(false);
    for (const rule of ["REGION_REQUIRED", "REGION_NOT_EXPECTED"])
      expect(status(result, rule)?.status).toBe("NOT_EVALUATED");
    // No region given: REGION_VALID has nothing to check.
    expect(status(result, "REGION_VALID")?.status).toBe("NOT_APPLICABLE");
    expect(result.findings.filter((item) => item.req === "A-03")).toEqual([]);
  });

  it("the browser snapshot decides required and hidden, and leaves codes to the server", () => {
    const missing = evaluateEntity({ ...valid, legalAddress: address("ID") }, browser, context);
    expect(missing.hard.map((item) => item.rule)).toEqual(["REGION_REQUIRED"]);
    const extra = evaluateEntity(
      { ...valid, legalAddress: address("NL", { region: "NL-NH" }) },
      browser,
      context,
    );
    expect(extra.hard.map((item) => item.rule)).toContain("REGION_NOT_EXPECTED");
    const code = evaluateEntity(
      { ...valid, legalAddress: address("IT", { region: "IT-ZZ" }) },
      browser,
      context,
    );
    expect(status(code, "REGION_VALID")?.status).toBe("NOT_EVALUATED");
    expect(code.hard).toEqual([]);
  });

  it("PT with BR-SP is refused; BR with BR-SP is valid", () => {
    const wrong = findings(
      { ...valid, legalAddress: address("PT", { region: "BR-SP" }) },
      examples,
    );
    expect(wrong.map((item) => [item.rule, item.severity, item.checks])).toEqual([
      ["REGION_VALID", "HARD", ["C000460"]],
    ]);
    expect(
      findings(
        { ...valid, legalAddress: address("BR", { region: "BR-SP", postalCode: "01310-100" }) },
        examples,
      ),
    ).toEqual([]);
  });

  it("a subdivision removed from the active list (inactive) is refused", () => {
    const without = withLists({
      ISO_3166_2: {
        version: "test-3",
        rows: (lists.lists["ISO_3166_2"]?.rows ?? []).filter((row) => row["code"] !== "IT-RM"),
      },
    });
    expect(rulesOf({ ...valid, legalAddress: address("IT", { region: "IT-RM" }) }, lists)).toEqual(
      [],
    );
    expect(
      rulesOf({ ...valid, legalAddress: address("IT", { region: "IT-RM" }) }, without),
    ).toEqual(["REGION_VALID@legalAddress.region"]);
  });

  it("names the GLEIF check of each address", () => {
    const result = findings({
      ...valid,
      legalAddress: address("ID"),
      headquartersAddress: address("ID"),
      otherAddress: [address("ID")],
      entityOtherTransliteratedAddress: [address("ID", { region: "ID-ZZ" })],
    });
    expect(result.map((item) => [item.path, item.checks.join()])).toEqual([
      ["entityOtherTransliteratedAddress.0.region", "C000464"],
      ["headquartersAddress.region", "C000525"],
      ["legalAddress.region", "C000524"],
      ["otherAddress.0.region", "C000526"],
    ]);
  });

  it("an empty or missing address gives no region finding", () => {
    expect(rulesOf({ ...valid, headquartersAddress: {} as CanonicalAddress })).toEqual([]);
    expect(rulesOf({ ...valid, otherAddress: [] })).toEqual([]);
  });

  it("does not trust odd values", () => {
    for (const region of ["__proto__", "constructor", "IT-MI\u0000", "x".repeat(5000)]) {
      const result = evaluateEntity(
        { ...valid, legalAddress: address("IT", { region }) },
        lists,
        context,
      );
      expect(result.hard.map((item) => item.rule)).toEqual(["REGION_VALID"]);
      expect(String(result.hard[0]?.params["region"]).length).toBeLessThanOrEqual(21);
    }
  });
});

describe("F2 repeated address elements (A-03 rule 4)", () => {
  const sp = (extra: Partial<CanonicalAddress>) =>
    findings(
      { ...valid, legalAddress: address("BR", { city: "Sao Paulo", region: "BR-SP", ...extra }) },
      examples,
    ).filter((item) => item.rule === "ADDRESS_ELEMENT_REPEATED");

  it("city Sao Paulo repeated in line 2: warning, payload unchanged", () => {
    const payload = {
      ...valid,
      legalAddress: address("BR", { city: "Sao Paulo", line2: "sao  paulo" }),
    };
    const before = JSON.stringify(payload);
    const result = findings(payload, examples).filter(
      (item) => item.rule === "ADDRESS_ELEMENT_REPEATED",
    );
    expect(result.map((item) => [item.path, item.severity, item.needsStaffAck ?? false])).toEqual([
      ["legalAddress.line2", "WARN", false],
    ]);
    expect(result[0]?.params["normalized"]).toBe("SAO PAULO");
    expect(JSON.stringify(payload)).toBe(before);
  });

  it("matches whole words only, ignores short values and empty lines", () => {
    expect(sp({ line2: "Rua Saopaulo 5" })).toEqual([]);
    expect(sp({ city: "Bern", line2: "Bernstrasse 4" })).toEqual([]);
    expect(sp({ city: "Ede", line2: "Ede" })).toEqual([]);
    expect(sp({ line2: "", line3: "   " })).toEqual([]);
  });

  it("region name and postal code; several elements in one line give one warning", () => {
    const result = sp({
      postalCode: "01310-100",
      line1: "Av. Paulista 1000, São Paulo 01310-100",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.params["value"]).toBe("01310-100, São Paulo");
  });
});

describe("F2 A-04 region level", () => {
  const options = EXAMPLE_ISO.map((row) => ({
    code: row["code"] ?? "",
    type: row["subdivision_type"] ?? "",
  }));
  const codes = (country: string, level: "expected" | "all" = "expected", snapshot = examples) =>
    filterRegionOptions(
      snapshot,
      country,
      options.filter((item) => item.code.startsWith(`${country}-`)),
      level,
    );

  it("IT lists IT-MI and not IT-25; ES lists ES-M and not ES-MD", () => {
    const it = codes("IT");
    expect(it.filtered).toBe(true);
    expect(it.options.map((item) => item.code)).toContain("IT-MI");
    expect(it.options.map((item) => item.code)).not.toContain("IT-25");
    const es = codes("ES").options.map((item) => item.code);
    expect(es).toEqual(["ES-M", "ES-CE"]);
  });

  it("staff 'all' and missing mappings return every option with the reason", () => {
    expect(codes("IT", "all")).toMatchObject({ filtered: false, reason: "ALL_REQUESTED" });
    expect(codes("PT")).toMatchObject({ filtered: false, reason: "NO_MAPPING" });
    expect(codes("IT", "expected", withLists({ REGION_LEVELS: undefined }))).toMatchObject({
      filtered: false,
      reason: "LEVELS_UNAVAILABLE",
    });
    const none = withLists({
      REGION_LEVELS: {
        version: "x",
        rows: [
          {
            country: "IT",
            allowedTypes: "Canton",
            allowedCodes: "",
            helperText: "",
            approved: "false",
          },
        ],
      },
    });
    const result = codes("IT", "expected", none);
    expect(result).toMatchObject({ filtered: false, reason: "MAPPING_MATCHES_NONE" });
    expect(result.options.length).toBeGreaterThan(0);
  });

  it("FR-ARA: warning that France expects a department, needs VLA acknowledgement", () => {
    const [finding] = findings(
      { ...valid, legalAddress: address("FR", { region: "FR-ARA", postalCode: "69001" }) },
      examples,
    );
    expect(finding).toMatchObject({
      rule: "REGION_LEVEL",
      severity: "WARN",
      needsStaffAck: true,
      checks: ["C000508"],
      messageKey: "intake.region.levelExample",
      params: {
        region: "FR-ARA",
        regionType: "metropolitan region",
        expectedTypes: "metropolitan department",
        example: "FR-69",
      },
    });
  });

  it("an unapproved mapping cannot become HARD; an approved one can", () => {
    const hard = (snapshot: IntakeListSnapshot) =>
      withLists({
        ...snapshot.lists,
        INTAKE_SEVERITY: { version: "s", rows: [{ rule: "REGION_LEVEL", severity: "HARD" }] },
      } as never);
    const it = evaluateEntity(
      { ...valid, legalAddress: address("IT", { region: "IT-25" }) },
      hard(lists),
      context,
    );
    expect(it.warnings.map((item) => item.rule)).toEqual(["REGION_LEVEL"]);
    expect(status(it, "REGION_LEVEL")?.reason).toMatch(/not approved for IT/);
    const th = evaluateEntity(
      { ...valid, legalAddress: address("TH", { region: "TH-S" }) },
      hard(lists),
      context,
    );
    expect(th.hard.map((item) => item.rule)).toEqual(["REGION_LEVEL"]);
    // Approved row, WARN policy: still a warning.
    const warn = evaluateEntity(
      { ...valid, legalAddress: address("TH", { region: "TH-S" }) },
      lists,
      context,
    );
    expect(warn.warnings.map((item) => item.rule)).toEqual(["REGION_LEVEL"]);
  });

  it("an invalid or inactive region is REGION_VALID's finding, not REGION_LEVEL's", () => {
    expect(rulesOf({ ...valid, legalAddress: address("IT", { region: "IT-ZZ" }) })).toEqual([
      "REGION_VALID@legalAddress.region",
    ]);
  });

  it("a missing REGION_LEVELS list is NOT_EVALUATED when a valid region is given", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: address("IT", { region: "IT-MI" }) },
      withLists({ REGION_LEVELS: undefined }),
      context,
    );
    expect(status(result, "REGION_LEVEL")?.status).toBe("NOT_EVALUATED");
    expect(result.complete).toBe(false);
  });

  it("the warning identity follows the mapping, so an old acknowledgement does not carry over", () => {
    const payload = { ...valid, legalAddress: address("IT", { region: "IT-25" }) };
    const before = findings(payload)[0]?.identity;
    const changed = withLists({
      REGION_LEVELS: {
        version: "test-9",
        rows: [
          {
            country: "IT",
            allowedTypes: "Province",
            allowedCodes: "",
            helperText: "",
            approved: "false",
          },
        ],
      },
    });
    const after = findings(payload, changed)[0]?.identity;
    expect(before).toBeDefined();
    expect(after).toBeDefined();
    expect(after).not.toBe(before);
    // Other rules keep the old identity shape (stored fingerprints stay valid).
    const postal = findings({
      ...valid,
      legalAddress: { ...address("NL"), postalCode: "3054VG" },
    })[0];
    expect(postal?.identity).toBe(
      JSON.stringify(["POSTAL_FORMAT", "legalAddress.postalCode", "3054VG"]),
    );
  });

  it("reads REGION_LEVELS rows safely", () => {
    expect(regionLevelConfig(lists, "IT")).toMatchObject({
      allowedTypes: ["Province", "Metropolitan city"],
      approved: false,
    });
    expect(regionLevelConfig(lists, "TH")?.approved).toBe(true);
    expect(regionLevelConfig(lists, "NL")).toBeNull();
    expect(regionLevelConfig(withLists({ REGION_LEVELS: undefined }), "IT")).toBeUndefined();
  });
});

describe("F2 field requirement (A-03, A-04)", () => {
  const requirement = (
    path: string,
    payload: CanonicalEntityPayload,
    snapshot = lists,
    stage = context.stage,
  ) => getIntakeFieldRequirement(path, payload, snapshot, { ...context, stage });

  it("required, recommended, hidden and unavailable", () => {
    expect(
      requirement("legalAddress.region", { ...valid, legalAddress: address("IT") }),
    ).toMatchObject({
      required: true,
      hidden: false,
      rules: ["REGION_REQUIRED"],
      expectedTypes: ["Province", "Metropolitan city"],
      referenceRevision: 7,
    });
    expect(
      requirement("headquartersAddress.region", { ...valid, headquartersAddress: address("IL") }),
    ).toMatchObject({
      required: false,
      recommended: true,
      hidden: false,
    });
    expect(
      requirement("otherAddress.0.region", { ...valid, otherAddress: [address("NL")] }),
    ).toMatchObject({
      hidden: true,
      rules: ["REGION_NOT_EXPECTED"],
    });
    expect(
      requirement(
        "legalAddress.region",
        { ...valid, legalAddress: address("ID") },
        withLists({ ISO_3166_2: undefined }),
      ),
    ).toMatchObject({ status: "NOT_EVALUATED", hidden: false, required: false });
    expect(
      requirement("legalAddress.region", { ...valid, legalAddress: address("ID") }, browser)
        .required,
    ).toBe(true);
    expect(
      requirement(
        "legalAddress.region",
        { ...valid, legalAddress: address("ID") },
        lists,
        "FAST_TRACK_START",
      ).required,
    ).toBe(false);
  });

  it("re-checks the region when the country changes (dependsOn)", () => {
    const result = evaluateField(
      "legalAddress.country",
      { ...valid, legalAddress: address("PT", { region: "IT-MI" }) },
      lists,
      context,
    );
    expect(result.hard.map((item) => item.rule)).toEqual(["REGION_VALID"]);
  });
});

describe("F2 A-06 placeholders and punctuation", () => {
  const a06 = (extra: Partial<CanonicalAddress>, snapshot = lists) =>
    findings(
      { ...valid, legalAddress: { ...address("NL", { postalCode: "3054 VG" }), ...extra } },
      snapshot,
    )
      .filter((item) => item.req === "A-06")
      .map((item) => `${item.rule}@${item.path}`);

  it("whole-value comparison without case, spaces trimmed", () => {
    expect(a06({ line2: " N/A " })).toEqual(["ADDRESS_PLACEHOLDER@legalAddress.line2"]);
    expect(a06({ line2: "N/A Building" })).toEqual([]);
    expect(a06({ line1: "N/A" })).toEqual([]);
  });

  it("mail routing and postal code are checked; postal gets its own message", () => {
    expect(a06({ mailRouting: "n/a" })).toEqual(["ADDRESS_PLACEHOLDER@legalAddress.mailRouting"]);
    expect(a06({ mailRouting: "-" })).toEqual(["ADDRESS_PUNCT_ONLY@legalAddress.mailRouting"]);
    const postal = findings({
      ...valid,
      legalAddress: address("NL", { postalCode: "UNKNOWN" }),
    }).find((item) => item.rule === "ADDRESS_PLACEHOLDER");
    expect(postal?.messageKey).toBe("intake.address.postalPlaceholder");
  });

  it("Unicode punctuation is refused; letters of any script are accepted", () => {
    expect(a06({ line2: "。。。" })).toEqual(["ADDRESS_PUNCT_ONLY@legalAddress.line2"]);
    expect(a06({ line3: "…" })).toEqual(["ADDRESS_PUNCT_ONLY@legalAddress.line3"]);
    expect(a06({ city: "Αθήνα" })).toEqual([]);
    expect(a06({ line2: "ул. Ленина, 5" })).toEqual([]);
  });

  it("a punctuation-only placeholder gives one finding, not two", () => {
    const dashListed = withLists({
      PLACEHOLDERS: {
        version: "p",
        rows: [{ Placeholders: "-", Applicable_for_OtherLegalForm: "yes" }],
      },
    });
    expect(a06({ line2: "-" }, dashListed)).toEqual(["ADDRESS_PUNCT_ONLY@legalAddress.line2"]);
  });

  it("a missing PLACEHOLDERS list is NOT_EVALUATED; punctuation still runs", () => {
    const result = evaluateEntity(
      { ...valid, legalAddress: address("NL", { postalCode: "3054 VG", line1: "-" }) },
      withLists({ PLACEHOLDERS: undefined }),
      context,
    );
    expect(status(result, "ADDRESS_PLACEHOLDER")?.status).toBe("NOT_EVALUATED");
    expect(result.hard.map((item) => item.rule)).toEqual(["ADDRESS_PUNCT_ONLY"]);
  });

  it("normalisation trims mail routing like the other address fields", () => {
    const { payload } = normalisePayload({
      ...valid,
      legalAddress: address("NL", { mailRouting: "  c/o Desk 4\u00a0" }),
    });
    expect(payload.legalAddress?.mailRouting).toBe("c/o Desk 4");
  });
});

describe("F2 reference list checks", () => {
  it("refuses an ISO row whose code is in another country", () => {
    const result = validateCodeListRows("ISO_3166_2", [
      {
        code: "IT-MI",
        country_code: "PT",
        name: "Milano",
        subdivision_type: "Province",
        parent_code: "",
      },
    ]);
    expect(result.valid).toBe(false);
  });

  it("checks REGION_LEVELS codes, types and approval values", () => {
    const row = {
      country: "IT",
      allowedTypes: "Province",
      allowedCodes: "",
      helperText: "provinces",
      approved: "false",
    };
    expect(validateCodeListRows("REGION_LEVELS", [row]).valid).toBe(true);
    expect(validateCodeListRows("REGION_LEVELS", [{ ...row, allowedCodes: "PT-11" }]).valid).toBe(
      false,
    );
    expect(
      validateCodeListRows("REGION_LEVELS", [{ ...row, allowedTypes: "Province||" }]).valid,
    ).toBe(false);
    expect(validateCodeListRows("REGION_LEVELS", [{ ...row, approved: "yes" }]).valid).toBe(false);
    // Files without the new optional columns still load (and mean "not approved").
    expect(
      validateCodeListRows("REGION_LEVELS", [
        { country: "IT", allowedTypes: "Province", allowedCodes: "" },
      ]).valid,
    ).toBe(true);
  });
});

describe("F2 registry, messages and A-05", () => {
  it("has every F2 rule with English text, and no local postal-region rule", () => {
    const rules = listIntakeRules();
    for (const id of [
      "REGION_REQUIRED",
      "REGION_RECOMMENDED",
      "REGION_NOT_EXPECTED",
      "REGION_VALID",
      "REGION_LEVEL",
      "ADDRESS_ELEMENT_REPEATED",
      "ADDRESS_PLACEHOLDER",
      "ADDRESS_PUNCT_ONLY",
    ])
      expect(rules.map((rule) => rule.id)).toContain(id);
    expect(rules.some((rule) => rule.req === "A-05")).toBe(false);
    expect(rules.find((rule) => rule.id === "REGION_VALID")?.downgradable).toBe(false);
    for (const key of ["intake.region.unavailable", "intake.address.placeholder"])
      expect(INTAKE_MESSAGES_EN).toHaveProperty([key]);
  });

  it("a 500-row batch with region rules stays fast", () => {
    const items = Array.from({ length: 500 }, (_, index) => ({
      ...valid,
      legalAddress: address(index % 2 ? "IT" : "ID", {
        region: index % 3 ? "IT-MI" : "ID-JB",
        line2: "Milano",
      }),
    }));
    const started = performance.now();
    const result = evaluateBatch(items, examples, context);
    expect(result.results).toHaveLength(500);
    expect(performance.now() - started).toBeLessThan(2000);
  });
});
