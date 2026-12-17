import { describe, expect, it } from "vitest";
import { describeCheck, run, ruleFor } from "./helpers";

const ird = "2020-01-02T00:00:00Z";
const cd = "2020-02-01T00:00:00Z";

// Row 13. ContentDate >= LastUpdateDate >= InitialRegistrationDate, to the millisecond.
describe("C000153@3.0.1 last update date order", () => {
  const base = { registrationStatus: "ISSUED", initialRegistrationDate: ird, contentDate: cd };
  describeCheck("C000153", "3.0.1", {
    pass: {
      "last update equals content date": { ...base, lastUpdateDate: cd },
      "last update equals initial registration date": { ...base, lastUpdateDate: ird },
      "retired record in order": { ...base, registrationStatus: "RETIRED", lastUpdateDate: cd },
    },
    fail: {
      "last update 1 ms after content date": {
        ...base,
        lastUpdateDate: "2020-02-01T00:00:00.001Z",
      },
      "last update 1 ms before initial registration": {
        ...base,
        lastUpdateDate: "2020-01-01T23:59:59.999Z",
      },
      "last update after content date while initial date is missing": {
        registrationStatus: "ISSUED",
        contentDate: cd,
        lastUpdateDate: "2020-03-01T00:00:00Z",
      },
    },
    notApplicable: { "annulled record": { ...base, registrationStatus: "ANNULLED" } },
    notEvaluated: {
      "content date missing": { ...base, contentDate: undefined, lastUpdateDate: cd },
      "impossible calendar date": { ...base, lastUpdateDate: "2020-01-32" },
      "timestamp without a time zone": { ...base, lastUpdateDate: "2020-01-20T00:00:00" },
    },
  });
});

// Row 14. NextRenewalDate > InitialRegistrationDate.
describe("C000154@3.0.0 next renewal after initial registration", () => {
  const base = { registrationStatus: "ISSUED", initialRegistrationDate: ird };
  describeCheck("C000154", "3.0.0", {
    pass: { "1 ms later": { ...base, nextRenewalDate: "2020-01-02T00:00:00.001Z" } },
    fail: {
      "equal dates": { ...base, nextRenewalDate: ird },
      "renewal before registration": { ...base, nextRenewalDate: "2019-12-31T00:00:00Z" },
    },
    notApplicable: { "annulled record": { ...base, registrationStatus: "ANNULLED" } },
    notEvaluated: { "next renewal date missing": base },
  });
});

// Row 15. DUPLICATE needs a SuccessorLEI.
describe("C000173@3.1.0 duplicate has a successor LEI", () => {
  describeCheck("C000173", "3.1.0", {
    pass: {
      "duplicate with successor": {
        registrationStatus: "DUPLICATE",
        successorLeis: ["5493001KJTIIGC8Y1R12"],
      },
    },
    fail: {
      "no successor container": { registrationStatus: "DUPLICATE" },
      "empty successor list": { registrationStatus: "DUPLICATE", successorLeis: [] },
      "whitespace-only successor": { registrationStatus: "DUPLICATE", successorLeis: [" "] },
    },
    notApplicable: {
      "issued record": { registrationStatus: "ISSUED" },
      "registration status missing": {},
    },
  });
});

// Row 19. ACTIVE entity needs a mutable registration status.
describe("C000237@3.1.0 active entity has mutable status", () => {
  describeCheck("C000237", "3.1.0", {
    pass: {
      issued: { entityStatus: "ACTIVE", registrationStatus: "ISSUED" },
      "pending archival": { entityStatus: "ACTIVE", registrationStatus: "PENDING_ARCHIVAL" },
    },
    fail: {
      retired: { entityStatus: "ACTIVE", registrationStatus: "RETIRED" },
      annulled: { entityStatus: "ACTIVE", registrationStatus: "ANNULLED" },
      "registration status missing": { entityStatus: "ACTIVE" },
    },
    notApplicable: {
      "inactive entity": { entityStatus: "INACTIVE", registrationStatus: "RETIRED" },
      "NULL entity status": { entityStatus: "NULL", registrationStatus: "ANNULLED" },
      "entity status missing": { registrationStatus: "RETIRED" },
    },
  });
});

// Row 20. ManagingLOU EQUALS header Originator; never NOT_APPLICABLE.
describe("C000239@3.0.0 managing LOU equals file originator", () => {
  describeCheck("C000239", "3.0.0", {
    pass: {
      "same LOU": {
        managingLou: "529900T8BM49AURSDO55",
        contentOriginator: "529900T8BM49AURSDO55",
      },
    },
    fail: {
      "different LOU": { managingLou: "A", contentOriginator: "B" },
      "case differs (EQUALS is exact)": { managingLou: "abc", contentOriginator: "ABC" },
    },
    notEvaluated: {
      "originator missing (no CDF header)": { managingLou: "A" },
      "managing LOU missing": { contentOriginator: "A" },
    },
  });
});

// Row 21. INACTIVE entity outside transfer/archival must be RETIRED.
describe("C000240@3.1.1 inactive entity is retired", () => {
  describeCheck("C000240", "3.1.1", {
    pass: { retired: { entityStatus: "INACTIVE", registrationStatus: "RETIRED" } },
    fail: {
      issued: { entityStatus: "INACTIVE", registrationStatus: "ISSUED" },
      duplicate: { entityStatus: "INACTIVE", registrationStatus: "DUPLICATE" },
    },
    notApplicable: {
      "active entity": { entityStatus: "ACTIVE", registrationStatus: "ISSUED" },
      "pending transfer": { entityStatus: "INACTIVE", registrationStatus: "PENDING_TRANSFER" },
      "pending archival": { entityStatus: "INACTIVE", registrationStatus: "PENDING_ARCHIVAL" },
    },
  });
});

// Row 62. RA999999 must not have a RegistrationAuthorityEntityID ($PRESENT = not only whitespace).
describe("C000292@3.0.0 no entity ID with RA999999", () => {
  describeCheck("C000292", "3.0.0", {
    pass: {
      "no entity ID": { registrationAuthority: { code: "RA999999" } },
      "empty entity ID from a form": { registrationAuthority: { code: "RA999999", entityId: "" } },
      "whitespace-only entity ID is not present": {
        registrationAuthority: { code: "RA999999", entityId: "  " },
      },
    },
    fail: {
      "entity ID given": { registrationAuthority: { code: "RA999999", entityId: "12345" } },
    },
    notApplicable: {
      "other authority": { registrationAuthority: { code: "RA000585", entityId: "12345" } },
      "no authority": {},
      "lower-case code is not RA999999 (exact match)": {
        registrationAuthority: { code: "ra999999", entityId: "12345" },
      },
    },
  });
});

// Row 73. Deprecated MERGED status.
describe("C000307@3.1.0 MERGED is not used", () => {
  describeCheck("C000307", "3.1.0", {
    pass: {
      issued: { registrationStatus: "ISSUED" },
      annulled: { registrationStatus: "ANNULLED" },
    },
    fail: { merged: { registrationStatus: "MERGED" } },
    notEvaluated: { "registration status missing": {} },
  });
});

// Row 84. AssociatedEntity container must not be present.
describe("C000321@3.0.0 AssociatedEntity is absent", () => {
  describeCheck("C000321", "3.0.0", {
    pass: { absent: {}, "JSON null means not included": { associatedEntity: null } },
    fail: {
      "empty container": { associatedEntity: {} },
      "container with data": { associatedEntity: { name: "Old parent" } },
    },
  });
});

// Row 90. EntityExpirationDate and EntityExpirationReason must not be populated.
describe("C000327@3.0.0 expiration fields are absent", () => {
  describeCheck("C000327", "3.0.0", {
    pass: { absent: {}, "empty strings": { entityExpirationDate: "", entityExpirationReason: "" } },
    fail: {
      "date only": { entityExpirationDate: "2020-01-01" },
      "reason only": { entityExpirationReason: "DISSOLVED" },
      both: { entityExpirationDate: "2020-01-01", entityExpirationReason: "DISSOLVED" },
    },
  });
});

// Row 94. EntityCategory must be present.
describe("C000333@3.0.0 entity category is present", () => {
  describeCheck("C000333", "3.0.0", {
    pass: { general: { entityCategory: "GENERAL" } },
    fail: {
      missing: {},
      empty: { entityCategory: "" },
      "whitespace only": { entityCategory: "  " },
    },
  });
});

// Row 97. SuccessorLEI NOT EQUALS LEI.
describe("C000337@3.1.0 successor LEI differs from own LEI", () => {
  describeCheck("C000337", "3.1.0", {
    pass: { different: { lei: "A", successorLeis: ["B"] } },
    fail: {
      same: { lei: "A", successorLeis: ["A"] },
      "one of several is the same": { lei: "A", successorLeis: ["B", "A"] },
    },
    notApplicable: {
      "no successor": { lei: "A" },
      "only blank successors": { lei: "A", successorLeis: [" "] },
    },
    notEvaluated: { "own LEI missing": { successorLeis: ["B"] } },
  });
});

// Row 103. OtherRegistrationAuthorityID only with RA888888 (mutable records).
describe("C000342@3.0.0 other registration authority name only with RA888888", () => {
  const issued = { registrationStatus: "ISSUED" };
  describeCheck("C000342", "3.0.0", {
    pass: { RA888888: { ...issued, registrationAuthority: { code: "RA888888", otherName: "X" } } },
    fail: {
      "listed authority with other name": {
        ...issued,
        registrationAuthority: { code: "RA000585", otherName: "X" },
      },
      "RA777777 is not allowed here (unlike C000341)": {
        ...issued,
        registrationAuthority: { code: "RA777777", otherName: "X" },
      },
    },
    notApplicable: {
      "retired record": {
        registrationStatus: "RETIRED",
        registrationAuthority: { code: "RA000585", otherName: "X" },
      },
      "no other name": { ...issued, registrationAuthority: { code: "RA000585" } },
      "whitespace other name": {
        ...issued,
        registrationAuthority: { code: "RA000585", otherName: " " },
      },
      "authority code missing": { ...issued, registrationAuthority: { otherName: "X" } },
    },
  });
});

// Rows 121 and 122. ContentDate + 30 D >= EntityCreationDate. 3.0.1 excludes FUND; 3.1.0 does not.
const limit = "2020-03-02T00:00:00Z"; // content date + 30 days
const late = "2020-03-02T00:00:00.001Z";
describe("C000355@3.0.1 entity creation date (Report, not for funds)", () => {
  describeCheck("C000355", "3.0.1", {
    pass: {
      "exactly content date + 30 days": { contentDate: cd, entityCreationDate: limit },
      "long before": { contentDate: cd, entityCreationDate: "1990-01-01" },
    },
    fail: {
      "1 ms after the limit": { contentDate: cd, entityCreationDate: late },
      "general entity after the limit": {
        entityCategory: "GENERAL",
        contentDate: cd,
        entityCreationDate: late,
      },
    },
    notApplicable: {
      fund: { entityCategory: "FUND", contentDate: cd, entityCreationDate: late },
      "creation date missing": { contentDate: cd },
    },
    notEvaluated: {
      "content date missing": { entityCreationDate: limit },
      "invalid creation date": { contentDate: cd, entityCreationDate: "2020-02-30" },
    },
  });
});
describe("C000355@3.1.0 entity creation date (Consultation, includes funds)", () => {
  describeCheck("C000355", "3.1.0", {
    pass: {
      "fund at the limit": { entityCategory: "FUND", contentDate: cd, entityCreationDate: limit },
    },
    fail: {
      "fund after the limit": { entityCategory: "FUND", contentDate: cd, entityCreationDate: late },
      "general entity after the limit": {
        entityCategory: "GENERAL",
        contentDate: cd,
        entityCreationDate: late,
      },
    },
    notApplicable: { "creation date missing": { entityCategory: "FUND", contentDate: cd } },
    notEvaluated: { "content date missing": { entityCategory: "FUND", entityCreationDate: late } },
  });

  it("C000355 versions differ: funds and severity", () => {
    const fund = { entityCategory: "FUND", contentDate: cd, entityCreationDate: late };
    expect(run("C000355", "3.0.1", fund).check.status).toBe("NOT_APPLICABLE");
    const newer = run("C000355", "3.1.0", fund);
    expect(newer.check.status).toBe("FAIL");
    expect(newer.result.warnings).toHaveLength(1);
    expect(newer.result.valid).toBe(true);
    expect(ruleFor("C000355", "3.0.1").defaultSeverity).toBe("ERROR");
    expect(ruleFor("C000355", "3.1.0").defaultSeverity).toBe("WARNING");
  });
});

// Row 124. Government subcategory needs RESIDENT_GOVERNMENT_ENTITY.
describe("C000359@3.0.0 government subcategory and category", () => {
  describeCheck("C000359", "3.0.0", {
    pass: {
      "local government": {
        entitySubCategory: "LOCAL_GOVERNMENT",
        entityCategory: "RESIDENT_GOVERNMENT_ENTITY",
      },
    },
    fail: {
      "general category": { entitySubCategory: "SOCIAL_SECURITY", entityCategory: "GENERAL" },
      "category missing": { entitySubCategory: "CENTRAL_GOVERNMENT" },
    },
    notApplicable: {
      "other subcategory": { entitySubCategory: "OTHER", entityCategory: "GENERAL" },
      "no subcategory": { entityCategory: "GENERAL" },
    },
  });
});

// Row 132. EU/UN/XX jurisdiction needs INTERNATIONAL_ORGANIZATION.
describe("C000370@3.0.0 special jurisdiction category", () => {
  describeCheck("C000370", "3.0.0", {
    pass: { EU: { legalJurisdiction: "EU", entityCategory: "INTERNATIONAL_ORGANIZATION" } },
    fail: {
      "XX with general category": { legalJurisdiction: "XX", entityCategory: "GENERAL" },
      "UN with category missing": { legalJurisdiction: "UN" },
    },
    notApplicable: {
      "national jurisdiction": { legalJurisdiction: "GB", entityCategory: "GENERAL" },
      "lower-case eu (exact match)": { legalJurisdiction: "eu", entityCategory: "GENERAL" },
    },
  });
});

// Row 157. BRANCH (ISSUED/LAPSED): LegalJurisdiction country part NOT EQUALS LegalAddress country.
describe("C000401@3.0.0 branch address country differs from jurisdiction", () => {
  const branch = { entityCategory: "BRANCH", registrationStatus: "ISSUED" };
  describeCheck("C000401", "3.0.0", {
    pass: {
      "foreign branch": { ...branch, legalJurisdiction: "GB-ENG", legalAddress: { country: "FR" } },
      "lapsed foreign branch": {
        ...branch,
        registrationStatus: "LAPSED",
        legalJurisdiction: "DE",
        legalAddress: { country: "FR" },
      },
    },
    fail: {
      "same country via subdivision": {
        ...branch,
        legalJurisdiction: "GB-ENG",
        legalAddress: { country: "GB" },
      },
      "same country": { ...branch, legalJurisdiction: "FR", legalAddress: { country: "FR" } },
    },
    notApplicable: {
      "general entity": {
        entityCategory: "GENERAL",
        registrationStatus: "ISSUED",
        legalJurisdiction: "FR",
        legalAddress: { country: "FR" },
      },
      "retired branch": {
        ...branch,
        registrationStatus: "RETIRED",
        legalJurisdiction: "FR",
        legalAddress: { country: "FR" },
      },
      "branch pending transfer": {
        ...branch,
        registrationStatus: "PENDING_TRANSFER",
        legalJurisdiction: "FR",
        legalAddress: { country: "FR" },
      },
    },
    notEvaluated: {
      "address country missing": { ...branch, legalJurisdiction: "FR", legalAddress: {} },
      "jurisdiction missing": { ...branch, legalAddress: { country: "FR" } },
    },
  });
});

// Row 168. NULL entity status (non-fund, not pending) needs ANNULLED or DUPLICATE.
describe("C000420@3.0.0 NULL entity status", () => {
  const base = { entityStatus: "NULL", entityCategory: "GENERAL" };
  describeCheck("C000420", "3.0.0", {
    pass: {
      duplicate: { ...base, registrationStatus: "DUPLICATE" },
      annulled: { ...base, registrationStatus: "ANNULLED" },
    },
    fail: {
      issued: { ...base, registrationStatus: "ISSUED" },
      retired: { ...base, registrationStatus: "RETIRED" },
    },
    notApplicable: {
      fund: { ...base, entityCategory: "FUND", registrationStatus: "ISSUED" },
      "active entity": { ...base, entityStatus: "ACTIVE", registrationStatus: "ISSUED" },
      "pending archival": { ...base, registrationStatus: "PENDING_ARCHIVAL" },
    },
  });
});

// Row 176. LAPSED: NextRenewalDate date part <= ContentDate date part, in UTC.
describe("C000436@3.0.0 lapsed renewal date", () => {
  const base = { registrationStatus: "LAPSED", contentDate: cd };
  describeCheck("C000436", "3.0.0", {
    pass: {
      "same UTC day, later time": { ...base, nextRenewalDate: "2020-02-01T23:59:59Z" },
      "earlier day": { ...base, nextRenewalDate: "2020-01-15T00:00:00Z" },
      "next local day but same UTC day": {
        ...base,
        nextRenewalDate: "2020-02-02T00:30:00+01:00",
      },
    },
    fail: { "next UTC day": { ...base, nextRenewalDate: "2020-02-02T00:00:00Z" } },
    notApplicable: { "issued record": { ...base, registrationStatus: "ISSUED" } },
    notEvaluated: {
      "renewal date missing": base,
      "content date missing": { registrationStatus: "LAPSED", nextRenewalDate: cd },
    },
  });
});

// Row 215. Fund in formation (NULL status) must not be LAPSED.
describe("C000487@3.0.0 fund with NULL entity status", () => {
  const fund = { entityStatus: "NULL", entityCategory: "FUND" };
  describeCheck("C000487", "3.0.0", {
    pass: {
      issued: { ...fund, registrationStatus: "ISSUED" },
      annulled: { ...fund, registrationStatus: "ANNULLED" },
    },
    fail: { lapsed: { ...fund, registrationStatus: "LAPSED" } },
    notApplicable: {
      "general entity": { ...fund, entityCategory: "GENERAL", registrationStatus: "LAPSED" },
      "active fund": { ...fund, entityStatus: "ACTIVE", registrationStatus: "LAPSED" },
    },
    notEvaluated: { "registration status missing": fund },
  });
});

// Rows 236 and 237. Consultation checks for international organisations (mutable records).
const io = { entityCategory: "INTERNATIONAL_ORGANIZATION", registrationStatus: "ISSUED" };
describe("C000511@3.0.0 international organisation jurisdiction", () => {
  describeCheck("C000511", "3.0.0", {
    pass: { UN: { ...io, legalJurisdiction: "UN" } },
    fail: { national: { ...io, legalJurisdiction: "GB" }, missing: io },
    notApplicable: {
      "general entity": { entityCategory: "GENERAL", registrationStatus: "ISSUED" },
      "retired record": { ...io, registrationStatus: "RETIRED", legalJurisdiction: "GB" },
    },
  });
});
describe("C000512@3.0.0 international organisation legal form", () => {
  describeCheck("C000512", "3.0.0", {
    pass: { "9999": { ...io, legalFormCode: "9999" } },
    fail: { "other code": { ...io, legalFormCode: "8888" }, missing: io },
    notApplicable: {
      "general entity": { entityCategory: "GENERAL", registrationStatus: "ISSUED" },
      "duplicate record": { ...io, registrationStatus: "DUPLICATE", legalFormCode: "8888" },
    },
  });
});
