import { describe } from "vitest";
import { describeCheck } from "./helpers";

// `reportedRelationships` missing means the relationship data is not available: NOT_EVALUATED.
// An empty array means "no relationships": NOT_APPLICABLE.
const rr = (registrationStatus?: string, relationshipStatus?: string, extra: object = {}) => ({
  ...(registrationStatus && { registrationStatus }),
  ...(relationshipStatus && { relationshipStatus }),
  ...extra,
});
const lei = (registrationStatus: string, reportedRelationships?: readonly object[]) => ({
  lei: "LEI_A",
  registrationStatus,
  ...(reportedRelationships && { reportedRelationships }),
});

// Row 29. RETIRED LEI: relationships that are not DUPLICATE/ANNULLED must be INACTIVE.
describe("C000254@3.1.0 retired LEI has inactive relationships", () => {
  describeCheck("C000254", "3.1.0", {
    pass: {
      inactive: lei("RETIRED", [rr("RETIRED", "INACTIVE")]),
      "annulled active relationship is ignored": lei("RETIRED", [
        rr("ANNULLED", "ACTIVE"),
        rr("RETIRED", "INACTIVE"),
      ]),
    },
    fail: {
      active: lei("RETIRED", [rr("PUBLISHED", "ACTIVE")]),
      "NULL relationship status": lei("RETIRED", [rr("RETIRED", "NULL")]),
    },
    notApplicable: {
      "issued LEI": lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
      "all relationships voided": lei("RETIRED", [rr("DUPLICATE", "ACTIVE")]),
      "no relationships": lei("RETIRED", []),
    },
    notEvaluated: { "relationship data unavailable": lei("RETIRED") },
  });
});

// Row 31. INACTIVE relationships must be RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL.
describe("C000256@3.1.0 inactive relationship status", () => {
  describeCheck("C000256", "3.1.0", {
    pass: {
      retired: lei("ISSUED", [rr("RETIRED", "INACTIVE")]),
      "pending transfer": lei("ISSUED", [rr("PENDING_TRANSFER", "INACTIVE")]),
    },
    fail: {
      published: lei("ISSUED", [rr("PUBLISHED", "INACTIVE")]),
      lapsed: lei("ISSUED", [rr("LAPSED", "INACTIVE")]),
    },
    notApplicable: {
      "only active relationships": lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
      "no relationships": lei("ISSUED", []),
    },
    notEvaluated: { "relationship data unavailable": lei("ISSUED") },
  });
});

// Row 36. LAPSED LEI: relationships LAPSED or immutable.
describe("C000261@3.1.1 lapsed LEI relationship status", () => {
  describeCheck("C000261", "3.1.1", {
    pass: {
      lapsed: lei("LAPSED", [rr("LAPSED", "ACTIVE")]),
      immutable: lei("LAPSED", [rr("RETIRED"), rr("DUPLICATE"), rr("ANNULLED")]),
    },
    fail: {
      published: lei("LAPSED", [rr("PUBLISHED", "ACTIVE")]),
      "pending transfer": lei("LAPSED", [rr("PENDING_TRANSFER", "ACTIVE")]),
    },
    notApplicable: {
      "issued LEI": lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
      "no relationships": lei("LAPSED", []),
    },
    notEvaluated: { "relationship data unavailable": lei("LAPSED") },
  });
});

// Row 42. Pending LEI: every relationship status equals the LEI status.
describe("C000270@3.1.2 pending LEI relationship status matches", () => {
  describeCheck("C000270", "3.1.2", {
    pass: { matching: lei("PENDING_TRANSFER", [rr("PENDING_TRANSFER", "ACTIVE")]) },
    fail: {
      published: lei("PENDING_TRANSFER", [rr("PUBLISHED", "ACTIVE")]),
      "other pending status": lei("PENDING_TRANSFER", [rr("PENDING_ARCHIVAL", "ACTIVE")]),
    },
    notApplicable: {
      "issued LEI": lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
      "no relationships": lei("PENDING_ARCHIVAL", []),
    },
    notEvaluated: { "relationship data unavailable": lei("PENDING_ARCHIVAL") },
  });
});

// Row 45. ACTIVE relationships must have a mutable RR status (PUBLISHED, not ISSUED).
describe("C000274@3.1.1 active relationship status", () => {
  describeCheck("C000274", "3.1.1", {
    pass: {
      published: lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
      lapsed: lei("ISSUED", [rr("LAPSED", "ACTIVE")]),
    },
    fail: {
      retired: lei("ISSUED", [rr("RETIRED", "ACTIVE")]),
      "ISSUED is an LEI status, not an RR status": lei("ISSUED", [rr("ISSUED", "ACTIVE")]),
    },
    notApplicable: { "only inactive relationships": lei("ISSUED", [rr("RETIRED", "INACTIVE")]) },
    notEvaluated: { "relationship data unavailable": lei("ISSUED") },
  });
});

// Row 92. DUPLICATE/ANNULLED relationships must have relationship status NULL.
describe("C000331@3.0.0 voided relationship status", () => {
  describeCheck("C000331", "3.0.0", {
    pass: { duplicate: lei("ISSUED", [rr("DUPLICATE", "NULL")]) },
    fail: {
      "annulled active": lei("ISSUED", [rr("ANNULLED", "ACTIVE")]),
      "annulled inactive": lei("ISSUED", [rr("ANNULLED", "INACTIVE")]),
    },
    notApplicable: { published: lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]) },
    notEvaluated: { "relationship data unavailable": lei("ISSUED") },
  });
});

// Row 120. At most one RELATIONSHIP_PERIOD per relationship.
describe("C000353@3.0.0 one relationship period", () => {
  const period = { type: "RELATIONSHIP_PERIOD" };
  describeCheck("C000353", "3.0.0", {
    pass: {
      "one period": lei("ISSUED", [rr("PUBLISHED", "ACTIVE", { periods: [period] })]),
      "relationship without periods next to one with one": lei("ISSUED", [
        rr("PUBLISHED", "ACTIVE"),
        rr("PUBLISHED", "ACTIVE", { periods: [period, { type: "ACCOUNTING_PERIOD" }] }),
      ]),
    },
    fail: {
      // Separate objects: the input check treats a reused object as a circular reference.
      "two periods": lei("ISSUED", [
        rr("PUBLISHED", "ACTIVE", { periods: [{ ...period }, { ...period }] }),
      ]),
    },
    notApplicable: {
      "no relationship period": lei("ISSUED", [
        rr("PUBLISHED", "ACTIVE", { periods: [{ type: "ACCOUNTING_PERIOD" }] }),
      ]),
      "no relationships": lei("ISSUED", []),
    },
    notEvaluated: { "relationship data unavailable": lei("ISSUED") },
  });
});

// Row 178 (PRE_CHECK). Start node equals the LEI.
describe("C000439@3.0.0 relationship start node", () => {
  describeCheck("C000439", "3.0.0", {
    pass: {
      "start node is the LEI": lei("ISSUED", [
        rr("PUBLISHED", "ACTIVE", { startNodeLei: "LEI_A" }),
      ]),
    },
    fail: {
      "other start node": lei("ISSUED", [rr("PUBLISHED", "ACTIVE", { startNodeLei: "LEI_B" })]),
      "start node missing": lei("ISSUED", [rr("PUBLISHED", "ACTIVE")]),
    },
    notApplicable: { "no relationships": lei("ISSUED", []) },
    notEvaluated: {
      "relationship data unavailable": lei("ISSUED"),
      "own LEI missing": {
        registrationStatus: "ISSUED",
        reportedRelationships: [rr("PUBLISHED", "ACTIVE", { startNodeLei: "LEI_A" })],
      },
    },
  });
});

// Row 222. Pending relationships must match the LEI status.
describe("C000498@3.0.0 pending relationship matches LEI status", () => {
  describeCheck("C000498", "3.0.0", {
    pass: { matching: lei("PENDING_ARCHIVAL", [rr("PENDING_ARCHIVAL", "ACTIVE")]) },
    fail: {
      "LEI issued": lei("ISSUED", [rr("PENDING_ARCHIVAL", "ACTIVE")]),
      "other pending status": lei("PENDING_ARCHIVAL", [rr("PENDING_TRANSFER", "ACTIVE")]),
    },
    notApplicable: {
      "no pending relationship": lei("PENDING_ARCHIVAL", [rr("PUBLISHED", "ACTIVE")]),
    },
    notEvaluated: { "relationship data unavailable": lei("PENDING_ARCHIVAL") },
  });
});
