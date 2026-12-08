import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { passingRule } from "../fixtures/rules";

describe("RuleRegistry", () => {
  it("finds rules by workflow, stage, and field", () => {
    const registry = new RuleRegistry([passingRule]);
    expect(
      registry.find({ workflow: "REGISTRATION", stage: "CLIENT_SUBMISSION", field: "legalName" }),
    ).toEqual([passingRule]);
    expect(registry.find({ workflow: "RENEWAL" })).toEqual([]);
  });

  it("rejects duplicate rule IDs", () => {
    expect(() => new RuleRegistry([passingRule, passingRule])).toThrow("Duplicate rule ID");
  });
});

it("rejects separately named registrations for the same check and version", () => {
  expect(() => new RuleRegistry([passingRule, { ...passingRule, ruleId: "alternate" }])).toThrow(
    "Duplicate check version",
  );
});
