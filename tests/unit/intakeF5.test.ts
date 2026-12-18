// DQC v3.6 F5: N-01 (successor names) and N-02 (alternative-language vs previous legal names).
// All names are synthetic.
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import {
  INTAKE_GOLDEN_CONTEXT,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  INTAKE_MESSAGES_EN,
  SUCCESSOR_NAME_XPATH,
  evaluateBatch,
  evaluateC000462,
  evaluateC000527,
  evaluateEntity,
  listIntakeRules,
  normalisePayload,
  normaliseText,
  type CanonicalEntityPayload,
  type CanonicalName,
  type IntakeListSnapshot,
} from "../../src/index";

const valid = INTAKE_GOLDEN_VALID_ENTITY;
const lists = INTAKE_GOLDEN_LISTS;
const context = INTAKE_GOLDEN_CONTEXT;
const run = (payload: CanonicalEntityPayload, snapshot: IntakeListSnapshot = lists) =>
  evaluateEntity(payload, snapshot, context);
const of = (result: ReturnType<typeof run>, rule: string) =>
  result.findings.filter((item) => item.rule === rule);
const withPlaceholders = (
  rows: { Placeholders: string; Applicable_for_OtherLegalForm: string }[] | undefined,
) => {
  const next: Record<string, unknown> = { ...lists.lists };
  if (rows) next["PLACEHOLDERS"] = { version: "t-2", rows };
  else delete next["PLACEHOLDERS"];
  return { revision: lists.revision, lists: next } as IntakeListSnapshot;
};
const eventWith = (successorEntityName?: string, extra: Record<string, string> = {}) => ({
  type: "CHANGE_LEGAL_NAME",
  ...(successorEntityName !== undefined ? { successorEntityName } : {}),
  ...extra,
});
const withEvents = (...names: (string | undefined)[]) => ({
  ...valid,
  events: names.map((name) => eventWith(name)),
});

// --------------------------------------------------------------------------------------- N-01

describe("N-01 SUCCESSOR_NAME_PLACEHOLDER (C000462)", () => {
  it.each(["N/A", "n/a", "UNKNOWN", "unknown", "NOT AVAILABLE", "not  available", " Unknown "])(
    "%j is HARD",
    (name) => {
      const findings = of(run(withEvents(name)), "SUCCESSOR_NAME_PLACEHOLDER");
      expect(findings).toHaveLength(1);
      expect(findings[0]).toMatchObject({
        severity: "HARD",
        path: "events.0.successorEntityName",
        checks: ["C000462"],
        messageKey: "intake.name.successorPlaceholder",
      });
    },
  );

  it.each(["Beta Holdings SA", "Unknown Ventures Limited", "N/A Holdings", "NA Capital"])(
    "%j is not a placeholder (whole value only)",
    (name) => {
      expect(of(run(withEvents(name)), "SUCCESSOR_NAME_PLACEHOLDER")).toEqual([]);
    },
  );

  it("every row of the list applies, also rows not flagged for the other legal form", () => {
    expect(of(run(withEvents("000000")), "SUCCESSOR_NAME_PLACEHOLDER")).toHaveLength(1);
  });

  it("the message names the value and suggests nothing", () => {
    const finding = of(run(withEvents("N/A")), "SUCCESSOR_NAME_PLACEHOLDER")[0];
    expect(finding?.params).toEqual({ value: "N/A" });
    expect(finding?.suggestion).toBeUndefined();
    expect(INTAKE_MESSAGES_EN["intake.name.successorPlaceholder"]).toBe(
      "Enter the successor entity's actual legal name. {{value}} is not a valid successor name.",
    );
  });

  it("the active list decides: a staged or client list is not used; a new active list is", () => {
    // The browser or a client cannot add or remove rows: only the snapshot passed in counts.
    const without = withPlaceholders([
      { Placeholders: "N/A", Applicable_for_OtherLegalForm: "yes" },
    ]);
    expect(of(run(withEvents("UNKNOWN"), without), "SUCCESSOR_NAME_PLACEHOLDER")).toEqual([]);
    expect(of(run(withEvents("UNKNOWN")), "SUCCESSOR_NAME_PLACEHOLDER")).toHaveLength(1);
    const forged = {
      ...withEvents("UNKNOWN"),
      placeholders: [],
    } as unknown as CanonicalEntityPayload;
    expect(of(run(forged), "SUCCESSOR_NAME_PLACEHOLDER")).toHaveLength(1);
  });

  it("without PLACEHOLDERS: not evaluated (never a pass); punctuation is still checked", () => {
    const result = run(withEvents("N/A", "---"), withPlaceholders(undefined));
    expect(result.unavailable.map((item) => item.rule)).toContain("SUCCESSOR_NAME_PLACEHOLDER");
    expect(of(result, "SUCCESSOR_NAME_PUNCT_ONLY").map((item) => item.path)).toEqual([
      "events.1.successorEntityName",
    ]);
  });
});

describe("N-01 SUCCESSOR_NAME_PUNCT_ONLY (C000462)", () => {
  it.each(["-", "---", "...", "///", "()", "–", "…", "「」", "¿?", "- . -"])(
    "%j is HARD",
    (name) => {
      const findings = of(run(withEvents(name)), "SUCCESSOR_NAME_PUNCT_ONLY");
      expect(findings).toHaveLength(1);
      expect(findings[0]?.messageKey).toBe("intake.name.successorPunctuationOnly");
      // One finding per value: the placeholder rule leaves punctuation-only values alone.
      expect(of(run(withEvents(name)), "SUCCESSOR_NAME_PLACEHOLDER")).toEqual([]);
    },
  );

  it.each([
    "Beta Holdings S.A.",
    "A-B Holdings",
    "株式会社ベータ",
    "Бета Холдинг",
    "شركة بيتا",
    "Βήτα Α.Ε.",
    "3M",
  ])("%j is accepted", (name) => {
    expect(of(run(withEvents(name)), "SUCCESSOR_NAME_PUNCT_ONLY")).toEqual([]);
    expect(of(run(withEvents(name)), "SUCCESSOR_NAME_PLACEHOLDER")).toEqual([]);
  });
});

describe("N-01 scope", () => {
  it("every event is checked on its own, with its own path", () => {
    const result = run(withEvents("Beta Holdings SA", "N/A", "---"));
    expect(
      result.hard
        .filter((item) => item.rule.startsWith("SUCCESSOR_"))
        .map((item) => [item.rule, item.path]),
    ).toEqual([
      ["SUCCESSOR_NAME_PLACEHOLDER", "events.1.successorEntityName"],
      ["SUCCESSOR_NAME_PUNCT_ONLY", "events.2.successorEntityName"],
    ]);
  });

  it("the record-level successor name is checked", () => {
    const result = run({ ...valid, successorEntity: { name: "UNKNOWN" } });
    expect(of(result, "SUCCESSOR_NAME_PLACEHOLDER")[0]?.path).toBe("successorEntity.name");
  });

  it("missing, empty and spaces-only names are not N-01 findings; an LEI-only successor is fine", () => {
    for (const name of [undefined, "", "   ", "\u00a0"]) {
      const result = run(withEvents(name));
      expect(
        result.findings.filter((item) => item.rule.startsWith("SUCCESSOR_")),
        String(name),
      ).toEqual([]);
    }
    const leiOnly = {
      ...valid,
      events: [eventWith(undefined, { successorLei: "5299000J2N45DDNE4Y28" })],
    };
    expect(run(leiOnly).findings.filter((item) => item.rule.startsWith("SUCCESSOR_"))).toEqual([]);
  });

  it("other event fields are not read as successor names", () => {
    const event = { type: "N/A", status: "---", successorLei: "N/A", affectedFields: "---" };
    expect(
      run({ ...valid, events: [event] }).findings.filter((item) =>
        item.rule.startsWith("SUCCESSOR_"),
      ),
    ).toEqual([]);
  });

  it("spaces around a successor name are tidied by the approved normalisation only", () => {
    const { payload, changes } = normalisePayload(withEvents("\u00a0Beta Holdings SA "));
    expect(payload.events?.[0]?.successorEntityName).toBe("Beta Holdings SA");
    expect(changes.map((item) => item.path)).toEqual(["events.0.successorEntityName"]);
  });
});

// --------------------------------------------------------------------------------------- N-02

const name = (type: string, value: string, language = "pt"): CanonicalName => ({
  type,
  name: value,
  language,
});
const prev = (value: string, language?: string) => name("PREVIOUS_LEGAL_NAME", value, language);
const alt = (value: string, language?: string) =>
  name("ALTERNATIVE_LANGUAGE_LEGAL_NAME", value, language);
const trading = (value: string) => name("TRADING_OR_OPERATING_NAME", value);
const n02 = (...names: CanonicalName[]) =>
  of(run({ ...valid, otherEntityNames: names }), "ALT_NAME_EQUALS_PREVIOUS");

describe("N-02 ALT_NAME_EQUALS_PREVIOUS (C000527)", () => {
  it.each([
    ["Alpha Ltda", "Alpha Ltda", 1],
    ["Alpha Ltda", "ALPHA LTDA", 0],
    ["Alpha Ltda", "alpha ltda", 0],
    ["Alpha Ltda", "Beta Ltda", 0],
    ["Alpha Ltda", "Alpha-Ltda", 0],
    ["Alpha Ltda", "Alpha Ltda.", 0],
    ["Café Ltda", "Cafe Ltda", 0],
    ["Alpha Ltda", " Alpha Ltda\u00a0", 1],
    ["Café Ltda", "Cafe\u0301 Ltda", 0],
  ])("previous %j, alternative %j -> %i finding(s)", (previousName, alternative, count) => {
    expect(n02(prev(previousName), alt(alternative))).toHaveLength(count);
  });

  it("the finding is on the alternative-language item and names the previous one", () => {
    const findings = n02(prev("Alpha Ltda"), prev("Beta Ltda"), alt("Beta Ltda"));
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      path: "otherEntityNames.2.name",
      severity: "HARD",
      checks: ["C000527"],
      messageKey: "intake.name.alternativeEqualsPrevious",
      params: { value: "Beta Ltda", row: "2" },
    });
    expect(INTAKE_MESSAGES_EN["intake.name.alternativeEqualsPrevious"]).toMatch(
      /^This name is already recorded as a previous legal name/,
    );
  });

  it("every conflicting alternative-language item gets a finding", () => {
    const findings = n02(
      alt("Alpha Ltda"),
      prev("Alpha Ltda"),
      alt("Beta Ltda"),
      prev("Beta Ltda"),
      alt("Gamma"),
    );
    expect(findings.map((item) => item.path)).toEqual([
      "otherEntityNames.0.name",
      "otherEntityNames.2.name",
    ]);
  });

  it("a different language tag does not make the name different", () => {
    expect(n02(prev("Alpha Ltda", "pt"), alt("Alpha Ltda", "en"))).toHaveLength(1);
  });

  it("no pair, empty arrays and missing names give no finding", () => {
    expect(n02()).toEqual([]);
    expect(n02(prev("Alpha Ltda"))).toEqual([]);
    expect(n02(alt("Alpha Ltda"))).toEqual([]);
    expect(n02(prev(""), alt(""))).toEqual([]);
    expect(of(run({ ...valid, otherEntityNames: [] }), "ALT_NAME_EQUALS_PREVIOUS")).toEqual([]);
  });

  it("other name pairs are not N-02", () => {
    expect(n02(trading("Alpha"), prev("Alpha"))).toEqual([]);
    expect(n02(trading("Alpha"), alt("Alpha"))).toEqual([]);
    expect(n02(prev("Alpha"), prev("Alpha"))).toEqual([]);
    expect(n02(alt("Alpha"), alt("Alpha"))).toEqual([]);
  });

  it("type changes, removals and reordering are evaluated on the whole collection", () => {
    // Changing the type of the previous name removes the conflict.
    expect(n02(trading("Alpha Ltda"), alt("Alpha Ltda"))).toEqual([]);
    // Changing a previous name creates one.
    expect(n02(prev("Alpha Ltda"), alt("Beta Ltda"))).toEqual([]);
    expect(n02(prev("Beta Ltda"), alt("Beta Ltda"))).toHaveLength(1);
    // Reordered: the finding follows the alternative-language item.
    expect(n02(alt("Beta Ltda"), prev("Beta Ltda"))[0]?.path).toBe("otherEntityNames.0.name");
    // Lower-case type values are the same type (no bypass by letter case).
    expect(
      n02(name("previous_legal_name", "Alpha"), name("Alternative_Language_Legal_Name", "Alpha")),
    ).toHaveLength(1);
  });

  it("the input is not changed and previous names are never touched", () => {
    const names = [prev("Alpha Ltda"), alt("Alpha Ltda")];
    const copy = structuredClone(names);
    run({ ...valid, otherEntityNames: names });
    expect(names).toEqual(copy);
  });

  it("normaliseText keeps letter case, accents and punctuation (the N-02 contract)", () => {
    expect(normaliseText("\u00a0Alpha Ltda\u2003")).toBe("Alpha Ltda");
    expect(normaliseText("ALPHA")).toBe("ALPHA");
    expect(normaliseText("Café")).toBe("Café");
    expect(normaliseText("Alpha-Ltda.")).toBe("Alpha-Ltda.");
  });
});

describe("F5 rule registry", () => {
  it("the three rules are registered once, HARD and not downgradable", () => {
    const rules = listIntakeRules().filter((rule) => ["N-01", "N-02"].includes(rule.req));
    expect(rules.map((rule) => [rule.id, rule.defaultSeverity, rule.downgradable])).toEqual([
      ["SUCCESSOR_NAME_PLACEHOLDER", "HARD", false],
      ["SUCCESSOR_NAME_PUNCT_ONLY", "HARD", false],
      ["ALT_NAME_EQUALS_PREVIOUS", "HARD", false],
    ]);
  });
});

// --------------------------------------------------------------------------- workbook (v1.16)

const record = (
  status: string,
  extra: Partial<CanonicalEntityPayload> = {},
): CanonicalEntityPayload => ({
  ...valid,
  registrationInfo: { registrationStatus: status },
  ...extra,
});
const affecting = (successorEntityName?: string) =>
  eventWith(successorEntityName, { affectedFields: SUCCESSOR_NAME_XPATH });

describe("C000462 workbook evaluation (3.0.2 Report and 3.2.0 Consultation)", () => {
  for (const version of ["3.0.2", "3.2.0"] as const) {
    it(`${version}: statuses`, () => {
      const withName = { successorEntity: { name: "N/A" } };
      for (const status of ["ISSUED", "LAPSED", "RETIRED"])
        expect(evaluateC000462(version, record(status, withName), lists).status).toBe("FAIL");
      for (const status of ["PENDING_TRANSFER", "PENDING_ARCHIVAL", "ANNULLED", "DUPLICATE"])
        expect(evaluateC000462(version, record(status, withName), lists).status).toBe(
          "NOT_APPLICABLE",
        );
    });

    it(`${version}: record-level, affected-field events, unrelated events, nothing present`, () => {
      const result = evaluateC000462(
        version,
        record("ISSUED", { successorEntity: { name: "Beta SA" } }),
        lists,
      );
      expect(result).toMatchObject({
        status: "PASS",
        tag: version === "3.0.2" ? "Report" : "Consultation",
        maturity: "EXCELLENT",
        source: "LOCAL_WORKBOOK_EVALUATION",
      });
      const events = record("LAPSED", { events: [affecting("Beta SA"), affecting("---")] });
      expect(evaluateC000462(version, events, lists)).toMatchObject({
        status: "FAIL",
        failedPaths: ["events.1.successorEntityName"],
      });
      // An event without the SuccessorEntityName affected field is not applicable to the check.
      const unrelated = record("ISSUED", {
        events: [
          eventWith("N/A", {
            affectedFields: "/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName",
          }),
        ],
      });
      expect(evaluateC000462(version, unrelated, lists).status).toBe("NOT_APPLICABLE");
      const longer = record("ISSUED", {
        events: [eventWith("N/A", { affectedFields: `${SUCCESSOR_NAME_XPATH}Extra` })],
      });
      expect(evaluateC000462(version, longer, lists).status).toBe("NOT_APPLICABLE");
      expect(evaluateC000462(version, record("ISSUED"), lists).status).toBe("NOT_APPLICABLE");
      // An applicable event with no name: nothing to fail.
      expect(
        evaluateC000462(version, record("ISSUED", { events: [affecting()] }), lists).status,
      ).toBe("PASS");
      expect(
        evaluateC000462(
          version,
          record("ISSUED", { successorEntity: { name: "Unknown" } }),
          withPlaceholders(undefined),
        ).status,
      ).toBe("NOT_EVALUATED");
    });
  }
});

describe("C000527 3.1.0 workbook evaluation", () => {
  const names = (...items: CanonicalName[]) => ({ otherEntityNames: items });
  it("mutable statuses only", () => {
    for (const status of ["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"])
      expect(evaluateC000527(record(status, names(prev("Alpha"), alt("Alpha")))).status).toBe(
        "FAIL",
      );
    for (const status of ["RETIRED", "DUPLICATE", "ANNULLED", ""])
      expect(evaluateC000527(record(status, names(prev("Alpha"), alt("Alpha")))).status).toBe(
        "NOT_APPLICABLE",
      );
  });

  it("missing names, ordinary duplicate and non-duplicate, literal $EQUALS", () => {
    expect(evaluateC000527(record("ISSUED", names(alt("Alpha")))).status).toBe("NOT_APPLICABLE");
    expect(evaluateC000527(record("ISSUED", names(prev("Alpha")))).status).toBe("NOT_APPLICABLE");
    expect(evaluateC000527(record("ISSUED", names(prev("Alpha"), alt("Beta")))).status).toBe(
      "PASS",
    );
    expect(evaluateC000527(record("ISSUED", names(prev("Alpha"), alt("ALPHA")))).status).toBe(
      "PASS",
    );
    expect(evaluateC000527(record("ISSUED", names(prev("Alpha"), alt("Alpha"))))).toMatchObject({
      status: "FAIL",
      failedPaths: ["otherEntityNames.1.name"],
      version: "3.1.0",
      maturity: "EXPECTED",
    });
  });

  it("CH is excepted; KR needs verification, and needs xml:lang on both names", () => {
    expect(
      evaluateC000527(
        record("ISSUED", { legalJurisdiction: "CH", ...names(prev("Alpha"), alt("Alpha")) }),
      ).status,
    ).toBe("PASS");
    const kr = (language?: string) =>
      record("ISSUED", {
        legalJurisdiction: "KR",
        otherEntityNames: [
          { type: "PREVIOUS_LEGAL_NAME", name: "Alpha", ...(language ? { language } : {}) },
          alt("Alpha", "ko"),
        ],
      });
    expect(evaluateC000527(kr()).status).toBe("NOT_APPLICABLE");
    expect(evaluateC000527(kr("ko")).status).toBe("NEEDS_VERIFICATION");
    expect(
      evaluateC000527(
        record("ISSUED", {
          legalJurisdiction: "KR",
          ...names(prev("Alpha", "ko"), alt("Beta", "en")),
        }),
      ).status,
    ).toBe("NEEDS_VERIFICATION");
  });

  it("the local rule stays stricter: CH and KR duplicates are still HARD at intake", () => {
    for (const legalJurisdiction of ["CH", "KR"])
      expect(
        of(
          run({ ...valid, legalJurisdiction, otherEntityNames: [prev("Alpha"), alt("Alpha")] }),
          "ALT_NAME_EQUALS_PREVIOUS",
        ),
      ).toHaveLength(1);
  });
});

describe("F5 batch and performance", () => {
  it("bulk: 50 rows, 47 accepted, 3 refused with their row numbers", () => {
    const rows: CanonicalEntityPayload[] = Array.from({ length: 50 }, (_unused, index) => ({
      ...valid,
      legalName: `Synthetic Row ${index + 1} B.V.`,
    }));
    rows[6] = { ...rows[6], events: [eventWith("N/A")] };
    rows[18] = { ...rows[18], events: [eventWith("---")] };
    rows[32] = { ...rows[32], otherEntityNames: [prev("Alpha Ltda"), alt("Alpha Ltda")] };
    const result = evaluateBatch(rows, lists, { ...context, channel: "BULK" });
    const refused = result.results
      .map((item, index) => ({
        row: index + 1,
        rules: item.result.hard.map((finding) => finding.rule),
      }))
      .filter((item) => item.rules.length);
    expect(refused).toEqual([
      { row: 7, rules: ["SUCCESSOR_NAME_PLACEHOLDER"] },
      { row: 19, rules: ["SUCCESSOR_NAME_PUNCT_ONLY"] },
      { row: 33, rules: ["ALT_NAME_EQUALS_PREVIOUS"] },
    ]);
  });

  it("oversized input is refused by the engine's input limit (not evaluated, never a pass)", () => {
    const payload = { ...valid, events: Array.from({ length: 1000 }, () => eventWith("N/A")) };
    const result = run(payload);
    expect(result.complete).toBe(false);
    expect(result.unavailable[0]).toMatchObject({ rule: "*", reason: "INVALID_PAYLOAD" });
  });

  it("performance: 200 events and 200 names with 2,000-character values", () => {
    const long = "A".repeat(2000);
    const payload = {
      ...valid,
      events: Array.from({ length: 200 }, (_unused, index) => eventWith(index % 2 ? long : "N/A")),
      otherEntityNames: Array.from({ length: 200 }, (_unused, index) =>
        index % 2 ? prev(`${long}${index}`) : alt(`${long}${index + 1}`),
      ),
    };
    const started = performance.now();
    const result = run(payload);
    const elapsed = performance.now() - started;
    expect(result.complete).toBe(true);
    expect(of(result, "SUCCESSOR_NAME_PLACEHOLDER")).toHaveLength(100);
    expect(of(result, "ALT_NAME_EQUALS_PREVIOUS")).toHaveLength(100);
    expect(elapsed).toBeLessThan(1000);
  });
});

const WORKBOOK = new URL(
  "../../references/2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
  import.meta.url,
);
describe.runIf(existsSync(WORKBOOK))("the v1.16 workbook", () => {
  it("C000462 has 3.0.2 Report and 3.2.0 Consultation; C000527 has only 3.1.0", async () => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(WORKBOOK.pathname);
    const sheet = workbook.getWorksheet("Check Specification");
    const found: string[] = [];
    sheet?.eachRow((row) => {
      const id = row.getCell(2).text;
      if (id === "C000462" || id === "C000527")
        found.push(`${id} ${row.getCell(3).text} ${row.getCell(4).text} ${row.getCell(9).text}`);
    });
    expect(found.sort()).toEqual([
      "C000462 3.0.2 Report EXCELLENT",
      "C000462 3.2.0 Consultation EXCELLENT",
      "C000527 3.1.0 Consultation EXPECTED",
    ]);
  });
});
