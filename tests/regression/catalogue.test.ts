import catalogue from "../../reports/check-catalogue.json";
import { describe, expect, it } from "vitest";

describe("v1.16 catalogue", () => {
  it("contains 249 unique check versions and no implemented claims", () => {
    const identities = new Set(
      catalogue.checks.map((check) => `${check.checkId}@${check.checkVersion}`),
    );
    expect(catalogue.checks).toHaveLength(249);
    expect(identities.size).toBe(249);
    expect(catalogue.checks.some((check) => check.status === "IMPLEMENTED")).toBe(false);
  });
});
