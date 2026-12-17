import { describe } from "vitest";
import { describeCheck } from "./helpers";

const names = (type: string, ...values: string[]) => values.map((value) => ({ type, value }));

// Row 43. Trading names differ from the legal name and are unique (exact match).
describe("C000271@3.1.1 trading names", () => {
  const trading = (...values: string[]) => names("TRADING_OR_OPERATING_NAME", ...values);
  describeCheck("C000271", "3.1.1", {
    pass: {
      "different case is a different name": { legalName: "Acme", otherNames: trading("ACME") },
      "two distinct names": { legalName: "Acme", otherNames: trading("Acme Shop", "Acme Store") },
    },
    fail: {
      "equals legal name": { legalName: "Acme", otherNames: trading("Acme") },
      "repeated trading name": { legalName: "Acme", otherNames: trading("Shop", "Shop") },
    },
    notApplicable: {
      "no trading names": { legalName: "Acme", otherNames: names("PREVIOUS_LEGAL_NAME", "Acme") },
    },
    notEvaluated: { "legal name missing": { otherNames: trading("Shop") } },
  });
});

// Row 55. Active IS_INTERNATIONAL_BRANCH_OF parent relationship needs category BRANCH.
describe("C000284@3.0.1 international branch category", () => {
  const branchOf = { relationshipType: "IS_INTERNATIONAL_BRANCH_OF", relationshipStatus: "ACTIVE" };
  describeCheck("C000284", "3.0.1", {
    pass: { branch: { entityCategory: "BRANCH", reportedParentRelationships: [branchOf] } },
    fail: {
      general: { entityCategory: "GENERAL", reportedParentRelationships: [branchOf] },
      "category missing": { reportedParentRelationships: [branchOf] },
    },
    notApplicable: {
      "inactive branch relationship": {
        entityCategory: "GENERAL",
        reportedParentRelationships: [{ ...branchOf, relationshipStatus: "INACTIVE" }],
      },
      "other parent type": {
        entityCategory: "GENERAL",
        reportedParentRelationships: [
          { ...branchOf, relationshipType: "IS_DIRECTLY_CONSOLIDATED_BY" },
        ],
      },
      "no parent relationships": { entityCategory: "GENERAL", reportedParentRelationships: [] },
    },
    notEvaluated: { "parent relationship data unavailable": { entityCategory: "GENERAL" } },
  });
});

// Rows 128 and 190. Exceptions for government entities and international organisations.
for (const [checkId, entityCategory] of [
  ["C000363", "RESIDENT_GOVERNMENT_ENTITY"],
  ["C000458", "INTERNATIONAL_ORGANIZATION"],
] as const) {
  describe(`${checkId}@3.0.1 reporting exception reasons for ${entityCategory}`, () => {
    const withReasons = (...reasons: (string | undefined)[]) => ({
      entityCategory,
      reportedExceptions: reasons.map((reason) => (reason ? { reason } : {})),
    });
    describeCheck(checkId, "3.0.1", {
      pass: {
        NO_LEI: withReasons("NO_LEI"),
        "NO_KNOWN_PERSON and NO_LEI": withReasons("NO_KNOWN_PERSON", "NO_LEI"),
      },
      fail: {
        "natural persons": withReasons("NATURAL_PERSONS"),
        "one bad reason among good ones": withReasons("NO_LEI", "NON_CONSOLIDATING"),
        "reason missing": withReasons(undefined),
      },
      notApplicable: {
        "general entity": {
          entityCategory: "GENERAL",
          reportedExceptions: [{ reason: "NATURAL_PERSONS" }],
        },
        "no exceptions": withReasons(),
      },
      notEvaluated: { "exception data unavailable": { entityCategory } },
    });
  });
}

// Row 172. Successor names must not look like an LEI.
describe("C000431@3.0.0 successor name is not an LEI", () => {
  const issued = { registrationStatus: "ISSUED" };
  describeCheck("C000431", "3.0.0", {
    pass: {
      "real name": { ...issued, successorNames: ["Successor Ltd"] },
      "lower-case LEI-like text does not match the pattern": {
        ...issued,
        successorNames: ["5493001kjtiigc8y1r12"],
      },
    },
    fail: {
      "LEI in name field": { ...issued, successorNames: ["5493001KJTIIGC8Y1R12"] },
      "one of several": {
        registrationStatus: "DUPLICATE",
        successorNames: ["Successor Ltd", "5493001KJTIIGC8Y1R12"],
      },
    },
    notApplicable: {
      "annulled record": {
        registrationStatus: "ANNULLED",
        successorNames: ["5493001KJTIIGC8Y1R12"],
      },
      "pending transfer": {
        registrationStatus: "PENDING_TRANSFER",
        successorNames: ["5493001KJTIIGC8Y1R12"],
      },
      "no successor names": issued,
      "blank successor names": { ...issued, successorNames: [" "] },
    },
  });
});

// Row 183. Previous legal names are unique (exact match).
describe("C000445@3.0.0 previous legal names are unique", () => {
  const previous = (...values: string[]) => names("PREVIOUS_LEGAL_NAME", ...values);
  describeCheck("C000445", "3.0.0", {
    pass: {
      distinct: { registrationStatus: "ISSUED", otherNames: previous("Old A", "Old B") },
      "case differs": { registrationStatus: "RETIRED", otherNames: previous("Old", "OLD") },
    },
    fail: { repeated: { registrationStatus: "ISSUED", otherNames: previous("Old", "Old") } },
    notApplicable: {
      "annulled record": { registrationStatus: "ANNULLED", otherNames: previous("Old", "Old") },
      "no previous names": { registrationStatus: "ISSUED" },
    },
  });
});

// Row 197. Alternative-language names differ from the legal name and are unique; not for CH.
describe("C000466@3.0.1 alternative language names", () => {
  const alt = (...values: string[]) => names("ALTERNATIVE_LANGUAGE_LEGAL_NAME", ...values);
  describeCheck("C000466", "3.0.1", {
    pass: {
      distinct: {
        legalJurisdiction: "BE",
        legalName: "Acme",
        otherNames: alt("Acme NL", "Acme FR"),
      },
      "case differs": { legalJurisdiction: "BE", legalName: "Acme", otherNames: alt("ACME") },
    },
    fail: {
      "equals legal name": { legalJurisdiction: "BE", legalName: "Acme", otherNames: alt("Acme") },
      repeated: { legalJurisdiction: "BE", legalName: "Acme", otherNames: alt("X", "X") },
      "CH subdivision is not CH (exact match)": {
        legalJurisdiction: "CH-ZH",
        legalName: "Acme",
        otherNames: alt("Acme"),
      },
    },
    notApplicable: {
      "Swiss jurisdiction": { legalJurisdiction: "CH", legalName: "Acme", otherNames: alt("Acme") },
      "no alternative names": { legalJurisdiction: "BE", legalName: "Acme" },
    },
    notEvaluated: { "legal name missing": { legalJurisdiction: "BE", otherNames: alt("X") } },
  });
});
