// P-04 golden cases. The package tests, the backend tests and the frontend tests all run these
// same cases, so every channel is shown to give the same findings.
//
// All data here is synthetic. The list snapshot is made up for testing: for example its Dutch
// pattern needs the space (like Postal Codes v1.5.2 in the requirements), so "3054VG" is refused.
// It is not an official list and must never be loaded as one.

import type { IntakeListSnapshot } from "../referenceLists/referenceRules";
import type { CanonicalEntityPayload, IntakeContext } from "./types";

export const INTAKE_GOLDEN_LISTS: IntakeListSnapshot = Object.freeze({
  revision: 7,
  lists: Object.freeze({
    POSTAL_CODES: {
      version: "test-1",
      rows: [
        { country_code: "NL", regex: "^[1-9]\\d{3} [A-Z]{2}$" },
        { country_code: "FR", regex: "^\\d{5}$" },
        { country_code: "ES", regex: "^[0-5]\\d{4}$" },
        { country_code: "BR", regex: "^\\d{5}-\\d{3}$" },
        { country_code: "DE", regex: "^\\d{5}$" },
        { country_code: "GB", regex: "^[A-Z]{1,2}\\d[A-Z\\d]? \\d[A-Z]{2}$" },
      ],
    },
    POSTAL_CODE_EXAMPLES: {
      version: "test-1",
      rows: [
        { country: "NL", example: "3054 VG", descriptionKey: "", required: "true" },
        { country: "FR", example: "75008", descriptionKey: "", required: "true" },
        // Contradicts the pattern on purpose: it must never be shown.
        { country: "ES", example: "60001", descriptionKey: "", required: "true" },
      ],
    },
    RA_NO_ENTITY_ID: {
      version: "test-1",
      rows: [
        { RA_Code: "RA000001", EntityID_available: "never" },
        { RA_Code: "RA000002", EntityID_available: "sometimes" },
      ],
    },
    RA_FORMATS: {
      version: "test-1",
      rows: [{ registration_authority: "RA000003", regex: "^\\d{8}$" }],
    },
    PLACEHOLDERS: {
      version: "test-1",
      rows: [
        { Placeholders: "N/A", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "UNKNOWN", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "000000", Applicable_for_OtherLegalForm: "no" },
      ],
    },
    INTAKE_SEVERITY: { version: "test-1", rows: [] },
  }),
});

export const INTAKE_GOLDEN_CONTEXT: IntakeContext = Object.freeze({
  channel: "CLIENT_FORM",
  workflow: "REGISTRATION",
  stage: "CLIENT_SUBMISSION",
  actorType: "CLIENT",
  mode: "ENFORCE",
  now: "2026-12-01T10:00:00.000Z",
});

const address = (country: string, postalCode: string) => ({
  line1: "Main Street 1",
  city: "Testville",
  country,
  postalCode,
});

// A complete synthetic entity that breaks no rule.
export const INTAKE_GOLDEN_VALID_ENTITY: CanonicalEntityPayload = Object.freeze({
  legalName: "Example Holding B.V.",
  legalNameLanguage: "nl",
  legalJurisdiction: "NL",
  entityCategory: "GENERAL",
  entityLegalFormCode: "54M6",
  registrationAuthorityId: "RA000003",
  registrationEntityId: "01234567",
  entityCreationDate: "2001-05-01",
  legalAddress: address("NL", "3054 VG"),
  headquartersAddress: address("NL", "3054 VG"),
  otherAddress: [],
});

export interface IntakeGoldenExpectation {
  readonly rule: string;
  readonly severity: "HARD" | "WARN";
  readonly path: string;
  readonly suggestion?: string;
  readonly messageKey?: string;
}

export interface IntakeGoldenCase {
  readonly id: string;
  readonly req: string;
  readonly description: string;
  readonly given: CanonicalEntityPayload;
  readonly context?: Partial<IntakeContext>;
  readonly severityRows?: readonly { rule: string; severity: string }[];
  readonly expect: readonly IntakeGoldenExpectation[];
  readonly expectComplete?: boolean;
}

const valid = INTAKE_GOLDEN_VALID_ENTITY;

export const INTAKE_GOLDEN_CASES: readonly IntakeGoldenCase[] = Object.freeze([
  {
    id: "P04-VALID-001",
    req: "P-04",
    description: "A complete valid entity",
    given: valid,
    expect: [],
  },
  {
    id: "P04-POSTAL-001",
    req: "P-04",
    description: "NL 3054VG is refused with a suggestion",
    given: { ...valid, legalAddress: address("NL", "3054VG") },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "legalAddress.postalCode",
        suggestion: "3054 VG",
        messageKey: "intake.postal.formatExample",
      },
    ],
  },
  {
    id: "P04-POSTAL-002",
    req: "A-01",
    description: "Lower case is suggested in capitals",
    given: { ...valid, headquartersAddress: address("NL", "3054 vg") },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "headquartersAddress.postalCode",
        suggestion: "3054 VG",
      },
    ],
  },
  {
    id: "P04-POSTAL-003",
    req: "A-01",
    description: "FR 75 008 is refused without a suggestion",
    given: { ...valid, legalAddress: address("FR", "75 008") },
    expect: [{ rule: "POSTAL_FORMAT", severity: "HARD", path: "legalAddress.postalCode" }],
  },
  {
    id: "P04-POSTAL-004",
    req: "A-01",
    description: "BR 01310100 gets the hyphen as a suggestion",
    given: { ...valid, legalAddress: address("BR", "01310100") },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "legalAddress.postalCode",
        suggestion: "01310-100",
        messageKey: "intake.postal.format",
      },
    ],
  },
  {
    id: "P04-POSTAL-005",
    req: "A-01",
    description: "ES 60001 is refused and the contradicting example is not shown",
    given: { ...valid, legalAddress: address("ES", "60001") },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "legalAddress.postalCode",
        messageKey: "intake.postal.format",
      },
    ],
  },
  {
    id: "P04-POSTAL-006",
    req: "P-04",
    description: "Other addresses are checked with their own index",
    given: { ...valid, otherAddress: [address("NL", "3054 VG"), address("NL", "3054VG")] },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "otherAddress.1.postalCode",
        suggestion: "3054 VG",
      },
    ],
  },
  {
    id: "P04-POSTAL-007",
    req: "A-01",
    description: "A country that is not on the list is not checked",
    given: { ...valid, legalAddress: address("ZZ", "anything") },
    expect: [],
  },
  {
    id: "P04-SEVERITY-001",
    req: "P-04",
    description: "INTAKE_SEVERITY lowers a Should rule to WARN",
    given: { ...valid, legalAddress: address("NL", "3054VG") },
    severityRows: [{ rule: "POSTAL_FORMAT", severity: "WARN" }],
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "WARN",
        path: "legalAddress.postalCode",
        suggestion: "3054 VG",
      },
    ],
  },
  {
    id: "P04-SEVERITY-002",
    req: "P-04",
    description: "INTAKE_SEVERITY cannot lower a Must rule",
    given: { ...valid, registrationEntityId: "" },
    severityRows: [{ rule: "ENTITY_ID_REQUIRED", severity: "WARN" }],
    expect: [{ rule: "ENTITY_ID_REQUIRED", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-001",
    req: "E-01",
    description: "Register format",
    given: { ...valid, registrationEntityId: "ABC" },
    expect: [{ rule: "ENTITY_ID_FORMAT", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-002",
    req: "E-04",
    description: "A register that never issues numbers",
    given: { ...valid, registrationAuthorityId: "RA000001", registrationEntityId: "12345" },
    expect: [{ rule: "ENTITY_ID_NOT_ISSUED", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-003",
    req: "E-03",
    description: "A required number is missing",
    given: { ...valid, registrationEntityId: "" },
    expect: [{ rule: "ENTITY_ID_REQUIRED", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-004",
    req: "E-03",
    description: "A placeholder is not a number",
    given: { ...valid, registrationEntityId: "n/a" },
    expect: [{ rule: "ENTITY_ID_PLACEHOLDER", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-005",
    req: "E-03",
    description: "Punctuation only",
    given: { ...valid, registrationEntityId: "---" },
    expect: [{ rule: "ENTITY_ID_PUNCTUATION", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-006",
    req: "E-04",
    description: "RA999999 with a number (C000292)",
    given: { ...valid, registrationAuthorityId: "RA999999", registrationEntityId: "123" },
    expect: [{ rule: "ENTITY_ID_NOT_ALLOWED", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "P04-ENTITYID-007",
    req: "E-03",
    description: "A register that sometimes issues numbers may be empty",
    given: { ...valid, registrationAuthorityId: "RA000002", registrationEntityId: "" },
    expect: [],
  },
  {
    id: "P04-NAME-001",
    req: "P-04",
    description: "A placeholder legal name (C000020)",
    given: { ...valid, legalName: "N/A" },
    expect: [
      {
        rule: "LEGAL_NAME_PLAUSIBLE",
        severity: "HARD",
        path: "legalName",
        messageKey: "intake.name.placeholder",
      },
    ],
  },
  {
    id: "P04-ELF-001",
    req: "L-02",
    description: "8888 needs the name of the legal form",
    given: { ...valid, entityLegalFormCode: "8888" },
    expect: [
      {
        rule: "LEGAL_FORM_OTHER_NAME_REQUIRED",
        severity: "HARD",
        path: "otherEntityLegalFormName",
      },
    ],
  },
  {
    id: "P04-ELF-002",
    req: "L-02",
    description: "9999 with a placeholder name",
    given: { ...valid, entityLegalFormCode: "9999", otherEntityLegalFormName: "Unknown" },
    expect: [
      {
        rule: "LEGAL_FORM_OTHER_NAME_PLACEHOLDER",
        severity: "HARD",
        path: "otherEntityLegalFormName",
      },
    ],
  },
  {
    id: "P04-DATE-001",
    req: "D-08",
    description: "A year that starts with 0",
    given: { ...valid, entityCreationDate: "0201-05-01" },
    expect: [{ rule: "DATE_YEAR", severity: "HARD", path: "entityCreationDate" }],
  },
  {
    id: "P04-FASTTRACK-001",
    req: "P-04",
    description: "Fast Track start runs only the name and register number checks",
    given: { legalName: "---", legalJurisdiction: "NL", registrationEntityId: "N/A" },
    context: { channel: "FAST_TRACK", stage: "FAST_TRACK_START" },
    expect: [
      { rule: "LEGAL_NAME_PLAUSIBLE", severity: "HARD", path: "legalName" },
      { rule: "ENTITY_ID_PLACEHOLDER", severity: "HARD", path: "registrationEntityId" },
    ],
  },
] satisfies IntakeGoldenCase[]);

// The lists with the severity rows of one case applied.
export function goldenListsFor(goldenCase: IntakeGoldenCase): IntakeListSnapshot {
  if (!goldenCase.severityRows) return INTAKE_GOLDEN_LISTS;
  return {
    revision: INTAKE_GOLDEN_LISTS.revision,
    lists: {
      ...INTAKE_GOLDEN_LISTS.lists,
      INTAKE_SEVERITY: {
        version: "test-1",
        rows: goldenCase.severityRows.map((row) => ({ ...row })),
      },
    },
  };
}

export function goldenContextFor(goldenCase: IntakeGoldenCase): IntakeContext {
  return { ...INTAKE_GOLDEN_CONTEXT, ...(goldenCase.context ?? {}) } as IntakeContext;
}

// Compares findings with a case's expectations: same rules, severities, paths and suggestions,
// in any order. Returns the differences as text (empty when they match).
export function compareGoldenFindings(
  goldenCase: IntakeGoldenCase,
  findings: readonly {
    rule: string;
    severity: string;
    path: string;
    suggestion?: string;
    messageKey?: string;
  }[],
): string[] {
  const key = (item: { rule: string; severity: string; path: string; suggestion?: string }) =>
    JSON.stringify([item.rule, item.severity, item.path, item.suggestion ?? null]);
  const want = goldenCase.expect.map(key).sort();
  const got = findings.map(key).sort();
  const problems: string[] = [];
  if (JSON.stringify(want) !== JSON.stringify(got)) {
    problems.push(
      `${goldenCase.id}: expected ${want.join(", ") || "none"}, got ${got.join(", ") || "none"}`,
    );
  }
  for (const expected of goldenCase.expect) {
    if (!expected.messageKey) continue;
    const match = findings.find(
      (item) => item.rule === expected.rule && item.path === expected.path,
    );
    if (match && match.messageKey !== expected.messageKey) {
      problems.push(
        `${goldenCase.id}: expected message ${expected.messageKey}, got ${match.messageKey ?? "none"}`,
      );
    }
  }
  return problems;
}
