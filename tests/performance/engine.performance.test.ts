import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validateBatch } from "../../src/core/validationEngine";
import { context, passingRule } from "../fixtures/rules";

describe("representative engine performance", () => {
  it("validates a bounded 1,000-record batch and reports measured time", () => {
    const records = Array.from({ length: 1_000 }, () => ({ legalName: "Example" }));
    const started = performance.now();
    const result = validateBatch(records, context, new RuleRegistry([passingRule]));
    const elapsed = performance.now() - started;
    console.info(`Measured 1,000-record test batch: ${elapsed.toFixed(2)} ms`);
    expect(result.validRecords).toBe(1_000);
  });
});
