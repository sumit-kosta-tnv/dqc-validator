import { describe, expect, it } from "vitest";
import { validate, validateField } from "../../../src/core/validationEngine";
import { entitySubmissionRuleRegistry } from "../../../src/rules/localRules";
import { contextFor } from "./helpers";

// The client form runs C000020, C000292 and C000333 at CLIENT_SUBMISSION.
const form = contextFor("CLIENT_SUBMISSION");
const good = {
  legalName: "Acme Ltd",
  entityCategory: "GENERAL",
  registrationAuthority: { code: "RA999999" },
};

describe("form checks at CLIENT_SUBMISSION", () => {
  it("passes a good new registration without a registration status", () => {
    const result = validate(good, form, entitySubmissionRuleRegistry);
    expect(result.valid).toBe(true);
    expect(result.complete).toBe(true);
    expect(result.checkResults.map((r) => `${r.ruleId}:${r.status}`).sort()).toEqual([
      "C000020@3.0.0:PASS",
      "C000292@3.0.0:PASS",
      "C000333@3.0.0:PASS",
    ]);
  });

  it("blocks each bad field with its own message", () => {
    const result = validate(
      {
        legalName: "n/a",
        registrationAuthority: { code: "RA999999", entityId: "12345" },
      },
      form,
      entitySubmissionRuleRegistry,
    );
    expect(result.valid).toBe(false);
    expect(result.errors.map((e) => [e.checkId, e.field, e.message]).sort()).toEqual([
      [
        "C000020",
        "legalName",
        "Enter the actual legal name instead of a placeholder or punctuation.",
      ],
      [
        "C000292",
        "registrationAuthority.entityId",
        "Remove the registration number when the authority is RA999999.",
      ],
      ["C000333", "entityCategory", "Provide an entity category."],
    ]);
  });

  it("validates one field: changing the authority code runs C000292", () => {
    const record = { ...good, registrationAuthority: { code: "RA999999", entityId: "1" } };
    const byCode = validateField(
      "registrationAuthority.code",
      record,
      form,
      entitySubmissionRuleRegistry,
    );
    expect(byCode.checkResults.map((r) => r.checkId)).toEqual(["C000292"]);
    expect(byCode.valid).toBe(false);
  });
});
