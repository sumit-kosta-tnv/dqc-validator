import { describe, expect, it } from "vitest";
import { RuleRegistry } from "../../src/core/ruleRegistry";
import { validateCheck, getSupportedChecks } from "../../src/core/validationEngine";
import { localDqcRules } from "../../src/rules/localRules";

const context = {
  workflow: "REGISTRATION" as const,
  stage: "PRE_CHECK" as const,
  now: new Date("2026-01-01T00:00:00Z"),
};
const registry = new RuleRegistry(localDqcRules);

describe("implemented local DQC rules", () => {
  it("registers each supported Check ID and version exactly", () => {
    expect(getSupportedChecks(registry)).toHaveLength(localDqcRules.length);
    expect(getSupportedChecks(registry)).toContainEqual({
      checkId: "C000402",
      checkVersion: "3.1.2",
    });
    expect(getSupportedChecks(registry)).toContainEqual({
      checkId: "C000402",
      checkVersion: "3.2.3",
    });
  });

  it("applies C000020 placeholder and punctuation conditions", () => {
    expect(
      validateCheck("C000020", { legalName: "N/A" }, context, registry, "3.0.0").errors[0]?.code,
    ).toBe("LEGAL_NAME_IMPLAUSIBLE");
    expect(
      validateCheck("C000020", { legalName: "東京株式会社" }, context, registry, "3.0.0").valid,
    ).toBe(true);
  });

  it("does not pass postal checks without their reference list", () => {
    const result = validateCheck(
      "C000402",
      { legalAddress: { country: "GB", postalCode: "SW1A 1AA" } },
      context,
      registry,
      "3.2.3",
    );
    expect(result.complete).toBe(false);
    expect(result.unavailableChecks[0]?.reason).toBe("MISSING_REFERENCE_LIST");
  });
});

const issued = { registrationStatus: "ISSUED" };
const initialRegistrationDate = "2020-01-02T00:00:00Z";
const contentDate = "2020-02-01T00:00:00Z";
const international = { ...issued, entityCategory: "INTERNATIONAL_ORGANIZATION" };
const expiredFund = { entityCategory: "FUND", entityStatus: "NULL" };
const cases = [
  [
    "153",
    "3.0.1",
    { ...issued, contentDate, initialRegistrationDate, lastUpdateDate: contentDate },
    { ...issued, contentDate, initialRegistrationDate, lastUpdateDate: "2020-02-02" },
  ],
  [
    "154",
    "3.0.0",
    { ...issued, initialRegistrationDate, nextRenewalDate: contentDate },
    { ...issued, initialRegistrationDate, nextRenewalDate: initialRegistrationDate },
  ],
  [
    "173",
    "3.1.0",
    { registrationStatus: "DUPLICATE", successorLeis: ["Successor"] },
    { registrationStatus: "DUPLICATE" },
  ],
  [
    "237",
    "3.1.0",
    { ...issued, entityStatus: "ACTIVE" },
    { entityStatus: "ACTIVE", registrationStatus: "RETIRED" },
  ],
  [
    "239",
    "3.0.0",
    { contentOriginator: "A", managingLou: "A" },
    { contentOriginator: "A", managingLou: "B" },
  ],
  [
    "240",
    "3.1.1",
    { entityStatus: "INACTIVE", registrationStatus: "RETIRED" },
    { ...issued, entityStatus: "INACTIVE" },
  ],
  [
    "292",
    "3.0.0",
    { registrationAuthority: { code: "RA999999" } },
    { registrationAuthority: { code: "RA999999", entityId: "42" } },
  ],
  ["307", "3.1.0", issued, { registrationStatus: "MERGED" }],
  ["321", "3.0.0", {}, { associatedEntity: {} }],
  ["327", "3.0.0", {}, { entityExpirationReason: "DISSOLVED" }],
  ["333", "3.0.0", { entityCategory: "GENERAL" }, {}],
  ["337", "3.1.0", { lei: "A", successorLeis: ["B"] }, { lei: "A", successorLeis: ["B", "A"] }],
  [
    "342",
    "3.0.0",
    { ...issued, registrationAuthority: { code: "RA888888", otherName: "Registry" } },
    { ...issued, registrationAuthority: { code: "RA000585", otherName: "Registry" } },
  ],
  [
    "355",
    "3.0.1",
    { contentDate, entityCreationDate: "2020-03-02" },
    { contentDate, entityCreationDate: "2020-03-03" },
  ],
  [
    "355",
    "3.1.0",
    { ...expiredFund, contentDate, entityCreationDate: "2020-03-02" },
    { ...expiredFund, contentDate, entityCreationDate: "2020-03-03" },
  ],
  [
    "359",
    "3.0.0",
    { entitySubCategory: "STATE_GOVERNMENT", entityCategory: "RESIDENT_GOVERNMENT_ENTITY" },
    { entitySubCategory: "STATE_GOVERNMENT", entityCategory: "GENERAL" },
  ],
  [
    "370",
    "3.0.0",
    { ...international, legalJurisdiction: "EU" },
    { entityCategory: "FUND", legalJurisdiction: "EU" },
  ],
  [
    "401",
    "3.0.0",
    {
      ...issued,
      entityCategory: "BRANCH",
      legalJurisdiction: "GB-ENG",
      legalAddress: { country: "FR" },
    },
    {
      ...issued,
      entityCategory: "BRANCH",
      legalJurisdiction: "GB-ENG",
      legalAddress: { country: "GB" },
    },
  ],
  [
    "420",
    "3.0.0",
    { entityStatus: "NULL", entityCategory: "GENERAL", registrationStatus: "DUPLICATE" },
    { ...issued, entityStatus: "NULL", entityCategory: "GENERAL" },
  ],
  [
    "436",
    "3.0.0",
    { registrationStatus: "LAPSED", contentDate, nextRenewalDate: "2020-02-01T23:59:59Z" },
    { registrationStatus: "LAPSED", contentDate, nextRenewalDate: "2020-02-02" },
  ],
  ["487", "3.0.0", { ...expiredFund, ...issued }, { ...expiredFund, registrationStatus: "LAPSED" }],
  [
    "511",
    "3.0.0",
    { ...international, legalJurisdiction: "UN" },
    { ...international, legalJurisdiction: "GB" },
  ],
  [
    "512",
    "3.0.0",
    { ...international, legalFormCode: "9999" },
    { ...international, legalFormCode: "8888" },
  ],
] as const;

it.each(cases)(
  "executes C000%s version %s on passing and failing records",
  (id, version, pass, fail) => {
    expect(
      validateCheck("C000" + id, pass, context, registry, version).checkResults[0]?.status,
    ).toBe("PASS");
    const result = validateCheck("C000" + id, fail, context, registry, version);
    expect(result.checkResults[0]?.status).toBe("FAIL");
    expect([...result.errors, ...result.warnings][0]?.field).toBeTruthy();
  },
);

it("keeps version-specific applicability and missing CDF header data explicit", () => {
  const fund = { ...expiredFund, entityCreationDate: "2020-03-03" };
  expect(validateCheck("C000355", fund, context, registry, "3.0.1").checkResults[0]?.status).toBe(
    "NOT_APPLICABLE",
  );
  const newer = validateCheck("C000355", fund, context, registry, "3.1.0");
  expect(newer.checkResults[0]?.status).toBe("NOT_EVALUATED");
  expect(newer.complete).toBe(false);
  expect(
    validateCheck("C000355", { ...fund, contentDate }, context, registry, "3.1.0").warnings,
  ).toHaveLength(1);
  expect(
    validateCheck(
      "C000154",
      { ...issued, initialRegistrationDate, nextRenewalDate: "2020-02-30" },
      context,
      registry,
      "3.0.0",
    ).complete,
  ).toBe(false);
});

const rel = (registrationStatus: string, relationshipStatus: string) => ({
  registrationStatus,
  relationshipStatus,
});
const relationshipCases = [
  ["254", "3.1.0", "RETIRED", rel("RETIRED", "INACTIVE"), rel("PUBLISHED", "ACTIVE")],
  ["256", "3.1.0", "ISSUED", rel("RETIRED", "INACTIVE"), rel("PUBLISHED", "INACTIVE")],
  ["261", "3.1.1", "LAPSED", rel("LAPSED", "ACTIVE"), rel("PUBLISHED", "ACTIVE")],
  [
    "270",
    "3.1.2",
    "PENDING_TRANSFER",
    rel("PENDING_TRANSFER", "ACTIVE"),
    rel("PENDING_ARCHIVAL", "ACTIVE"),
  ],
  ["274", "3.1.1", "ISSUED", rel("PUBLISHED", "ACTIVE"), rel("RETIRED", "ACTIVE")],
  ["331", "3.0.0", "ISSUED", rel("ANNULLED", "NULL"), rel("DUPLICATE", "ACTIVE")],
  [
    "353",
    "3.0.0",
    "ISSUED",
    { periods: [{ type: "RELATIONSHIP_PERIOD" }] },
    { periods: [{ type: "RELATIONSHIP_PERIOD" }, { type: "RELATIONSHIP_PERIOD" }] },
  ],
  ["439", "3.0.0", "ISSUED", { startNodeLei: "A" }, { startNodeLei: "B" }],
  [
    "498",
    "3.0.0",
    "PENDING_ARCHIVAL",
    rel("PENDING_ARCHIVAL", "ACTIVE"),
    rel("PENDING_TRANSFER", "ACTIVE"),
  ],
] as const;

it.each(relationshipCases)(
  "executes relationship check C000%s %s",
  (id, version, registrationStatus, pass, fail) => {
    const record = { registrationStatus, lei: "A" };
    const run = (reportedRelationships?: readonly (typeof pass | typeof fail)[]) =>
      validateCheck(
        "C000" + id,
        { ...record, ...(reportedRelationships && { reportedRelationships }) },
        context,
        registry,
        version,
      );
    expect(run([pass]).checkResults[0]?.status).toBe("PASS");
    expect(run([fail]).checkResults[0]?.status).toBe("FAIL");
    expect(run([]).checkResults[0]?.status).toBe("NOT_APPLICABLE");
    expect(run().checkResults[0]?.status).toBe("NOT_EVALUATED");
  },
);

const ra = (code: string, otherName?: string) => ({ code, ...(otherName && { otherName }) });
const registered = { registrationAuthority: ra("RA000585") };
const validated = { validationAuthority: ra("RA000754") };
const corroboration = { ...issued, validationSources: "FULLY_CORROBORATED" };
const authorityCases = [
  [
    "280",
    "3.3.1",
    { ...registered, ...corroboration },
    { ...registered, validationSources: "ENTITY_SUPPLIED_ONLY" },
  ],
  [
    "302",
    "3.2.0",
    { ...corroboration, ...validated },
    { ...corroboration, validationAuthority: ra("RA999999") },
  ],
  [
    "304",
    "3.1.0",
    { ...registered, ...validated },
    { ...registered, validationAuthority: ra("RA777777") },
  ],
  [
    "305",
    "3.1.0",
    { ...registered, ...validated },
    { ...validated, registrationAuthority: ra("RA888888") },
  ],
  [
    "341",
    "3.1.0",
    { ...issued, validationAuthority: ra("RA888888", "Other") },
    { ...issued, validationAuthority: ra("RA000754", "Other") },
  ],
  [
    "441",
    "3.0.0",
    { ...issued, validationAuthorities: [ra("RA000585")] },
    { ...issued, validationAuthorities: [ra("RA999999")] },
  ],
  [
    "448",
    "3.2.0",
    { ...issued, ...validated, validationAuthorities: [ra("RA000585")] },
    { ...issued, ...validated },
  ],
] as const;
it.each(authorityCases)(
  "executes validation authority check C000%s %s",
  (id, version, pass, fail) => {
    expect(
      validateCheck("C000" + id, pass, context, registry, version).checkResults[0]?.status,
    ).toBe("PASS");
    expect(
      validateCheck("C000" + id, fail, context, registry, version).checkResults[0]?.status,
    ).toBe("FAIL");
  },
);

const names = (type: string, ...values: string[]) => values.map((value) => ({ type, value }));
const branch = { relationshipType: "IS_INTERNATIONAL_BRANCH_OF", relationshipStatus: "ACTIVE" };
const exceptions = (entityCategory: string, reason: string) => ({
  entityCategory,
  reportedExceptions: [{ reason }],
});
const nameAndExceptionCases = [
  [
    "271",
    "3.1.1",
    { legalName: "Acme", otherNames: names("TRADING_OR_OPERATING_NAME", "ACME") },
    { legalName: "Acme", otherNames: names("TRADING_OR_OPERATING_NAME", "acme", "acme") },
  ],
  [
    "284",
    "3.0.1",
    { entityCategory: "BRANCH", reportedParentRelationships: [branch] },
    { entityCategory: "GENERAL", reportedParentRelationships: [branch] },
  ],
  [
    "363",
    "3.0.1",
    exceptions("RESIDENT_GOVERNMENT_ENTITY", "NO_LEI"),
    exceptions("RESIDENT_GOVERNMENT_ENTITY", "NATURAL_PERSONS"),
  ],
  [
    "431",
    "3.0.0",
    { ...issued, successorNames: ["Successor A"] },
    { ...issued, successorNames: ["5493001KJTIIGC8Y1R12"] },
  ],
  [
    "445",
    "3.0.0",
    { ...issued, otherNames: names("PREVIOUS_LEGAL_NAME", "Old A", "Old B") },
    { ...issued, otherNames: names("PREVIOUS_LEGAL_NAME", "Old A", "Old A") },
  ],
  [
    "458",
    "3.0.1",
    exceptions("INTERNATIONAL_ORGANIZATION", "NO_KNOWN_PERSON"),
    exceptions("INTERNATIONAL_ORGANIZATION", "NATURAL_PERSONS"),
  ],
  [
    "466",
    "3.0.1",
    {
      legalJurisdiction: "GB",
      legalName: "Acme",
      otherNames: names("ALTERNATIVE_LANGUAGE_LEGAL_NAME", "ACME"),
    },
    {
      legalJurisdiction: "GB",
      legalName: "Acme",
      otherNames: names("ALTERNATIVE_LANGUAGE_LEGAL_NAME", "Acme"),
    },
  ],
] as const;
it.each(nameAndExceptionCases)(
  "executes name, branch or reporting exception check C000%s %s",
  (id, version, pass, fail) => {
    expect(
      validateCheck("C000" + id, pass, context, registry, version).checkResults[0]?.status,
    ).toBe("PASS");
    expect(
      validateCheck("C000" + id, fail, context, registry, version).checkResults[0]?.status,
    ).toBe("FAIL");
  },
);

it("matches the legal region against codes and reports missing list data", () => {
  const rulesContext = {
    ...context,
    referenceLists: { "ISO 3166-2": { version: "test", data: ["GB-ENG"] } },
  };
  const record = { ...issued, legalAddress: { region: "GB-ENG" } };
  expect(validateCheck("C000075", record, rulesContext, registry, "3.10.0").valid).toBe(true);
  expect(
    validateCheck(
      "C000075",
      { ...record, legalAddress: { region: "INVALID" } },
      rulesContext,
      registry,
      "3.10.0",
    ).errors,
  ).toHaveLength(1);
  expect(validateCheck("C000075", record, context, registry, "3.10.0").complete).toBe(false);
});
