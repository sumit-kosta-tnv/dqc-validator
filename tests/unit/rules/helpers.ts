import { expect, it } from "vitest";
import { RuleRegistry } from "../../../src/core/ruleRegistry";
import { validateCheck } from "../../../src/core/validationEngine";
import { localDqcRules } from "../../../src/rules/localRules";
import type { CheckStatus } from "../../../src/types/check.types";
import type { DqcEntityRecord, DqcStage } from "../../../src/types/entity.types";
import type { ValidationContext } from "../../../src/types/validation.types";

export const registry = new RuleRegistry(localDqcRules);

export function contextFor(stage: DqcStage = "PRE_CHECK"): ValidationContext {
  return { workflow: "REGISTRATION", stage, now: new Date("2026-01-01T00:00:00Z") };
}

/** Runs one check version through the public engine. Records are `object` so tests can send bad input. */
export function run(
  checkId: string,
  version: string,
  record: object,
  context: ValidationContext = contextFor(),
) {
  const result = validateCheck(checkId, record as DqcEntityRecord, context, registry, version);
  expect(result.checkResults).toHaveLength(1);
  const check = result.checkResults[0];
  if (!check) throw new Error(`No result for ${checkId}@${version}.`);
  return { result, check };
}

export function ruleFor(checkId: string, version: string) {
  const rule = localDqcRules.find((r) => r.checkId === checkId && r.checkVersion === version);
  if (!rule) throw new Error(`Rule ${checkId}@${version} is not registered.`);
  return rule;
}

type Cases = Readonly<Record<string, object>>;

export interface CheckCases {
  readonly pass: Cases;
  readonly fail: Cases;
  readonly notApplicable?: Cases;
  /** Missing data or context: the result must be NOT_EVALUATED and the run incomplete. */
  readonly notEvaluated?: Cases;
}

/**
 * Adds one test per case. Each test asserts the status and what the engine reports:
 * FAIL has a finding with the rule's field, code, severity and message;
 * NOT_EVALUATED makes the run incomplete; NOT_APPLICABLE is listed as skipped.
 */
export function describeCheck(checkId: string, version: string, cases: CheckCases) {
  const rule = ruleFor(checkId, version);
  const expectStatus = (record: object, status: CheckStatus) => {
    const { result, check } = run(checkId, version, record);
    expect(check.status).toBe(status);
    return result;
  };

  for (const [name, record] of Object.entries(cases.pass)) {
    it(`${checkId}@${version} PASS: ${name}`, () => {
      const result = expectStatus(record, "PASS");
      expect(result.complete).toBe(true);
      expect(result.valid).toBe(true);
      expect([...result.errors, ...result.warnings]).toHaveLength(0);
    });
  }
  for (const [name, record] of Object.entries(cases.fail)) {
    it(`${checkId}@${version} FAIL: ${name}`, () => {
      const result = expectStatus(record, "FAIL");
      const findings = [...result.errors, ...result.warnings];
      expect(findings.length).toBeGreaterThan(0);
      for (const finding of findings) {
        expect(finding.severity).toBe(rule.defaultSeverity);
        expect(finding.code).toBe(rule.errorCode);
        expect(finding.field).toBe(rule.relatedFields[0]);
        expect(finding.message.length).toBeGreaterThan(10);
      }
      // A Report check blocks; a Consultation check only warns.
      expect(result.valid).toBe(rule.defaultSeverity !== "ERROR");
    });
  }
  for (const [name, record] of Object.entries(cases.notApplicable ?? {})) {
    it(`${checkId}@${version} NOT_APPLICABLE: ${name}`, () => {
      const result = expectStatus(record, "NOT_APPLICABLE");
      expect(result.skippedChecks).toContainEqual({
        checkId,
        checkVersion: version,
        reason: "NOT_APPLICABLE",
      });
      expect([...result.errors, ...result.warnings]).toHaveLength(0);
    });
  }
  for (const [name, record] of Object.entries(cases.notEvaluated ?? {})) {
    it(`${checkId}@${version} NOT_EVALUATED: ${name}`, () => {
      const result = expectStatus(record, "NOT_EVALUATED");
      expect(result.complete).toBe(false);
      expect(result.valid).toBe(false);
    });
  }
}
