import type { DqcRule, RuleEvaluation } from "../types/check.types";
import type { DqcEntityRecord, DqcRelationshipRecord } from "../types/entity.types";
import { parseIsoTimestamp } from "../utils/utc";

const mutable = ["ISSUED", "LAPSED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"];
const transferring = ["PENDING_TRANSFER", "PENDING_ARCHIVAL"];
const specialJurisdictions = ["EU", "UN", "XX"];
const governmentSubcategories = [
  "CENTRAL_GOVERNMENT",
  "STATE_GOVERNMENT",
  "LOCAL_GOVERNMENT",
  "SOCIAL_SECURITY",
];
const present = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

type RecordPredicate = (record: DqcEntityRecord) => boolean;
const always: RecordPredicate = () => true;
const isMutable: RecordPredicate = (record) => mutable.includes(record.registrationStatus ?? "");
const international: RecordPredicate = (record) =>
  record.entityCategory === "INTERNATIONAL_ORGANIZATION" && isMutable(record);
const hasSuccessor: RecordPredicate = (record) => record.successorLeis?.some(present) ?? false;

function rule(
  checkId: string,
  checkVersion: string,
  row: number,
  field: string,
  dependentFields: readonly string[],
  message: string,
  applies: RecordPredicate,
  passes: (record: DqcEntityRecord) => boolean | undefined,
  tag: "Report" | "Consultation" = "Report",
): DqcRule<DqcEntityRecord> {
  const errorCode = checkId + "_INVALID";
  return {
    ruleId: checkId + "@" + checkVersion,
    checkId,
    checkVersion,
    relatedFields: [field],
    dependentFields,
    workflows: ["REGISTRATION", "UPDATE", "TRANSFER_IN", "RENEWAL", "BULK_REGISTRATION"],
    stages: ["VRA", "VLA", "DQM", "PRE_CHECK", "ISSUE", "CDF_UPLOAD"],
    defaultSeverity: tag === "Report" ? "ERROR" : "WARNING",
    errorCode,
    defaultMessage: message,
    source: {
      document: "2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx",
      sheet: "Check Specification",
      row,
    },
    validate(record): RuleEvaluation {
      if (!applies(record)) return { status: "NOT_APPLICABLE" };
      const outcome = passes(record);
      if (outcome === undefined) {
        return {
          status: "NOT_EVALUATED",
          reason: "Required comparison data is absent or invalid.",
        };
      }
      return outcome
        ? { status: "PASS" }
        : { status: "FAIL", issues: [{ field, code: errorCode, message }] };
    },
  };
}

function timestamp(value: string | undefined): number | undefined {
  if (
    !value ||
    !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)
  )
    return;
  const day = parseIsoTimestamp(value.slice(0, 10));
  if (!day || day.toISOString().slice(0, 10) !== value.slice(0, 10)) return;
  return parseIsoTimestamp(value)?.getTime();
}

function compare(
  left: string | undefined,
  right: string | undefined,
  predicate: (leftTime: number, rightTime: number) => boolean,
) {
  const leftTime = timestamp(left);
  const rightTime = timestamp(right);
  if (leftTime === undefined || rightTime === undefined) return;
  return predicate(leftTime, rightTime);
}

const corroborated: RecordPredicate = (r) =>
  ["PARTIALLY_CORROBORATED", "FULLY_CORROBORATED"].includes(r.validationSources ?? "");
const reservedAuthority = (code: string | undefined) =>
  ["RA777777", "RA888888", "RA999999"].includes(code ?? "");
const listedAuthority = (code: string | undefined) => present(code) && !reservedAuthority(code);

export const authorityRules = [
  rule(
    "C000280",
    "3.3.1",
    51,
    "validationSources",
    ["registrationAuthority.code"],
    "Provide partial or full corroboration for this registration authority.",
    (r) =>
      !["RA888888", "RA999999", "RA000413", "RA001124"].includes(
        r.registrationAuthority?.code ?? "",
      ),
    corroborated,
  ),
  rule(
    "C000302",
    "3.2.0",
    68,
    "validationAuthority.code",
    ["validationSources", "registrationStatus"],
    "Provide a validation authority other than RA999999 or RA888888 for a corroborated record.",
    (r) => r.registrationStatus !== "ANNULLED" && corroborated(r),
    (r) =>
      present(r.validationAuthority?.code) &&
      !["RA999999", "RA888888"].includes(r.validationAuthority.code),
  ),
  rule(
    "C000304",
    "3.1.0",
    70,
    "validationAuthority.code",
    ["registrationAuthority.code"],
    "Use a validation authority code other than RA777777, RA888888 or RA999999 with this registration authority.",
    // A JSON null container means "not included", so the check does not apply.
    (r) => listedAuthority(r.registrationAuthority?.code) && r.validationAuthority != null,
    (r) => listedAuthority(r.validationAuthority?.code),
  ),
  rule(
    "C000305",
    "3.1.0",
    71,
    "registrationAuthority.code",
    ["validationAuthority.code"],
    "Use a registration authority code other than RA777777, RA888888 or RA999999 with this validation authority.",
    (r) => listedAuthority(r.validationAuthority?.code) && r.registrationAuthority != null,
    (r) => listedAuthority(r.registrationAuthority?.code),
  ),
  rule(
    "C000341",
    "3.1.0",
    102,
    "validationAuthority.otherName",
    ["validationAuthority.code", "registrationStatus"],
    "Use RA777777 or RA888888 when supplying another validation authority name.",
    (r) =>
      isMutable(r) &&
      present(r.validationAuthority?.code) &&
      present(r.validationAuthority?.otherName),
    (r) => ["RA777777", "RA888888"].includes(r.validationAuthority?.code ?? ""),
  ),
  rule(
    "C000441",
    "3.0.0",
    181,
    "validationAuthorities",
    ["registrationStatus"],
    "Remove RA999999 from the additional validation authorities.",
    (r) => r.registrationStatus === "ISSUED" && Boolean(r.validationAuthorities?.length),
    (r) => {
      const codes = r.validationAuthorities?.map((authority) => authority.code) ?? [];
      if (codes.includes("RA999999")) return false;
      // A missing authority code cannot be checked, so it must not pass.
      return codes.every(present) ? true : undefined;
    },
  ),
  rule(
    "C000448",
    "3.2.0",
    185,
    "validationAuthorities",
    ["validationAuthority.code", "registrationStatus"],
    "Provide an additional validation authority for the selected primary authority.",
    (r) =>
      r.registrationStatus === "ISSUED" &&
      ["RA000091", "RA000412", "RA000533", "RA000754"].includes(r.validationAuthority?.code ?? ""),
    (r) => {
      if (r.validationAuthorities?.some((authority) => present(authority.code))) return true;
      // Entries without any authority code cannot show that the element is really provided.
      return r.validationAuthorities?.length ? undefined : false;
    },
  ),
] as const;

export const recordRules = [
  rule(
    "C000153",
    "3.0.1",
    13,
    "lastUpdateDate",
    ["contentDate", "initialRegistrationDate", "registrationStatus"],
    "Use a last update date between the initial registration date and the CDF content date.",
    (r) => r.registrationStatus !== "ANNULLED",
    (r) => {
      const afterInitial = compare(r.lastUpdateDate, r.initialRegistrationDate, (a, b) => a >= b);
      const beforeContent = compare(r.lastUpdateDate, r.contentDate, (a, b) => a <= b);
      if (afterInitial === false || beforeContent === false) return false;
      if (afterInitial && beforeContent) return true;
    },
  ),
  rule(
    "C000154",
    "3.0.0",
    14,
    "nextRenewalDate",
    ["initialRegistrationDate", "registrationStatus"],
    "Set the next renewal date after the initial registration date.",
    (r) => r.registrationStatus !== "ANNULLED",
    (r) => compare(r.nextRenewalDate, r.initialRegistrationDate, (a, b) => a > b),
  ),
  rule(
    "C000173",
    "3.1.0",
    15,
    "successorLeis",
    ["registrationStatus"],
    "Provide the successor LEI for the duplicate record.",
    (r) => r.registrationStatus === "DUPLICATE",
    hasSuccessor,
  ),
  rule(
    "C000237",
    "3.1.0",
    19,
    "registrationStatus",
    ["entityStatus"],
    "An active entity must have registration status ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL.",
    (r) => r.entityStatus === "ACTIVE",
    isMutable,
  ),
  rule(
    "C000239",
    "3.0.0",
    20,
    "managingLou",
    ["contentOriginator"],
    "Use the same managing LOU as the CDF header originator.",
    always,
    (r) =>
      present(r.managingLou) && present(r.contentOriginator)
        ? r.managingLou === r.contentOriginator
        : undefined,
  ),
  rule(
    "C000240",
    "3.1.1",
    21,
    "registrationStatus",
    ["entityStatus"],
    "Use RETIRED for an inactive entity outside a transfer or archival.",
    (r) => r.entityStatus === "INACTIVE" && !transferring.includes(r.registrationStatus ?? ""),
    (r) => r.registrationStatus === "RETIRED",
  ),
  rule(
    "C000292",
    "3.0.0",
    62,
    "registrationAuthority.entityId",
    ["registrationAuthority.code"],
    "Remove the registration number when the authority is RA999999.",
    (r) => r.registrationAuthority?.code === "RA999999",
    (r) => !present(r.registrationAuthority?.entityId),
  ),
  rule(
    "C000307",
    "3.1.0",
    73,
    "registrationStatus",
    [],
    "Replace the deprecated MERGED registration status.",
    always,
    (r) => (present(r.registrationStatus) ? r.registrationStatus !== "MERGED" : undefined),
  ),
  rule(
    "C000321",
    "3.0.0",
    84,
    "associatedEntity",
    [],
    "Remove the deprecated AssociatedEntity element.",
    always,
    // A JSON null means the container is not included.
    (r) => r.associatedEntity == null,
  ),
  rule(
    "C000327",
    "3.0.0",
    90,
    "entityExpirationDate",
    ["entityExpirationReason"],
    "Remove the deprecated entity expiration date and reason.",
    always,
    (r) => !present(r.entityExpirationDate) && !present(r.entityExpirationReason),
  ),
  rule("C000333", "3.0.0", 94, "entityCategory", [], "Provide an entity category.", always, (r) =>
    present(r.entityCategory),
  ),
  rule(
    "C000337",
    "3.1.0",
    97,
    "successorLeis",
    ["lei"],
    "Use a successor LEI that differs from the LEI of this record.",
    hasSuccessor,
    (r) => (present(r.lei) ? !r.successorLeis?.includes(r.lei) : undefined),
  ),
  rule(
    "C000342",
    "3.0.0",
    103,
    "registrationAuthority.otherName",
    ["registrationAuthority.code", "registrationStatus"],
    "Provide another authority name only when the authority is RA888888.",
    (r) =>
      isMutable(r) &&
      present(r.registrationAuthority?.code) &&
      present(r.registrationAuthority?.otherName),
    (r) => r.registrationAuthority?.code === "RA888888",
  ),
  ...(["3.0.1", "3.1.0"] as const).map((version, index) =>
    rule(
      "C000355",
      version,
      121 + index,
      "entityCreationDate",
      ["contentDate", "entityCategory"],
      "Enter an entity creation date no later than 30 days after the CDF content date.",
      (r) => present(r.entityCreationDate) && (version === "3.1.0" || r.entityCategory !== "FUND"),
      (r) => compare(r.entityCreationDate, r.contentDate, (a, b) => a <= b + 30 * 86400000),
      version === "3.1.0" ? "Consultation" : "Report",
    ),
  ),
  rule(
    "C000359",
    "3.0.0",
    124,
    "entityCategory",
    ["entitySubCategory"],
    "Use the resident government entity category for this government subcategory.",
    (r) => governmentSubcategories.includes(r.entitySubCategory ?? ""),
    (r) => r.entityCategory === "RESIDENT_GOVERNMENT_ENTITY",
  ),
  rule(
    "C000370",
    "3.0.0",
    132,
    "entityCategory",
    ["legalJurisdiction"],
    "Use the international organization category for EU, UN or XX.",
    (r) => specialJurisdictions.includes(r.legalJurisdiction ?? ""),
    (r) => r.entityCategory === "INTERNATIONAL_ORGANIZATION",
  ),
  rule(
    "C000401",
    "3.0.0",
    157,
    "legalAddress.country",
    ["legalJurisdiction", "entityCategory", "registrationStatus"],
    "For a branch, the legal address country must differ from the country of the legal jurisdiction.",
    (r) =>
      r.entityCategory === "BRANCH" && ["ISSUED", "LAPSED"].includes(r.registrationStatus ?? ""),
    (r) =>
      present(r.legalJurisdiction) && present(r.legalAddress?.country)
        ? r.legalJurisdiction.split("-")[0] !== r.legalAddress.country
        : undefined,
  ),
  rule(
    "C000420",
    "3.0.0",
    168,
    "registrationStatus",
    ["entityStatus", "entityCategory"],
    "Use ANNULLED or DUPLICATE for this non-fund entity with NULL status.",
    (r) =>
      r.entityStatus === "NULL" &&
      r.entityCategory !== "FUND" &&
      !transferring.includes(r.registrationStatus ?? ""),
    (r) => ["ANNULLED", "DUPLICATE"].includes(r.registrationStatus ?? ""),
  ),
  rule(
    "C000436",
    "3.0.0",
    176,
    "nextRenewalDate",
    ["contentDate", "registrationStatus"],
    "Use a next renewal date on or before the CDF content day for a lapsed record.",
    (r) => r.registrationStatus === "LAPSED",
    (r) =>
      compare(
        r.nextRenewalDate,
        r.contentDate,
        (a, b) => Math.floor(a / 86400000) <= Math.floor(b / 86400000),
      ),
  ),
  rule(
    "C000487",
    "3.0.0",
    215,
    "registrationStatus",
    ["entityStatus", "entityCategory"],
    "Use a registration status other than LAPSED for a fund in formation.",
    (r) => r.entityStatus === "NULL" && r.entityCategory === "FUND",
    (r) => (present(r.registrationStatus) ? r.registrationStatus !== "LAPSED" : undefined),
  ),
  rule(
    "C000511",
    "3.0.0",
    236,
    "legalJurisdiction",
    ["entityCategory", "registrationStatus"],
    "Use EU, UN or XX as the legal jurisdiction for an international organization.",
    international,
    (r) => specialJurisdictions.includes(r.legalJurisdiction ?? ""),
    "Consultation",
  ),
  rule(
    "C000512",
    "3.0.0",
    237,
    "legalFormCode",
    ["entityCategory", "registrationStatus"],
    "Use legal form code 9999 for this international organization.",
    international,
    (r) => r.legalFormCode === "9999",
    "Consultation",
  ),
] as const;

const closed = ["RETIRED", "DUPLICATE", "ANNULLED"];
const voided = ["DUPLICATE", "ANNULLED"];
const related = (
  record: DqcEntityRecord,
  selected: (relationship: DqcRelationshipRecord) => boolean,
  allowed: (relationship: DqcRelationshipRecord) => boolean,
) => record.reportedRelationships?.filter(selected).every(allowed);
const includesRelationship = (
  r: DqcEntityRecord,
  selected: (relationship: DqcRelationshipRecord) => boolean,
) => r.reportedRelationships?.some(selected) ?? true;
const active = (rr: DqcRelationshipRecord) => rr.relationshipStatus === "ACTIVE";
const inactive = (rr: DqcRelationshipRecord) => rr.relationshipStatus === "INACTIVE";
const pending = (rr: DqcRelationshipRecord) => transferring.includes(rr.registrationStatus ?? "");
const isVoided = (rr: DqcRelationshipRecord) => voided.includes(rr.registrationStatus ?? "");
const countRelationshipPeriods = (rr: DqcRelationshipRecord) =>
  rr.periods?.filter((period) => period.type === "RELATIONSHIP_PERIOD").length ?? 0;

export const relationshipRules = [
  rule(
    "C000254",
    "3.1.0",
    29,
    "reportedRelationships",
    ["registrationStatus"],
    "Mark applicable relationships inactive for the retired LEI.",
    (r) => r.registrationStatus === "RETIRED" && includesRelationship(r, (rr) => !isVoided(rr)),
    (r) => related(r, (rr) => !isVoided(rr), inactive),
  ),
  rule(
    "C000256",
    "3.1.0",
    31,
    "reportedRelationships",
    [],
    "Use RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL for inactive relationships.",
    (r) => includesRelationship(r, inactive),
    (r) => related(r, inactive, (rr) => rr.registrationStatus === "RETIRED" || pending(rr)),
  ),
  rule(
    "C000261",
    "3.1.1",
    36,
    "reportedRelationships",
    ["registrationStatus"],
    "For a lapsed LEI, use relationship registration status LAPSED, RETIRED, DUPLICATE or ANNULLED.",
    (r) => r.registrationStatus === "LAPSED" && includesRelationship(r, alwaysRelationship),
    (r) =>
      related(
        r,
        alwaysRelationship,
        (rr) => rr.registrationStatus === "LAPSED" || closed.includes(rr.registrationStatus ?? ""),
      ),
  ),
  rule(
    "C000270",
    "3.1.2",
    42,
    "reportedRelationships",
    ["registrationStatus"],
    "Match the relationship registration status to the LEI registration status.",
    (r) =>
      transferring.includes(r.registrationStatus ?? "") &&
      includesRelationship(r, alwaysRelationship),
    (r) => related(r, alwaysRelationship, (rr) => rr.registrationStatus === r.registrationStatus),
  ),
  rule(
    "C000274",
    "3.1.1",
    45,
    "reportedRelationships",
    [],
    "Active relationships must have registration status PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL.",
    (r) => includesRelationship(r, active),
    (r) =>
      related(r, active, (rr) =>
        ["PUBLISHED", "LAPSED", ...transferring].includes(rr.registrationStatus ?? ""),
      ),
  ),
  rule(
    "C000331",
    "3.0.0",
    92,
    "reportedRelationships",
    [],
    "Use NULL relationship status for duplicate or annulled relationships.",
    (r) => includesRelationship(r, isVoided),
    (r) => related(r, isVoided, (rr) => rr.relationshipStatus === "NULL"),
  ),
  rule(
    "C000353",
    "3.0.0",
    120,
    "reportedRelationships",
    [],
    "Provide exactly one relationship period for each applicable relationship.",
    (r) => includesRelationship(r, (rr) => countRelationshipPeriods(rr) > 0),
    (r) =>
      related(
        r,
        (rr) => countRelationshipPeriods(rr) > 0,
        (rr) => countRelationshipPeriods(rr) === 1,
      ),
  ),
  rule(
    "C000439",
    "3.0.0",
    178,
    "reportedRelationships",
    ["lei"],
    "Set the relationship start node to the LEI included in the request.",
    (r) => includesRelationship(r, alwaysRelationship),
    (r) =>
      present(r.lei)
        ? related(r, alwaysRelationship, (rr) => rr.startNodeLei === r.lei)
        : undefined,
  ),
  rule(
    "C000498",
    "3.0.0",
    222,
    "reportedRelationships",
    ["registrationStatus"],
    "Match each pending relationship registration status to the LEI registration status.",
    (r) => includesRelationship(r, pending),
    (r) => related(r, pending, (rr) => rr.registrationStatus === r.registrationStatus),
  ),
] as const;

function alwaysRelationship() {
  return true;
}

const tradingNames = "TRADING_OR_OPERATING_NAME";
const previousNames = "PREVIOUS_LEGAL_NAME";
const alternativeNames = "ALTERNATIVE_LANGUAGE_LEGAL_NAME";
const namesOfType = (record: DqcEntityRecord, type: string) =>
  record.otherNames?.filter((name) => name.type === type).map((name) => name.value) ?? [];
const unique = (names: readonly (string | undefined)[]) =>
  names.every(present) && new Set(names).size === names.length;
const activeBranch = (rr: DqcRelationshipRecord) =>
  active(rr) && rr.relationshipType === "IS_INTERNATIONAL_BRANCH_OF";
const exceptionReasonsValid = (r: DqcEntityRecord) =>
  r.reportedExceptions?.every((exception) =>
    ["NO_KNOWN_PERSON", "NO_LEI"].includes(exception.reason ?? ""),
  );
const hasExceptions = (r: DqcEntityRecord) =>
  r.reportedExceptions === undefined || r.reportedExceptions.length > 0;

export const nameAndExceptionRules = [
  rule(
    "C000271",
    "3.1.1",
    43,
    "otherNames",
    ["legalName"],
    "Use distinct trading or operating names that differ from the legal name.",
    (r) => namesOfType(r, tradingNames).length > 0,
    (r) =>
      present(r.legalName)
        ? unique(namesOfType(r, tradingNames)) &&
          !namesOfType(r, tradingNames).includes(r.legalName)
        : undefined,
  ),
  rule(
    "C000284",
    "3.0.1",
    55,
    "entityCategory",
    ["reportedParentRelationships"],
    "Use the branch category for an active international branch relationship.",
    (r) => r.reportedParentRelationships?.some(activeBranch) ?? true,
    (r) => (r.reportedParentRelationships ? r.entityCategory === "BRANCH" : undefined),
  ),
  rule(
    "C000363",
    "3.0.1",
    128,
    "reportedExceptions",
    ["entityCategory"],
    "Use NO_KNOWN_PERSON or NO_LEI for the government entity exception.",
    (r) => r.entityCategory === "RESIDENT_GOVERNMENT_ENTITY" && hasExceptions(r),
    exceptionReasonsValid,
  ),
  rule(
    "C000431",
    "3.0.0",
    172,
    "successorNames",
    ["registrationStatus"],
    "Enter the successor's name in the name field and its LEI in the LEI field.",
    (r) =>
      ["ISSUED", "LAPSED", "RETIRED", "DUPLICATE"].includes(r.registrationStatus ?? "") &&
      (r.successorNames?.some(present) ?? false),
    (r) => r.successorNames?.every((name) => !/^[0-9A-Z]{18}[0-9]{2}$/.test(name)),
  ),
  rule(
    "C000445",
    "3.0.0",
    183,
    "otherNames",
    ["registrationStatus"],
    "Remove repeated previous legal names.",
    (r) => r.registrationStatus !== "ANNULLED" && namesOfType(r, previousNames).length > 0,
    (r) => unique(namesOfType(r, previousNames)),
  ),
  rule(
    "C000458",
    "3.0.1",
    190,
    "reportedExceptions",
    ["entityCategory"],
    "Use NO_KNOWN_PERSON or NO_LEI for the international organization exception.",
    (r) => r.entityCategory === "INTERNATIONAL_ORGANIZATION" && hasExceptions(r),
    exceptionReasonsValid,
  ),
  rule(
    "C000466",
    "3.0.1",
    197,
    "otherNames",
    ["legalName", "legalJurisdiction"],
    "Use distinct alternative-language names that differ from the legal name.",
    (r) => r.legalJurisdiction !== "CH" && namesOfType(r, alternativeNames).length > 0,
    (r) =>
      present(r.legalName)
        ? unique(namesOfType(r, alternativeNames)) &&
          !namesOfType(r, alternativeNames).includes(r.legalName)
        : undefined,
  ),
] as const;
