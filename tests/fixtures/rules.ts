import type { DqcRule } from "../../src/types/check.types";
import type { DqcEntityRecord } from "../../src/types/entity.types";

export const passingRule: DqcRule<DqcEntityRecord> = {
  ruleId: "test-legal-name",
  checkId: "C999999",
  checkVersion: "0.0.0-test",
  relatedFields: ["legalName"],
  workflows: ["REGISTRATION"],
  stages: ["CLIENT_SUBMISSION"],
  defaultSeverity: "ERROR",
  errorCode: "TEST_NAME",
  defaultMessage: "Test message.",
  source: { document: "test fixture" },
  validate: (record) =>
    record.legalName
      ? { status: "PASS" }
      : { status: "FAIL", issues: [{ field: "legalName", code: "TEST_NAME" }] },
};

export const context = {
  workflow: "REGISTRATION" as const,
  stage: "CLIENT_SUBMISSION" as const,
  now: new Date("2026-12-08T00:00:00.000Z"),
};
