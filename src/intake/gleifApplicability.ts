// DQC v3.6 F3: when GLEIF's checks C000521, C000528 and C000535 apply to a PUBLISHED record,
// exactly as the v3.6 Rule Setting workbook (v1.16) states them. This is not the local intake
// rule: the local rules OTHER_VA_CODE_CURRENT, RA_ONLY_AS_OTHER_VA and ENTITY_ID_INELIGIBLE run
// earlier, during the application, whatever the registration status. Nothing here produces a
// GLEIF result; it only says whether GLEIF's check would look at the record.
//
// - C000521 3.1.0: RegistrationStatus ISSUED and OtherValidationAuthorities present.
//   NOT_APPLICABLE for LAPSED, RETIRED, ANNULLED, PENDING_ARCHIVAL, PENDING_TRANSFER, DUPLICATE,
//   and when OtherValidationAuthorities is absent.
// - C000528 3.0.0: RegistrationStatus ISSUED. NOT_APPLICABLE for LAPSED, PENDING_TRANSFER,
//   PENDING_ARCHIVAL, RETIRED, DUPLICATE, ANNULLED.
// - C000535 3.0.0 (Pre-Check only): RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or
//   PENDING_ARCHIVAL. NOT_APPLICABLE for RETIRED, DUPLICATE, ANNULLED, and when the
//   RegistrationAuthority or RegistrationAuthorityEntityID is absent, or the authority is not on
//   the ineligible list.

import {
  checkIneligibleEntityId,
  isPlaceholderValue,
  isPunctuationOnly,
  type IntakeListSnapshot,
} from "../referenceLists/referenceRules";
import { getAllowedLegalFormsForEntityId } from "./legalForms";
import { addressLanguageFor, languageKey, prepareLanguageCharacters } from "./languages";
import type { CanonicalEntityPayload } from "./types";

export type GleifApplicability =
  | { readonly status: "APPLICABLE" }
  | { readonly status: "NOT_APPLICABLE"; readonly reason: string }
  | { readonly status: "NOT_EVALUATED"; readonly reason: string };

const applicable: GleifApplicability = { status: "APPLICABLE" };
const notApplicable = (reason: string): GleifApplicability => ({
  status: "NOT_APPLICABLE",
  reason,
});
const present = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

export const F3_GLEIF_CHECKS = ["C000521", "C000528", "C000535"] as const;
export type F3GleifCheck = (typeof F3_GLEIF_CHECKS)[number];

export function gleifCheckApplicability(
  check: F3GleifCheck,
  record: CanonicalEntityPayload,
  lists?: IntakeListSnapshot,
): GleifApplicability {
  const status = String(record.registrationInfo?.registrationStatus ?? "")
    .trim()
    .toUpperCase();
  if (check === "C000521") {
    if (status !== "ISSUED") return notApplicable(`RegistrationStatus is ${status || "absent"}.`);
    const others = Array.isArray(record.otherValidationAuthority)
      ? record.otherValidationAuthority.filter((item) => present(item?.registrationAuthorityId))
      : [];
    return others.length ? applicable : notApplicable("OtherValidationAuthorities is absent.");
  }
  if (check === "C000528") {
    return status === "ISSUED"
      ? applicable
      : notApplicable(`RegistrationStatus is ${status || "absent"}.`);
  }
  if (!["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"].includes(status))
    return notApplicable(`RegistrationStatus is ${status || "absent"}.`);
  const ra = String(record.registrationAuthorityId ?? "").trim();
  if (!ra) return notApplicable("RegistrationAuthority is absent.");
  if (!present(record.registrationEntityId))
    return notApplicable("RegistrationAuthorityEntityID is absent.");
  const listed = checkIneligibleEntityId(lists, ra, String(record.registrationEntityId));
  if (!listed)
    return {
      status: "NOT_EVALUATED",
      reason: "Reference list INELIGIBLE_RA_FORMATS is not available.",
    };
  return listed.status === "NOT_LISTED"
    ? notApplicable("RegistrationAuthorityID is not on the ineligible list.")
    : applicable;
}

// DQC v3.6 F4: C000283 (3.5.0 Report and 3.6.0 Consultation; same conditions) and C000541 3.0.0
// (Consultation), as written in workbook v1.16. Applicability only: whether GLEIF's check would
// look at a published record. Never a GLEIF result. Note: C000283 compares local abbreviations
// exactly; the local rule LEGAL_FORM_TEXT_IS_LISTED may be stricter (folded mode).
//
// - C000283: RegistrationStatus ISSUED, OtherLegalForm present, LegalJurisdiction present.
//   NOT_APPLICABLE for LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, ANNULLED.
// - C000541: RegistrationStatus ISSUED, EntityLegalFormCode and RegistrationAuthorityEntityID
//   present, the country part of LegalJurisdiction on ELF_ENTITY_ID_REGEX, and the number
//   matches at least one of that country's patterns.
export const F4_GLEIF_CHECKS = ["C000283", "C000541"] as const;
export type F4GleifCheck = (typeof F4_GLEIF_CHECKS)[number];

export function gleifLegalFormCheckApplicability(
  check: F4GleifCheck,
  record: CanonicalEntityPayload,
  lists?: IntakeListSnapshot,
): GleifApplicability {
  const status = String(record.registrationInfo?.registrationStatus ?? "")
    .trim()
    .toUpperCase();
  if (status !== "ISSUED") return notApplicable(`RegistrationStatus is ${status || "absent"}.`);
  if (check === "C000283") {
    if (!present(record.otherEntityLegalFormName))
      return notApplicable("OtherLegalForm is absent.");
    return present(record.legalJurisdiction)
      ? applicable
      : notApplicable("LegalJurisdiction is absent.");
  }
  if (!present(record.entityLegalFormCode)) return notApplicable("EntityLegalFormCode is absent.");
  if (!present(record.registrationEntityId))
    return notApplicable("RegistrationAuthorityEntityID is absent.");
  const allowed = getAllowedLegalFormsForEntityId(
    record.legalJurisdiction,
    record.registrationEntityId,
    lists,
  );
  if (allowed.status === "UNAVAILABLE") return { status: "NOT_EVALUATED", reason: allowed.reason };
  if (allowed.status === "MATCH") return applicable;
  return notApplicable(
    allowed.status === "NO_MATCH"
      ? "RegistrationAuthorityEntityID matches no pattern for this country."
      : "LegalJurisdiction (country part) is not in scope of the check.",
  );
}

// ---------------------------------------------------------------------------------------------
// DQC v3.6 F5: a local reading of GLEIF checks C000462 and C000527 on a PUBLISHED record, exactly
// as workbook v1.16 states them. It is kept apart from the local intake rules
// (SUCCESSOR_NAME_PLACEHOLDER, SUCCESSOR_NAME_PUNCT_ONLY, ALT_NAME_EQUALS_PREVIOUS), which run on
// every editable application whatever its status. The result is a local evaluation
// (source LOCAL_WORKBOOK_EVALUATION). It is never a GLEIF Pre-Check result and must not be stored
// or shown as one. NEEDS_VERIFICATION means the workbook does not give one clear answer.

export type WorkbookEvaluationStatus =
  | "PASS"
  | "FAIL"
  | "NOT_APPLICABLE"
  | "NOT_EVALUATED"
  | "NEEDS_VERIFICATION";

export interface WorkbookEvaluation {
  readonly check: string;
  readonly version: string;
  readonly tag: "Report" | "Consultation";
  readonly maturity: "EXCELLENT" | "EXPECTED";
  readonly source: "LOCAL_WORKBOOK_EVALUATION";
  readonly status: WorkbookEvaluationStatus;
  readonly reason?: string;
  // Canonical paths of the values that fail.
  readonly failedPaths?: readonly string[];
}

const upper = (value: unknown) => (typeof value === "string" ? value.trim().toUpperCase() : "");

// C000462: two versions in workbook v1.16 with the same precondition, condition and expected
// results: 3.0.2 (Report) and 3.2.0 (Consultation), both EXCELLENT.
export const C000462_VERSIONS = { "3.0.2": "Report", "3.2.0": "Consultation" } as const;
export type C000462Version = keyof typeof C000462_VERSIONS;
export const SUCCESSOR_NAME_XPATH =
  "/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName";
const C000462_STATUSES = new Set(["ISSUED", "LAPSED", "RETIRED"]);
const MAX_WORKBOOK_ITEMS = 500;

// Whether one event names the SuccessorEntityName XPath among its affected fields. The stored
// value is one text; the XPath must appear as a whole entry (not as the start of a longer path).
function eventAffectsSuccessorName(affectedFields: unknown): boolean {
  if (typeof affectedFields !== "string" || !affectedFields) return false;
  const text = affectedFields.slice(0, 20000);
  let from = 0;
  for (;;) {
    const at = text.indexOf(SUCCESSOR_NAME_XPATH, from);
    if (at < 0) return false;
    const next = text.charAt(at + SUCCESSOR_NAME_XPATH.length);
    if (!/[A-Za-z0-9_:/[@]/.test(next)) return true;
    from = at + 1;
  }
}

export function evaluateC000462(
  version: C000462Version,
  record: CanonicalEntityPayload,
  lists?: IntakeListSnapshot,
): WorkbookEvaluation {
  const base = {
    check: "C000462",
    version,
    tag: C000462_VERSIONS[version],
    maturity: "EXCELLENT",
    source: "LOCAL_WORKBOOK_EVALUATION",
  } as const;
  const status = upper(record.registrationInfo?.registrationStatus);
  if (!C000462_STATUSES.has(status))
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: `RegistrationStatus is ${status || "absent"}.`,
    };
  const values: { path: string; value: string }[] = [];
  const recordName = record.successorEntity?.name;
  if (present(recordName)) values.push({ path: "successorEntity.name", value: recordName });
  const events = Array.isArray(record.events) ? record.events.slice(0, MAX_WORKBOOK_ITEMS) : [];
  let applicableEvents = 0;
  events.forEach((event, index) => {
    if (!event || !eventAffectsSuccessorName(event.affectedFields)) return;
    applicableEvents += 1;
    if (present(event.successorEntityName))
      values.push({
        path: `events.${index}.successorEntityName`,
        value: event.successorEntityName,
      });
  });
  if (!present(recordName) && applicableEvents === 0)
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: "No SuccessorEntityName and no event with the SuccessorEntityName affected field.",
    };
  const failedPaths: string[] = [];
  for (const { path, value } of values) {
    if (isPunctuationOnly(value)) {
      failedPaths.push(path);
      continue;
    }
    const placeholder = isPlaceholderValue(lists, value, "successorName");
    if (placeholder === undefined)
      return {
        ...base,
        status: "NOT_EVALUATED",
        reason: "The PLACEHOLDERS list is not available.",
      };
    if (placeholder) failedPaths.push(path);
  }
  return failedPaths.length
    ? { ...base, status: "FAIL", failedPaths }
    : { ...base, status: "PASS" };
}

// C000527 3.1.0 (Consultation, EXPECTED). The requirements cite 3.0.0, which is not in workbook
// v1.16; only 3.1.0 is evaluated here.
// - Precondition: RegistrationStatus $MUTABLE (ISSUED, LAPSED, PENDING_TRANSFER,
//   PENDING_ARCHIVAL), OtherEntityNames present, at least one ALTERNATIVE_LANGUAGE_LEGAL_NAME and
//   one PREVIOUS_LEGAL_NAME. For KR both must also carry xml:lang.
// - CH: PASS (the condition's third branch).
// - Other jurisdictions: FAIL when an alternative-language name $EQUALS (literally, no
//   normalisation) a previous legal name; otherwise PASS.
// - KR: NEEDS_VERIFICATION. The condition passes a KR record when the language-tag count rule
//   holds even if names are equal, but the expected results fail any non-CH record with equal
//   names; and "COUNT(ALL-APPLICABLE NOT $UNIQUE xml:lang)" can be counted in more than one way.
//   No interpretation is chosen here.
const MUTABLE_STATUSES = new Set(["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"]);

export function evaluateC000527(record: CanonicalEntityPayload): WorkbookEvaluation {
  const base = {
    check: "C000527",
    version: "3.1.0",
    tag: "Consultation",
    maturity: "EXPECTED",
    source: "LOCAL_WORKBOOK_EVALUATION",
  } as const;
  const status = upper(record.registrationInfo?.registrationStatus);
  if (!MUTABLE_STATUSES.has(status))
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: `RegistrationStatus is ${status || "absent"}.`,
    };
  const names = Array.isArray(record.otherEntityNames)
    ? record.otherEntityNames.slice(0, MAX_WORKBOOK_ITEMS)
    : [];
  const jurisdiction = upper(record.legalJurisdiction);
  const isKr = jurisdiction === "KR";
  const counted = (type: string) =>
    names.filter(
      (item) =>
        item &&
        upper(item.type) === type &&
        present(item.name) &&
        (!isKr || present(item.language)),
    );
  const alternatives = counted("ALTERNATIVE_LANGUAGE_LEGAL_NAME");
  const previous = counted("PREVIOUS_LEGAL_NAME");
  if (!names.length || !alternatives.length || !previous.length)
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: isKr
        ? "No alternative-language and previous legal name pair with xml:lang."
        : "No alternative-language and previous legal name pair.",
    };
  if (jurisdiction === "CH") return { ...base, status: "PASS", reason: "CH is excepted." };
  if (isKr)
    return {
      ...base,
      status: "NEEDS_VERIFICATION",
      reason: "KR: the workbook condition and expected results differ (language-tag count).",
    };
  const previousNames = new Set(previous.map((item) => item.name));
  const failedPaths: string[] = [];
  names.forEach((item, index) => {
    if (item && upper(item.type) === "ALTERNATIVE_LANGUAGE_LEGAL_NAME" && present(item.name))
      if (previousNames.has(item.name)) failedPaths.push(`otherEntityNames.${index}.name`);
  });
  return failedPaths.length
    ? { ...base, status: "FAIL", failedPaths }
    : { ...base, status: "PASS" };
}

// ---------------------------------------------------------------------------------------------
// DQC F6: local readings of C000519 3.1.0 (T-05) and C000536 3.0.0 (T-06), workbook v1.16. These
// are never GLEIF results. Cases the workbook text does not settle are NEEDS_VERIFICATION.

const ISSUED = "ISSUED";

// C000519 3.1.0 (Consultation, EXCELLENT). Precondition: ISSUED and at least one of the legal and
// headquarters addresses is in scope (ADDRESS_LANGUAGE_BY_COUNTRY) with a language tag.
// Condition: FOR FIELD IN [LegalAddress, HeadquartersAddress] the tag $EQUALS (literal) the
// country language or a regional language of that country.
// Not settled by the workbook (NEEDS_VERIFICATION): the other address is out of scope or has no
// tag; the tag matches only through a local alias (ba for bak, cv for chv).
export function evaluateC000519(
  record: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
): WorkbookEvaluation {
  const base = {
    check: "C000519",
    version: "3.1.0",
    tag: "Consultation",
    maturity: "EXCELLENT",
    source: "LOCAL_WORKBOOK_EVALUATION",
  } as const;
  const status = upper(record.registrationInfo?.registrationStatus);
  if (status !== ISSUED)
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: `RegistrationStatus is ${status || "absent"}.`,
    };
  const failed: string[] = [];
  const unsettled: string[] = [];
  let applicableCount = 0;
  let given = 0;
  for (const path of ["legalAddress", "headquartersAddress"] as const) {
    const address = record[path];
    if (!address || typeof address !== "object") continue;
    given += 1;
    const lookup = addressLanguageFor(lists, address.country);
    if (lookup.status === "UNAVAILABLE")
      return {
        ...base,
        status: "NOT_EVALUATED",
        reason: "ADDRESS_LANGUAGE_BY_COUNTRY is not available.",
      };
    const tag = typeof address.language === "string" ? address.language.trim() : "";
    if (lookup.status === "OUT_OF_SCOPE" || !tag) {
      unsettled.push(
        `${path}: ${lookup.status === "OUT_OF_SCOPE" ? "country out of scope" : "no language tag"}`,
      );
      continue;
    }
    if (!lookup.regionalAvailable)
      return { ...base, status: "NOT_EVALUATED", reason: "REGIONAL_LANGUAGES is not available." };
    applicableCount += 1;
    const literal = [lookup.policy.expected, ...lookup.policy.regional];
    if (literal.includes(tag)) continue;
    if (lookup.policy.accepted.includes(languageKey(tag)))
      unsettled.push(`${path}: ${tag} is accepted only as a local alias or by letter case`);
    else failed.push(`${path}.language`);
  }
  if (!applicableCount)
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: "No legal or headquarters address in scope with a language tag.",
    };
  if (failed.length) return { ...base, status: "FAIL", failedPaths: failed };
  if (unsettled.length || given < 2)
    return {
      ...base,
      status: "NEEDS_VERIFICATION",
      reason: unsettled.join("; ") || "Only one address given.",
    };
  return { ...base, status: "PASS" };
}

// C000536 3.0.0 (Consultation, EXCELLENT). Precondition: ISSUED, OtherLegalForm present and not
// only digits and punctuation, legal address tag present and on LANGUAGE_CHARACTERS.
// Condition: every character within the range of that language ($STRICT_PATTERN_MATCH). The
// workbook text does not name the punctuation row; the requirement (T-06 rule 1) allows it. Text
// that passes only because of punctuation-row characters is NEEDS_VERIFICATION (GLEIF test files
// 15 and 16 settle it).
export function evaluateC000536(
  record: CanonicalEntityPayload,
  lists: IntakeListSnapshot | undefined,
): WorkbookEvaluation {
  const base = {
    check: "C000536",
    version: "3.0.0",
    tag: "Consultation",
    maturity: "EXCELLENT",
    source: "LOCAL_WORKBOOK_EVALUATION",
  } as const;
  const status = upper(record.registrationInfo?.registrationStatus);
  if (status !== ISSUED)
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: `RegistrationStatus is ${status || "absent"}.`,
    };
  const form =
    typeof record.otherEntityLegalFormName === "string" ? record.otherEntityLegalFormName : "";
  if (!form.trim())
    return { ...base, status: "NOT_APPLICABLE", reason: "OtherLegalForm is absent." };
  if (!/\p{L}/u.test(form))
    return {
      ...base,
      status: "NOT_APPLICABLE",
      reason: "OtherLegalForm has only digits and punctuation.",
    };
  const key = languageKey(record.legalAddress?.language);
  if (!key)
    return { ...base, status: "NOT_APPLICABLE", reason: "The legal address has no language tag." };
  const preparation = prepareLanguageCharacters(lists);
  if (!preparation.ok)
    return { ...base, status: "NOT_EVALUATED", reason: "LANGUAGE_CHARACTERS is not usable." };
  const language = preparation.prepared.languages.get(key);
  if (!language)
    return { ...base, status: "NOT_APPLICABLE", reason: `${key} is not on LANGUAGE_CHARACTERS.` };
  let usesPunctuation = false;
  for (const character of form) {
    const codePoint = character.codePointAt(0) as number;
    if (language.characters.has(codePoint)) continue;
    if (preparation.prepared.punctuation.has(codePoint)) {
      usesPunctuation = true;
      continue;
    }
    return { ...base, status: "FAIL", failedPaths: ["otherEntityLegalFormName"] };
  }
  return usesPunctuation
    ? {
        ...base,
        status: "NEEDS_VERIFICATION",
        reason:
          "Passes only with characters from the punctuation row, which the workbook condition does not name.",
      }
    : { ...base, status: "PASS" };
}
