import type { RulePolicy } from "../types/validation.types";

export const DEFAULT_RULE_POLICY: RulePolicy = Object.freeze({
  blockingSeverities: Object.freeze(["ERROR"] as const),
});
