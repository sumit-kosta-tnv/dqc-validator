import { RuleRegistry } from "../core/ruleRegistry";
import type { DqcRule } from "../types/check.types";
import type { DqcEntityRecord } from "../types/entity.types";

import {
  authorityRules,
  nameAndExceptionRules,
  recordRules,
  relationshipRules,
} from "./recordRules";

const workflows = [
  "REGISTRATION",
  "RENEWAL",
  "UPDATE",
  "TRANSFER_IN",
  "BULK_REGISTRATION",
] as const;
const stages = [
  "CLIENT_SUBMISSION",
  "VRA",
  "VLA",
  "DQM",
  "PRE_CHECK",
  "ISSUE",
  "CDF_UPLOAD",
] as const;
const mutable = new Set(["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"]);
const punctuationOnly = /^[\p{P}\p{S}\s]+$/u;

function fail(field: string, code: string, message: string) {
  return { status: "FAIL" as const, issues: [{ field, code, message }] };
}

function listData(context: Parameters<NonNullable<DqcRule["validate"]>>[1], list: string) {
  return context.referenceLists?.[list]?.data ?? [];
}

function postalPattern(country: string, data: readonly unknown[]): RegExp | undefined {
  for (const entry of data) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    if (row["country_code"] !== country || typeof row["regex"] !== "string") continue;
    const source = row["regex"];
    if (source.length > 512 || /\\[1-9]|\(\?[=!<]|\(\?>/.test(source)) continue;
    try {
      return new RegExp(source, "u");
    } catch {
      return undefined;
    }
  }
}

function postalRule(version: string): DqcRule<DqcEntityRecord> {
  const id = "C000402";
  return {
    ruleId: `${id}@${version}`,
    checkId: id,
    checkVersion: version,
    relatedFields: ["legalAddress.postalCode", "headquartersAddress.postalCode"],
    dependentFields: ["legalAddress.country", "headquartersAddress.country"],
    workflows,
    stages,
    requiredReferenceLists: ["Postal Codes"],
    defaultSeverity: "ERROR",
    errorCode: "POSTAL_CODE_INVALID",
    defaultMessage: "Enter a valid postal code for the selected country.",
    source: {
      document: "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
      sheet: "Check Specification",
      row: 170,
    },
    applicability: (_record, context) =>
      ["PRE_CHECK", "ISSUE", "CDF_UPLOAD", "VLA", "DQM"].includes(context.stage),
    validate: (record, context) => {
      const issues = [];
      for (const [field, address] of [
        ["legalAddress", record.legalAddress],
        ["headquartersAddress", record.headquartersAddress],
      ] as const) {
        if (!address?.country) continue;
        const pattern = postalPattern(address.country, listData(context, "Postal Codes"));
        if (!pattern)
          return {
            status: "NOT_EVALUATED",
            reason: `Postal code pattern for ${address.country} is absent from the selected list version.`,
          };
        if (!address.postalCode || !pattern.test(address.postalCode))
          issues.push({
            field: `${field}.postalCode`,
            code: "POSTAL_CODE_INVALID",
            message: `Enter a valid ${field === "legalAddress" ? "legal" : "headquarters"} address postal code for ${address.country}.`,
          });
      }
      return issues.length ? { status: "FAIL", issues } : { status: "PASS" };
    },
  };
}

export const localDqcRules: readonly DqcRule<DqcEntityRecord>[] = [
  {
    ruleId: "C000020@3.0.0",
    checkId: "C000020",
    checkVersion: "3.0.0",
    relatedFields: ["legalName"],
    workflows,
    stages,
    defaultSeverity: "ERROR",
    errorCode: "LEGAL_NAME_IMPLAUSIBLE",
    defaultMessage: "Enter the actual legal name of the entity.",
    source: {
      document: "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
      sheet: "Check Specification",
      row: 7,
    },
    applicability: (record) => record.registrationStatus !== "ANNULLED",
    validate: (record) => {
      const name = record.legalName;
      if (
        typeof name !== "string" ||
        !name.trim() ||
        ["NOT AVAILABLE", "N.A.", "N/A"].includes(name.trim().toUpperCase()) ||
        punctuationOnly.test(name)
      ) {
        return fail(
          "legalName",
          "LEGAL_NAME_IMPLAUSIBLE",
          "Enter the actual legal name instead of a placeholder or punctuation.",
        );
      }
      return { status: "PASS" };
    },
  },
  {
    ruleId: "C000075@3.10.0",
    checkId: "C000075",
    checkVersion: "3.10.0",
    relatedFields: ["legalAddress.region"],
    workflows,
    stages,
    requiredReferenceLists: ["ISO 3166-2"],
    defaultSeverity: "ERROR",
    errorCode: "LEGAL_REGION_INVALID",
    defaultMessage: "Select a valid legal address region.",
    source: {
      document: "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
      sheet: "Check Specification",
      row: 9,
    },
    applicability: (record) => mutable.has(record.registrationStatus ?? ""),
    validate: (record, context) => {
      const region = record.legalAddress?.region;
      if (!region) return { status: "NOT_APPLICABLE" };
      const codes = listData(context, "ISO 3166-2");
      if (!codes.length)
        return { status: "NOT_EVALUATED", reason: "The ISO 3166-2 reference list is empty." };
      const valid = codes.some((item) => item === region);
      return valid
        ? { status: "PASS" }
        : fail(
            "legalAddress.region",
            "LEGAL_REGION_INVALID",
            "Select a region code from the ISO 3166-2 list.",
          );
    },
  },
  postalRule("3.2.3"),
  postalRule("3.1.2"),
  ...recordRules,
  ...authorityRules,
  ...relationshipRules,
  ...nameAndExceptionRules,
];

export const workbookRuleRegistry = new RuleRegistry(
  localDqcRules.filter((rule) => rule.checkId !== "C000402"),
);
