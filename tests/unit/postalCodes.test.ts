import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validateCheck } from "../../src/core/validationEngine";
import { localDqcRules } from "../../src/rules/localRules";
import type { DqcEntityRecord } from "../../src/types/entity.types";

// AD patterns copied from the workbook sheets "Postal Codes v1.4.2" and "Postal Codes v1.5.3".
const current = {
  version: "1.4.2",
  data: [
    { country_code: "AD", regex: "^(AD\\d{3})$" },
    { country_code: "XU", regex: "\\d{4}" },
  ],
};
const upcoming = {
  version: "1.5.3",
  data: [
    { country_code: "AD", regex: "^(AD[1-7]\\d{2})$" },
    { country_code: "XU", regex: "\\d{4}" },
  ],
};
const registry = new RuleRegistry(localDqcRules);
const base = { workflow: "REGISTRATION" as const, stage: "PRE_CHECK" as const };
const now = new Date("2026-12-16T00:00:00.000Z");
const issued = (legalAddress: object, headquartersAddress?: object): DqcEntityRecord => ({
  registrationStatus: "ISSUED",
  legalAddress,
  ...(headquartersAddress ? { headquartersAddress } : {}),
});

function run(version: "3.1.2" | "3.2.3", record: DqcEntityRecord, list = current) {
  return validateCheck(
    "C000402",
    record,
    { ...base, now, referenceLists: { "Postal Codes": list } },
    registry,
    version,
  );
}

describe("C000402 postal code format", () => {
  it("3.1.2 (Report) uses Postal Codes v1.4.2 and 3.2.3 (Consultation) uses v1.5.3", () => {
    const record = issued({ country: "AD", postalCode: "AD800" });
    expect(run("3.1.2", record, current).checkResults[0]?.status).toBe("PASS");
    expect(run("3.2.3", record, upcoming).checkResults[0]).toMatchObject({
      status: "FAIL",
      findings: [{ field: "legalAddress.postalCode", code: "POSTAL_CODE_INVALID" }],
    });
  });

  it("does not evaluate a check version against the wrong list version", () => {
    const result = run("3.1.2", issued({ country: "AD", postalCode: "AD800" }), upcoming);
    expect(result.complete).toBe(false);
    expect(result.valid).toBe(false);
    expect(result.checkResults[0]?.status).toBe("NOT_EVALUATED");
    expect(result.unavailableChecks[0]).toMatchObject({ reason: "MISSING_REFERENCE_LIST" });
    expect(result.unavailableChecks[0]?.details).toContain("1.4.2");
  });

  it("is not applicable unless the registration status is ISSUED", () => {
    for (const registrationStatus of [undefined, "LAPSED", "PENDING_TRANSFER", "RETIRED"]) {
      const record: DqcEntityRecord = {
        ...(registrationStatus ? { registrationStatus } : {}),
        legalAddress: { country: "AD", postalCode: "X" },
      };
      expect(run("3.1.2", record).checkResults[0]?.status).toBe("NOT_APPLICABLE");
    }
  });

  it("is not applicable when no address has a listed country and a present postal code", () => {
    expect(run("3.1.2", issued({ country: "AD" })).checkResults[0]?.status).toBe("NOT_APPLICABLE");
    expect(
      run("3.1.2", issued({ country: "AD", postalCode: "  \t" })).checkResults[0]?.status,
    ).toBe("NOT_APPLICABLE");
    const outOfScope = run("3.1.2", issued({ country: "GB", postalCode: "anything" }));
    expect(outOfScope.checkResults[0]?.status).toBe("NOT_APPLICABLE");
    expect(outOfScope.complete).toBe(true);
  });

  it("checks the headquarters address on its own", () => {
    const result = run(
      "3.1.2",
      issued({ country: "GB", postalCode: "SW1A 1AA" }, { country: "AD", postalCode: "AD12" }),
    );
    expect(result.checkResults[0]).toMatchObject({
      status: "FAIL",
      findings: [{ field: "headquartersAddress.postalCode" }],
    });
  });

  it("applies an unanchored list pattern as a full match", () => {
    expect(run("3.1.2", issued({ country: "XU", postalCode: "1234" })).valid).toBe(true);
    expect(
      run("3.1.2", issued({ country: "XU", postalCode: "12345-trailing" })).checkResults[0]?.status,
    ).toBe("FAIL");
  });

  it("does not pass when the list holds an ambiguous or unsafe pattern", () => {
    for (const data of [
      [
        { country_code: "AD", regex: "^AD\\d{3}$" },
        { country_code: "AD", regex: ".*" },
      ],
      [{ country_code: "AD", regex: "^(a)\\1$" }],
      [{ country_code: "AD", regex: "(" }],
    ]) {
      const result = run("3.1.2", issued({ country: "AD", postalCode: "AD100" }), {
        version: "1.4.2",
        data,
      });
      expect(result.checkResults[0]?.status).toBe("NOT_EVALUATED");
      expect(result.valid).toBe(false);
    }
  });
});

describe("C000402 and C000075 follow-up fixes", () => {
  it("reports C000402@3.2.3 (Consultation) as a review-only warning", () => {
    const result = run("3.2.3", issued({ country: "AD", postalCode: "AD800" }), upcoming);
    expect(result.valid).toBe(true);
    expect(result.warnings[0]).toMatchObject({ checkVersion: "3.2.3", severity: "WARNING" });
    expect(result.errors).toHaveLength(0);
  });

  const regionContext = (data: readonly unknown[]) => ({
    ...base,
    now,
    referenceLists: { "ISO 3166-2": { version: "test", data } },
  });
  const region = (value: string, data: readonly unknown[]) =>
    validateCheck(
      "C000075",
      { registrationStatus: "ISSUED", legalAddress: { region: value } },
      regionContext(data),
      registry,
      "3.10.0",
    ).checkResults[0]?.status;

  it("treats a whitespace-only C000075 region as not present", () => {
    expect(region("   ", ["DE-HE"])).toBe("NOT_APPLICABLE");
  });

  it("accepts C000075 list rows that hold the code in a code field", () => {
    expect(region("DE-HE", [{ code: "DE-HE", name: "Hessen" }])).toBe("PASS");
    expect(region("DE-XX", [{ code: "DE-HE", name: "Hessen" }])).toBe("FAIL");
  });
});
