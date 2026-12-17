import catalogue from "../../reports/check-catalogue.json";
import { describe, expect, it } from "vitest";
import { localDqcRules } from "../../src/rules/localRules";

describe("v1.16 catalogue", () => {
  it("contains 249 unique check versions and no implemented claims", () => {
    const identities = new Set(
      catalogue.checks.map((check) => `${check.checkId}@${check.checkVersion}`),
    );
    expect(catalogue.checks).toHaveLength(249);
    expect(identities.size).toBe(249);
    expect(catalogue.checks.some((check) => check.status === "IMPLEMENTED")).toBe(false);
  });

  it("binds every registered rule to an exact workbook check version and source row", () => {
    const catalogueByIdentity = new Map(
      catalogue.checks.map((check) => [`${check.checkId}@${check.checkVersion}`, check]),
    );

    for (const rule of localDqcRules) {
      const check = catalogueByIdentity.get(`${rule.checkId}@${rule.checkVersion}`);
      expect(check, `Missing catalogue entry for ${rule.ruleId}`).toBeDefined();
      expect(rule.source.document).toBe(check?.source.document);
      expect(rule.source.sheet).toBe(check?.source.sheet);
      expect(rule.source.row).toBe(check?.source.row);
    }
  });
});
