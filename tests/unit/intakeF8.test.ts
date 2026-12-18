// DQC v3.6 F8 (P-08): pure checks of a proposed correction (evaluateCandidate). Synthetic data and
// the golden lists only. The source of the value (a stored GLEIF suggestion) is checked by the
// backend; these tests show that the existing intake rules decide whether the changed record is valid.
import { describe, expect, it } from "vitest";
import {
  applyCandidateChanges,
  evaluateCandidate,
  INTAKE_GOLDEN_LISTS,
  INTAKE_GOLDEN_VALID_ENTITY,
  isCandidatePath,
  type CanonicalEntityPayload,
  type IntakeContext,
} from "../../src";

const context: IntakeContext = {
  channel: "VLA",
  workflow: "REGISTRATION",
  stage: "VLA",
  actorType: "STAFF",
  mode: "ENFORCE",
  now: "2027-01-15T10:00:00.000Z",
};
const it_ = (region: string) => ({
  language: "it",
  line1: "Via Roma 1",
  city: "Milano",
  country: "IT",
  postalCode: "20121",
  region,
});
const italian = (
  region: string,
  extra: Partial<CanonicalEntityPayload> = {},
): CanonicalEntityPayload => ({
  ...INTAKE_GOLDEN_VALID_ENTITY,
  legalJurisdiction: "IT",
  legalAddress: it_(region),
  headquartersAddress: it_(region),
  ...extra,
});
const german = (
  code: string,
  extra: Partial<CanonicalEntityPayload> = {},
): CanonicalEntityPayload => ({
  ...INTAKE_GOLDEN_VALID_ENTITY,
  legalJurisdiction: "DE",
  entityLegalFormCode: code,
  ...extra,
});
const evaluate = (
  payload: CanonicalEntityPayload,
  changes: { path: string; value: string | null }[],
) => evaluateCandidate(payload, changes, INTAKE_GOLDEN_LISTS, context);

describe("F8 candidate paths and in-memory changes", () => {
  it("only allowlisted canonical paths can be changed", () => {
    for (const path of [
      "legalAddress.region",
      "headquartersAddress.region",
      "otherAddress.0.region",
      "otherAddress.12.region",
      "entityLegalFormCode",
    ]) {
      expect(isCandidatePath(path), path).toBe(true);
    }
    for (const path of [
      "__proto__.region",
      "legalAddress.__proto__",
      "constructor.prototype",
      "legalAddress.country",
      "legalAddress.postalCode",
      "otherAddress.01.region",
      "otherAddress.100.region",
      "otherAddress.-1.region",
      "legalName",
      "registrationEntityId",
      "legalAddress.region.x",
      " legalAddress.region",
      "",
      42,
      null,
    ]) {
      expect(isCandidatePath(path), String(path)).toBe(false);
    }
  });

  it("the input record is never changed and the copy holds only the change", () => {
    const payload = italian("IT-MI");
    const before = JSON.stringify(payload);
    const result = applyCandidateChanges(payload, [
      { path: "legalAddress.region", value: "IT-BG" },
    ]);
    expect("payload" in result).toBe(true);
    if (!("payload" in result)) return;
    expect(JSON.stringify(payload)).toBe(before);
    expect(result.payload.legalAddress?.region).toBe("IT-BG");
    expect(result.payload.headquartersAddress?.region).toBe("IT-MI");
    expect(result.payload.legalAddress?.postalCode).toBe("20121");
    expect(result.payload.legalAddress?.country).toBe("IT");
  });

  it("invalid changes are refused: forbidden paths, duplicates, empty, oversized, non-string, too many", () => {
    const payload = italian("IT-MI");
    for (const changes of [
      [],
      [{ path: "__proto__.polluted", value: "x" }],
      [{ path: "legalAddress.region", value: "" }],
      [{ path: "legalAddress.region", value: "A".repeat(501) }],
      [{ path: "legalAddress.region", value: 5 }],
      [
        { path: "legalAddress.region", value: "IT-BG" },
        { path: "legalAddress.region", value: "IT-MI" },
      ],
      [{ path: "entityLegalFormCode", value: null }],
      [{ path: "otherEntityLegalFormName", value: "GmbH" }],
      Array.from({ length: 5 }, () => ({ path: "legalAddress.region", value: "IT-BG" })),
    ] as never[][]) {
      expect(evaluate(payload, changes).status, JSON.stringify(changes).slice(0, 80)).toBe(
        "INVALID",
      );
    }
    expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
  });

  it("a suggestion never creates a missing address", () => {
    const result = evaluate(italian("IT-MI", { otherAddress: [] }), [
      { path: "otherAddress.0.region", value: "IT-BG" },
    ]);
    expect(result.status).toBe("INVALID");
    expect(result.problems).toEqual([{ code: "TARGET_MISSING", path: "otherAddress.0.region" }]);
  });
});

describe("F8 region candidates (A-03, A-04 rules reused)", () => {
  it("a valid region of the address country is accepted; other fields stay", () => {
    const result = evaluate(italian("IT-MI"), [{ path: "legalAddress.region", value: "IT-BG" }]);
    expect(result.status).toBe("ACCEPTED");
    expect(result.blockingFindings).toEqual([]);
    expect(result.payload?.headquartersAddress?.region).toBe("IT-MI");
  });

  it("only the headquarters target changes when the headquarters region is corrected", () => {
    const result = evaluate(italian("IT-MI"), [
      { path: "headquartersAddress.region", value: "IT-BG" },
    ]);
    expect(result.status).toBe("ACCEPTED");
    expect(result.payload?.legalAddress?.region).toBe("IT-MI");
    expect(result.payload?.headquartersAddress?.region).toBe("IT-BG");
  });

  it("a region that is not on the list or belongs to another country is refused by REGION_VALID", () => {
    for (const value of ["IT-XX", "TH-10", "BR-SP"]) {
      const result = evaluate(italian("IT-MI"), [{ path: "legalAddress.region", value }]);
      expect(result.status, value).toBe("REFUSED");
      expect(result.blockingFindings.map((finding) => finding.path)).toContain(
        "legalAddress.region",
      );
    }
  });

  it("REGION_LEVEL: an unapproved level mapping gives a new warning that needs staff acknowledgement", () => {
    // IT-25 (Lombardia) is a region; the golden IT mapping asks for a province and is not approved.
    const result = evaluate(italian("IT-MI"), [{ path: "legalAddress.region", value: "IT-25" }]);
    expect(result.status).toBe("ACCEPTED");
    expect(result.newWarnings.map((finding) => [finding.rule, finding.needsStaffAck])).toEqual([
      ["REGION_LEVEL", true],
    ]);
  });

  it("REGION_LEVEL: an approved mapping with HARD severity refuses the correction", () => {
    const th = (region: string) => ({
      language: "th",
      line1: "Synthetic road 1",
      city: "Bangkok",
      country: "TH",
      postalCode: "10110",
      region,
    });
    const lists = {
      ...INTAKE_GOLDEN_LISTS,
      lists: {
        ...INTAKE_GOLDEN_LISTS.lists,
        INTAKE_SEVERITY: { version: "test", rows: [{ rule: "REGION_LEVEL", severity: "HARD" }] },
      },
    };
    const payload = {
      ...INTAKE_GOLDEN_VALID_ENTITY,
      legalJurisdiction: "TH",
      legalAddress: th("TH-10"),
      headquartersAddress: th("TH-10"),
    };
    const result = evaluateCandidate(
      payload,
      [{ path: "legalAddress.region", value: "TH-S" }],
      lists,
      context,
    );
    expect(result.status).toBe("REFUSED");
    expect(result.blockingFindings.map((finding) => [finding.rule, finding.path])).toContainEqual([
      "REGION_LEVEL",
      "legalAddress.region",
    ]);
  });

  it("other address: only the addressed entry changes", () => {
    const branch = { ...it_("IT-MI"), type: "BRANCH" };
    const result = evaluate(
      italian("IT-MI", { otherAddress: [branch, { ...branch, line1: "Via Po 2" }] }),
      [{ path: "otherAddress.1.region", value: "IT-BG" }],
    );
    expect(result.status).toBe("ACCEPTED");
    expect(result.payload?.otherAddress?.map((item) => item.region)).toEqual(["IT-MI", "IT-BG"]);
  });

  it("without the subdivision list the candidate is not accepted (fail closed)", () => {
    const rest = Object.fromEntries(
      Object.entries(INTAKE_GOLDEN_LISTS.lists).filter(([name]) => name !== "ISO_3166_2"),
    );
    const result = evaluateCandidate(
      italian("IT-MI"),
      [{ path: "legalAddress.region", value: "IT-BG" }],
      { ...INTAKE_GOLDEN_LISTS, lists: rest },
      context,
    );
    expect(result.status).toBe("INCOMPLETE");
  });

  it("a HARD finding on the corrected address blocks; one that the record already had elsewhere does not", () => {
    // The corrected address must be valid as a whole.
    const same = evaluate(italian("IT-MI", { legalAddress: { ...it_("IT-MI"), city: "NA" } }), [
      { path: "legalAddress.region", value: "IT-BG" },
    ]);
    expect(same.status).toBe("REFUSED");
    expect(same.blockingFindings.some((finding) => finding.path.startsWith("legalAddress."))).toBe(
      true,
    );
    // A finding on another address that the record already had is not caused by this change.
    const other = evaluate(
      italian("IT-MI", { headquartersAddress: { ...it_("IT-MI"), city: "NA" } }),
      [{ path: "legalAddress.region", value: "IT-BG" }],
    );
    expect(
      other.after?.hard.some((finding) => finding.path.startsWith("headquartersAddress.")),
    ).toBe(true);
    expect(other.status).toBe("ACCEPTED");
  });
});

describe("F8 legal form candidates (L-01, L-02, L-03 reused)", () => {
  it("an active ELF code of the legal jurisdiction is accepted", () => {
    const result = evaluate(german("2HBR"), [{ path: "entityLegalFormCode", value: "6QQB" }]);
    expect(result.status).toBe("ACCEPTED");
    expect(result.problems).toEqual([]);
  });

  it("an unknown code, an inactive code or a code of another jurisdiction is refused", () => {
    for (const value of ["ZZZZ", "54M6"]) {
      const result = evaluate(german("2HBR"), [{ path: "entityLegalFormCode", value }]);
      expect(result.status, value).toBe("REFUSED");
      expect(result.problems).toEqual([
        { code: "LEGAL_FORM_NOT_ACTIVE", path: "entityLegalFormCode" },
      ]);
    }
  });

  it("8888 and 9999 need the normal legal form edit (free text and evidence are never invented)", () => {
    for (const value of ["8888", "9999"]) {
      const result = evaluate(german("2HBR"), [{ path: "entityLegalFormCode", value }]);
      expect(result.status, value).toBe("REFUSED");
      expect(result.problems[0]?.code).toBe("LEGAL_FORM_NEEDS_EDIT_WORKFLOW");
    }
  });

  it("moving from 8888 with text to a listed code needs the text cleared (dependent change)", () => {
    const from8888 = german("8888", { otherEntityLegalFormName: "Synthetische Sonderform" });
    const kept = evaluate(from8888, [{ path: "entityLegalFormCode", value: "2HBR" }]);
    expect(kept.status).toBe("REFUSED");
    expect(
      kept.blockingFindings.some((finding) => finding.rule === "LEGAL_FORM_TEXT_NOT_EXPECTED"),
    ).toBe(true);
    const cleared = evaluate(from8888, [
      { path: "entityLegalFormCode", value: "2HBR" },
      { path: "otherEntityLegalFormName", value: null },
    ]);
    expect(cleared.status).toBe("ACCEPTED");
    expect(cleared.payload?.otherEntityLegalFormName).toBeUndefined();
  });

  it("without ELF_LIST a legal form candidate is not accepted (fail closed)", () => {
    const rest = Object.fromEntries(
      Object.entries(INTAKE_GOLDEN_LISTS.lists).filter(([name]) => name !== "ELF_LIST"),
    );
    const result = evaluateCandidate(
      german("2HBR"),
      [{ path: "entityLegalFormCode", value: "6QQB" }],
      { ...INTAKE_GOLDEN_LISTS, lists: rest },
      context,
    );
    expect(result.status).toBe("INCOMPLETE");
  });
});

describe("F8 performance", () => {
  it("one candidate evaluation is fast", () => {
    const payload = italian("IT-MI");
    evaluate(payload, [{ path: "legalAddress.region", value: "IT-BG" }]);
    const start = performance.now();
    for (let index = 0; index < 50; index += 1)
      evaluate(payload, [{ path: "legalAddress.region", value: "IT-BG" }]);
    expect((performance.now() - start) / 50).toBeLessThan(20);
  });
});
