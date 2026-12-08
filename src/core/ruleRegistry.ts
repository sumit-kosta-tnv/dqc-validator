import type { DqcRule } from "../types/check.types";
import type { DqcStage, DqcWorkflow } from "../types/entity.types";

export interface RuleQuery {
  readonly workflow?: DqcWorkflow;
  readonly stage?: DqcStage;
  readonly field?: string;
  readonly checkId?: string;
  readonly checkVersion?: string;
}

export class RuleRegistry<TRecord extends object = object> {
  readonly #rules: readonly DqcRule<TRecord>[];

  constructor(rules: readonly DqcRule<TRecord>[] = []) {
    const ruleIds = new Set<string>();
    const checkVersions = new Set<string>();
    for (const rule of rules) {
      if (ruleIds.has(rule.ruleId)) throw new Error(`Duplicate rule ID: ${rule.ruleId}`);
      ruleIds.add(rule.ruleId);
      const checkVersion = JSON.stringify([rule.checkId, rule.checkVersion]);
      if (checkVersions.has(checkVersion)) {
        throw new Error(`Duplicate check version: ${rule.checkId}@${rule.checkVersion}`);
      }
      checkVersions.add(checkVersion);
    }
    this.#rules = Object.freeze([...rules]);
  }

  get rules(): readonly DqcRule<TRecord>[] {
    return this.#rules;
  }

  find(query: RuleQuery = {}): readonly DqcRule<TRecord>[] {
    return this.#rules.filter((rule) => {
      if (query.workflow && !rule.workflows.includes(query.workflow)) return false;
      if (query.stage && !rule.stages.includes(query.stage)) return false;
      if (query.checkId && rule.checkId !== query.checkId) return false;
      if (query.checkVersion && rule.checkVersion !== query.checkVersion) return false;
      if (
        query.field &&
        !rule.relatedFields.includes(query.field) &&
        !rule.dependentFields?.includes(query.field)
      )
        return false;
      return true;
    });
  }
}
