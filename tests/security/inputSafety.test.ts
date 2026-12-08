import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validate } from "../../src/core/validationEngine";
import { context, passingRule } from "../fixtures/rules";

describe("input safety", () => {
  const registry = new RuleRegistry([passingRule]);

  it("rejects a forbidden own property", () => {
    const record = Object.create(null) as Record<string, unknown>;
    Object.defineProperty(record, "__proto__", { enumerable: true, value: { polluted: true } });
    const result = validate(record, context, registry);
    expect(result).toMatchObject({ valid: false, complete: false });
  });

  it("rejects excessive nesting", () => {
    const record = { legalAddress: { child: { child: {} } } } as never;
    const result = validate(record, { ...context, limits: { maxObjectDepth: 1 } }, registry);
    expect(result).toMatchObject({ valid: false, complete: false });
  });

  it("turns rule exceptions into incomplete validation", () => {
    const rule = {
      ...passingRule,
      ruleId: "throwing",
      validate: () => {
        throw new Error("private detail");
      },
    };
    const result = validate({}, context, new RuleRegistry([rule]));
    expect(result).toMatchObject({ valid: false, complete: false });
    expect(JSON.stringify(result)).not.toContain("private detail");
  });
});
