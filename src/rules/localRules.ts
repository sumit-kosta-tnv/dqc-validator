import { RuleRegistry } from "../core/ruleRegistry";
import { checkListPattern, testListPattern } from "../referenceLists/listPatterns";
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

type PostalPattern =
  | { readonly kind: "OUT_OF_SCOPE" }
  | { readonly kind: "UNUSABLE"; readonly reason: string }
  | { readonly kind: "PATTERN"; readonly pattern: RegExp };

// Finds the postal code pattern for one country in the selected list version.
// The workbook applies list patterns as full matches, even when a pattern is not anchored.
function postalPattern(country: string, data: readonly unknown[]): PostalPattern {
  const rows = data.filter(
    (entry): entry is Record<string, unknown> =>
      !!entry &&
      typeof entry === "object" &&
      (entry as Record<string, unknown>)["country_code"] === country,
  );
  if (rows.length === 0) return { kind: "OUT_OF_SCOPE" };
  if (rows.length > 1)
    return { kind: "UNUSABLE", reason: `The list has more than one pattern for ${country}.` };
  const source = rows[0]?.["regex"];
  // The shared list-pattern check (P-03): full match, no "u" flag (GLEIF patterns such as
  // "^(LT\\-)?(\\d{5})$" are invalid in unicode mode), and slow pattern shapes refused.
  if (typeof source !== "string" || source.length === 0)
    return { kind: "UNUSABLE", reason: `The list pattern for ${country} is missing or too long.` };
  const check = checkListPattern(source);
  if (!check.ok) {
    if (check.code === "PATTERN_INVALID")
      return {
        kind: "UNUSABLE",
        reason: `The list pattern for ${country} is not a valid pattern.`,
      };
    if (check.code === "PATTERN_TOO_LONG")
      return {
        kind: "UNUSABLE",
        reason: `The list pattern for ${country} is missing or too long.`,
      };
    return { kind: "UNUSABLE", reason: `The list pattern for ${country} uses unsupported syntax.` };
  }
  return { kind: "PATTERN", pattern: check.regex };
}

// lei:PostalCode $PRESENT means the field exists and is not only whitespace.
function isPresent(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// C000402: 3.1.2 (Report) uses the current list Postal Codes v1.4.2;
// 3.2.3 (Consultation) uses the upcoming list Postal Codes v1.5.3 (workbook Overview sheet).
function postalRule(
  version: string,
  sourceRow: number,
  listVersion: string,
  severity: "ERROR" | "WARNING",
): DqcRule<DqcEntityRecord> {
  const id = "C000402";
  return {
    ruleId: `${id}@${version}`,
    checkId: id,
    checkVersion: version,
    relatedFields: ["legalAddress.postalCode", "headquartersAddress.postalCode"],
    dependentFields: ["legalAddress.country", "headquartersAddress.country", "registrationStatus"],
    workflows,
    stages,
    requiredReferenceLists: ["Postal Codes"],
    requiredReferenceListVersions: { "Postal Codes": listVersion },
    // Report versions block; Consultation versions are review-only warnings, like the other Consultation rules.
    defaultSeverity: severity,
    errorCode: "POSTAL_CODE_INVALID",
    defaultMessage: "Enter a valid postal code for the selected country.",
    source: {
      document: "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
      sheet: "Check Specification",
      row: sourceRow,
    },
    // Precondition: lei:RegistrationStatus IN ['ISSUED'].
    applicability: (record, context) =>
      ["PRE_CHECK", "ISSUE", "CDF_UPLOAD", "VLA", "DQM"].includes(context.stage) &&
      record.registrationStatus === "ISSUED",
    validate: (record, context) => {
      const issues = [];
      let evaluated = 0;
      for (const [field, address] of [
        ["legalAddress", record.legalAddress],
        ["headquartersAddress", record.headquartersAddress],
      ] as const) {
        // An address is in scope only when its country is present, listed, and its postal code is present.
        if (!isPresent(address?.country) || !isPresent(address?.postalCode)) continue;
        const found = postalPattern(address.country, listData(context, "Postal Codes"));
        if (found.kind === "OUT_OF_SCOPE") continue;
        if (found.kind === "UNUSABLE") return { status: "NOT_EVALUATED", reason: found.reason };
        evaluated += 1;
        if (testListPattern(found.pattern, address.postalCode) !== true)
          issues.push({
            field: `${field}.postalCode`,
            code: "POSTAL_CODE_INVALID",
            message: `Enter a valid ${field === "legalAddress" ? "legal" : "headquarters"} address postal code for ${address.country}.`,
          });
      }
      if (evaluated === 0) return { status: "NOT_APPLICABLE" };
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
      // $PRESENT: a missing or whitespace-only name fails, with its own message.
      if (typeof name !== "string" || !name.trim()) {
        return fail("legalName", "LEGAL_NAME_IMPLAUSIBLE", "Enter the legal name of the entity.");
      }
      if (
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
      // Precondition: lei:LegalAddress/lei:Region $PRESENT (not only whitespace).
      if (!isPresent(region)) return { status: "NOT_APPLICABLE" };
      const codes = listData(context, "ISO 3166-2");
      if (!codes.length)
        return { status: "NOT_EVALUATED", reason: "The ISO 3166-2 reference list is empty." };
      // List entries may be plain codes or rows with a "code" field.
      const valid = codes.some(
        (item) =>
          item === region ||
          (!!item &&
            typeof item === "object" &&
            (item as Record<string, unknown>)["code"] === region),
      );
      return valid
        ? { status: "PASS" }
        : fail(
            "legalAddress.region",
            "LEGAL_REGION_INVALID",
            "Select a region code from the ISO 3166-2 list.",
          );
    },
  },
  postalRule("3.2.3", 158, "1.5.3", "WARNING"),
  postalRule("3.1.2", 159, "1.4.2", "ERROR"),
  ...recordRules,
  ...authorityRules,
  ...relationshipRules,
  ...nameAndExceptionRules,
];

export const workbookRuleRegistry = new RuleRegistry(
  localDqcRules.filter((rule) => rule.checkId !== "C000402"),
);

// These checks use fields available in a submission without a published CDF or reference lists.
const submissionChecks = new Set(["C000020@3.0.0", "C000292@3.0.0", "C000333@3.0.0"]);
export const entitySubmissionRuleRegistry = new RuleRegistry(
  localDqcRules
    .filter((rule) => submissionChecks.has(rule.ruleId))
    .map((rule) => ({
      ...rule,
      stages: [...new Set(["CLIENT_SUBMISSION" as const, ...rule.stages])],
    })),
);
