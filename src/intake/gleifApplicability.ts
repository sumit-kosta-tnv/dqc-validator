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

import { checkIneligibleEntityId, type IntakeListSnapshot } from "../referenceLists/referenceRules";
import { getAllowedLegalFormsForEntityId } from "./legalForms";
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
const present = (value: unknown) => typeof value === "string" && value.trim() !== "";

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
