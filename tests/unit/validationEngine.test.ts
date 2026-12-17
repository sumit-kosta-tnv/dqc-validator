import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validate, validateBatch, validateField } from "../../src/core/validationEngine";
import { context, passingRule } from "../fixtures/rules";

describe("validation engine", () => {
  const registry = new RuleRegistry([passingRule]);

  it("returns a complete pass", () => {
    const result = validate({ legalName: "Example" }, context, registry);
    expect(result).toMatchObject({ valid: true, complete: true });
    expect(result.checkResults[0]?.status).toBe("PASS");
  });

  it("returns a blocking field finding", () => {
    const result = validateField("legalName", {}, context, registry);
    expect(result).toMatchObject({ valid: false, complete: true });
    expect(result.errors[0]).toMatchObject({ code: "TEST_NAME", field: "legalName" });
  });

  it("fails closed when no rules are registered", () => {
    expect(validate({}, context)).toMatchObject({ valid: false, complete: false });
  });

  it("bounds batch size", () => {
    expect(() =>
      validateBatch([{}, {}], { ...context, limits: { maxBatchSize: 1 } }, registry),
    ).toThrow(RangeError);
  });
});

it("does not silently accept a missing requested check alongside a passing rule", () => {
  const registry = new RuleRegistry([passingRule]);
  const result = validate(
    { legalName: "Example" },
    { ...context, requestedChecks: [passingRule.checkId, "C000066"] },
    registry,
  );
  expect(result.checkResults[0]?.status).toBe("PASS");
  expect(result.complete).toBe(false);
  expect(result.unavailableChecks).toMatchObject([
    { checkId: "C000066", reason: "UNSUPPORTED_CHECK" },
  ]);
});

describe("rule result safety", () => {
  const base = { ...passingRule, ruleId: "test-status", checkId: "C999998" };

  it("treats a FAIL without findings as a blocking failure", () => {
    const registry = new RuleRegistry([{ ...base, validate: () => ({ status: "FAIL" as const }) }]);
    const result = validate({ legalName: "Example" }, context, registry);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatchObject({ checkId: "C999998", code: "TEST_NAME" });
  });

  it("turns an unknown rule status into an incomplete ERROR result, never a pass", () => {
    const registry = new RuleRegistry([
      { ...base, validate: () => ({ status: "OK" as unknown as "PASS" }) },
    ]);
    const result = validate({ legalName: "Example" }, context, registry);
    expect(result).toMatchObject({ valid: false, complete: false });
    expect(result.checkResults[0]?.status).toBe("ERROR");
  });

  it("turns a rule exception into ERROR, never a pass", () => {
    const registry = new RuleRegistry([
      {
        ...base,
        validate: () => {
          throw new Error("boom");
        },
      },
    ]);
    const result = validate({ legalName: "Example" }, context, registry);
    expect(result).toMatchObject({ valid: false, complete: false });
    expect(JSON.stringify(result)).not.toContain("boom");
  });

  it("does not evaluate a rule when the pinned reference-list version differs", () => {
    const pinned = {
      ...base,
      requiredReferenceLists: ["Example"],
      requiredReferenceListVersions: { Example: "2.0.0" },
    };
    const registry = new RuleRegistry([pinned]);
    const wrong = validate(
      { legalName: "Example" },
      { ...context, referenceLists: { Example: { version: "1.0.0", data: [] } } },
      registry,
    );
    expect(wrong).toMatchObject({ valid: false, complete: false });
    expect(wrong.checkResults[0]?.status).toBe("NOT_EVALUATED");
    const right = validate(
      { legalName: "Example" },
      { ...context, referenceLists: { Example: { version: "2.0.0", data: [] } } },
      registry,
    );
    expect(right).toMatchObject({ valid: true, complete: true });
  });
});
