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
