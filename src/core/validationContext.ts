import { DEFAULT_RULE_POLICY } from "../policies/defaultPolicy";
import { createReferenceListSnapshot } from "../referenceLists/validation";
import type { ReferenceListSnapshot } from "../types/referenceList.types";
import type { ValidationContext } from "../types/validation.types";

export interface PreparedContext {
  readonly context: ValidationContext;
  readonly referenceLists: ReferenceListSnapshot;
}

export function prepareContext(context: ValidationContext): PreparedContext {
  if (!(context.now instanceof Date) || Number.isNaN(context.now.getTime())) {
    throw new TypeError("Validation context must contain a valid 'now' Date.");
  }
  const referenceLists = createReferenceListSnapshot(context.referenceLists);
  return {
    context: {
      ...context,
      now: new Date(context.now.getTime()),
      referenceLists: referenceLists.lists,
      rulePolicy: context.rulePolicy ?? DEFAULT_RULE_POLICY,
    },
    referenceLists,
  };
}
