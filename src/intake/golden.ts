// P-04 golden cases. The package tests, the backend tests and the frontend tests all run these
// same cases, so every channel is shown to give the same findings.
//
// All data here is synthetic. The list snapshot is made up for testing: for example its Dutch
// pattern needs the space (like Postal Codes v1.5.2 in the requirements), so "3054VG" is refused.
// It is not an official list and must never be loaded as one.
//
// CHECK_DIGIT_REGISTERS here is synthetic too. RA000681 is "proven: false", as in the real
// configuration (no GLEIF Pre-Check evidence yet). RA000990 and RA000991 are made-up registers
// that reuse the CNPJ algorithm with "proven: true" only to test the HARD path and the creation
// date condition. They prove nothing about any real register.
//
// DQC F2: ISO_3166_2 here is a small hand-picked subset (public ISO 3166-2 codes) for IT, ID, TH,
// PT, IL and RU only. Every other country (for example NL) counts as "no subdivisions" in these
// tests. REGION_LEVELS is a made-up configuration: only TH is "approved", to test the hard path.
// Neither is the real list or a real approval.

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
        { country_code: "HK", regex: "^(999077)?$" },
        { country_code: "JM", regex: "^((\\d{1,2})?)$" },
        { country_code: "LB", regex: "^(\\d{4}( \\d{4})?)$" },
        // As in the workbook: no anchors. The wrapper must still need a full match.
        { country_code: "MA", regex: "[1-9]\\d{4}" },
      ],
    },
    POSTAL_CODE_EXAMPLES: {
      version: "test-1",
      rows: [
        { country: "NL", example: "3054 VG", descriptionKey: "", required: "true" },
        { country: "FR", example: "75008", descriptionKey: "", required: "true" },
        // Contradicts the pattern on purpose: it must never be shown.
        { country: "ES", example: "60001", descriptionKey: "", required: "true" },
        { country: "HK", example: "", descriptionKey: "", required: "false" },
        { country: "JM", example: "", descriptionKey: "", required: "false" },
        { country: "LB", example: "", descriptionKey: "", required: "false" },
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
      rows: [
        { registration_authority: "RA000003", regex: "^\\d{8}$" },
        // Workbook RA Formats v1.12.1 patterns.
        {
          registration_authority: "RA000681",
          regex: "^([0-9A-Z]{2}\\.[0-9A-Z]{3}\\.[0-9A-Z]{3}\\/[0-9A-Z]{4}-\\d{2})$",
        },
        { registration_authority: "RA000990", regex: "^[0-9A-Z]{12}\\d{2}$" },
        { registration_authority: "RA000991", regex: "^[0-9A-Z]{12}\\d{2}$" },
        { registration_authority: "RA000992", regex: "^\\d{6}$" },
      ],
    },
    RA_INPUT_MASKS: {
      version: "test-1",
      rows: [
        { ra: "RA000681", mask: "##.###.###/####-##", example: "11.222.333/0001-81", nameKey: "" },
      ],
    },
    CHECK_DIGIT_REGISTERS: {
      version: "test-1",
      rows: [
        { ra: "RA000681", algorithm: "CNPJ_MOD11", proven: "false", fromCreationDate: "" },
        { ra: "RA000990", algorithm: "CNPJ_MOD11", proven: "true", fromCreationDate: "" },
        {
          ra: "RA000991",
          algorithm: "CNPJ_MOD11",
          proven: "true",
          fromCreationDate: "2016-01-01",
        },
        // No local algorithm: not checked at entry, never reported as a pass.
        { ra: "RA000992", algorithm: "", proven: "false", fromCreationDate: "" },
      ],
    },
    PLACEHOLDERS: {
      version: "test-1",
      rows: [
        { Placeholders: "N/A", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "UNKNOWN", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "NOT AVAILABLE", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "000000", Applicable_for_OtherLegalForm: "no" },
        // Workbook Placeholders v1.4.0 values used by the F2 address cases.
        { Placeholders: "S/N", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "000", Applicable_for_OtherLegalForm: "yes" },
        { Placeholders: "NA", Applicable_for_OtherLegalForm: "yes" },
      ],
    },
    ISO_3166_2: {
      version: "test-1",
      rows: [
        {
          code: "IT-25",
          country_code: "IT",
          name: "Lombardia",
          subdivision_type: "Region",
          parent_code: "",
        },
        {
          code: "IT-BG",
          country_code: "IT",
          name: "Bergamo",
          subdivision_type: "Province",
          parent_code: "IT-25",
        },
        {
          code: "IT-MI",
          country_code: "IT",
          name: "Milano",
          subdivision_type: "Metropolitan city",
          parent_code: "IT-25",
        },
        {
          code: "IT-62",
          country_code: "IT",
          name: "Lazio",
          subdivision_type: "Region",
          parent_code: "",
        },
        {
          code: "IT-RM",
          country_code: "IT",
          name: "Roma",
          subdivision_type: "Metropolitan city",
          parent_code: "IT-62",
        },
        {
          code: "ID-JW",
          country_code: "ID",
          name: "Jawa",
          subdivision_type: "Geographical unit",
          parent_code: "",
        },
        {
          code: "ID-JB",
          country_code: "ID",
          name: "Jawa Barat",
          subdivision_type: "Province",
          parent_code: "ID-JW",
        },
        {
          code: "ID-JK",
          country_code: "ID",
          name: "Jakarta Raya",
          subdivision_type: "Capital district",
          parent_code: "ID-JW",
        },
        {
          code: "ID-YO",
          country_code: "ID",
          name: "Yogyakarta",
          subdivision_type: "Special region",
          parent_code: "ID-JW",
        },
        {
          code: "TH-10",
          country_code: "TH",
          name: "Krung Thep Maha Nakhon",
          subdivision_type: "Metropolitan administration",
          parent_code: "",
        },
        {
          code: "TH-50",
          country_code: "TH",
          name: "Chiang Mai",
          subdivision_type: "Province",
          parent_code: "",
        },
        {
          code: "TH-S",
          country_code: "TH",
          name: "Phatthaya",
          subdivision_type: "Special administrative city",
          parent_code: "",
        },
        {
          code: "PT-11",
          country_code: "PT",
          name: "Lisboa",
          subdivision_type: "District",
          parent_code: "",
        },
        {
          code: "PT-30",
          country_code: "PT",
          name: "Região Autónoma da Madeira",
          subdivision_type: "Autonomous region",
          parent_code: "",
        },
        {
          code: "IL-TA",
          country_code: "IL",
          name: "Tel Aviv",
          subdivision_type: "District",
          parent_code: "",
        },
        {
          code: "RU-MOW",
          country_code: "RU",
          name: "Moskva",
          subdivision_type: "Autonomous city",
          parent_code: "",
        },
      ],
    },
    REGION_LEVELS: {
      version: "test-1",
      rows: [
        {
          country: "IT",
          allowedTypes: "Province|Metropolitan city",
          allowedCodes: "",
          helperText: "provinces",
          approved: "false",
        },
        {
          country: "ID",
          allowedTypes: "Province|Special region|Capital district",
          allowedCodes: "",
          helperText: "provinces; Special Region of Yogyakarta; capital district",
          approved: "false",
        },
        {
          country: "TH",
          allowedTypes: "Province",
          allowedCodes: "TH-10",
          helperText: "provinces",
          approved: "true",
        },
      ],
    },
    // DQC F3 (E-06, E-07, E-08). Synthetic RA list (codes only; real codes are used for their
    // public numbers, no register data). RA000010 stands for a code that is NOT on the list.
    RA_LIST: {
      version: "test-1",
      rows: [
        "RA000001",
        "RA000002",
        "RA000003",
        "RA000004",
        "RA000005",
        "RA000013",
        "RA000020",
        "RA000021",
        "RA000092",
        "RA000123",
        "RA000372",
        "RA000397",
        "RA000500",
        "RA000585",
        "RA000586",
        "RA000603",
        "RA000629",
        "RA000681",
        "RA000754",
        "RA000990",
        "RA000991",
        "RA000992",
        "RA001124",
      ].map((ra_code) => ({ ra_code, jurisdiction_code: "XX" })),
    },
    // Explicitly empty: no register is restricted to the supporting role.
    OTHER_VALIDATION_AUTHORITY_ONLY: { version: "test-1", rows: [] },
    // The public pattern of GLEIF's Ineligible RA Formats v1.0.0 (Florida, RA000603).
    INELIGIBLE_RA_FORMATS: {
      version: "test-1",
      rows: [
        {
          registration_authority: "RA000603",
          regex: "^[GTW](?:\\d{5}|\\d{11})$",
        },
      ],
    },
    // DQC F4 (L-01): a few ELF rows in the ELF list file's columns. Real public ISO 20275 codes
    // where named (2HBR, 6QQB, 54M6, H0PO, Z0EY, ID30, 4QIE); codes starting with "T0" are
    // synthetic, for jurisdiction-scope and status tests only.
    ELF_LIST: {
      version: "test-1",
      rows: [
        {
          ELF_id: "1",
          ELF_code: "2HBR",
          country: "DE",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Gesellschaft mit beschränkter Haftung",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "GmbH",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "2",
          ELF_code: "6QQB",
          country: "DE",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Aktiengesellschaft",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "AG",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "3",
          ELF_code: "T0D1",
          country: "DE",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Synthetische Altform",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "SAF",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "INAC",
        },
        {
          ELF_id: "4",
          ELF_code: "54M6",
          country: "NL",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Besloten Vennootschap",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "BV;bv;B.V.;b.v.",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "5",
          ELF_code: "H0PO",
          country: "GB",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Private Limited Company",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "Ltd",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "6",
          ELF_code: "Z0EY",
          country: "GB",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Limited Liability Partnership",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "LLP",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "7",
          ELF_code: "ID30",
          country: "GB",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Limited Partnership",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "LP",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "8",
          ELF_code: "4QIE",
          country: "IN",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Sole Proprietorship",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "9",
          ELF_code: "T0U1",
          country: "US",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Synthetic Country Corporation",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "SCC",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "10",
          ELF_code: "T0U2",
          country: "US-DE",
          "Country sub-division code (ISO 3166-2)": "US-DE",
          entity_legal_form_name: "Synthetic Delaware Trust",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "SDT",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "11",
          ELF_code: "T0U3",
          country: "US-CA",
          "Country sub-division code (ISO 3166-2)": "US-CA",
          entity_legal_form_name: "Synthetic California Company",
          entity_legal_form_transliterated_name: "",
          "Abbreviations Local language": "SCO",
          "Abbreviations transliterated": "",
          "ELF Status ACTV/INAC": "ACTV",
        },
        {
          ELF_id: "12",
          ELF_code: "T0G1",
          country: "GR",
          "Country sub-division code (ISO 3166-2)": "",
          entity_legal_form_name: "Ανώνυμη Εταιρεία Συνθετική",
          entity_legal_form_transliterated_name: "Anonymi Etaireia Synthetiki",
          "Abbreviations Local language": "ΑΕΣ",
          "Abbreviations transliterated": "AES",
          "ELF Status ACTV/INAC": "ACTV",
        },
      ],
    },
    // DQC F4 (L-03): three rows in the shape of GLEIF's ELF Entity ID Regex list. Two rows share
    // one pattern on purpose (LP/NL/SL -> 4HTX and ID30).
    ELF_ENTITY_ID_REGEX: {
      version: "test-1",
      rows: [
        {
          ID: "1",
          country_code: "GB",
          regex_pattern: "^(LP|NL|SL)\\d{6}$",
          elf: "4HTX",
          description: "Private Fund Limited Partnership",
        },
        {
          ID: "5",
          country_code: "GB",
          regex_pattern: "^(LP|NL|SL)\\d{6}$",
          elf: "ID30",
          description: "Limited Partnership",
        },
        {
          ID: "13",
          country_code: "GB",
          regex_pattern: "^(OC|SO|NC)\\d{6}$",
          elf: "Z0EY",
          description: "Limited Liability Partnership",
        },
        {
          ID: "14",
          country_code: "IN",
          regex_pattern: "^([0-9]{2}[A-Z]{3}P[A-Z][0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z])$",
          elf: "4QIE",
          description: "Sole Proprietorship",
        },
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
  // When given, the finding's staff-acknowledgement flag must be exactly this.
  readonly needsStaffAck?: boolean;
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
const CNPJ = (registrationEntityId: string): CanonicalEntityPayload => ({
  ...valid,
  registrationAuthorityId: "RA000681",
  registrationEntityId,
});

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
    // F1 guidance order: removing spaces is tried first, so "75008" is now suggested.
    description: "FR 75 008 is refused with the suggestion 75008",
    given: { ...valid, legalAddress: address("FR", "75 008") },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "legalAddress.postalCode",
        suggestion: "75008",
      },
    ],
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
  {
    id: "F1-A01-OTHER-001",
    req: "A-01",
    description: "An other address is checked the same way (C000539)",
    given: { ...valid, otherAddress: [{ ...address("BR", "01310100"), type: "BRANCH" }] },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "otherAddress.0.postalCode",
        suggestion: "01310-100",
      },
    ],
  },
  {
    id: "F1-A01-TRANS-001",
    req: "A-01",
    description: "A transliterated address is checked the same way (C000539)",
    given: {
      ...valid,
      entityOtherTransliteratedAddress: [{ ...address("NL", "3054VG"), type: "AUTO" }],
    },
    expect: [
      {
        rule: "POSTAL_FORMAT",
        severity: "HARD",
        path: "entityOtherTransliteratedAddress.0.postalCode",
        suggestion: "3054 VG",
      },
    ],
  },
  {
    id: "F1-A01-HK-001",
    req: "A-01",
    description: "HK 999077 is accepted",
    given: { ...valid, legalAddress: address("HK", "999077") },
    expect: [],
  },
  {
    id: "F1-A01-HK-002",
    req: "A-01",
    description: "HK 123456 is refused",
    given: { ...valid, legalAddress: address("HK", "123456") },
    expect: [{ rule: "POSTAL_FORMAT", severity: "HARD", path: "legalAddress.postalCode" }],
  },
  {
    id: "F1-A01-MA-001",
    req: "A-01",
    description: "MA 123456 is refused although the unanchored pattern finds 12345 inside it",
    given: { ...valid, legalAddress: address("MA", "123456") },
    expect: [{ rule: "POSTAL_FORMAT", severity: "HARD", path: "legalAddress.postalCode" }],
  },
  {
    id: "F1-A01-NOTLISTED-001",
    req: "A-01",
    description: "A country not on the list accepts any value",
    given: { ...valid, legalAddress: address("AE", "anything 123") },
    expect: [],
  },
  {
    id: "F1-A02-001",
    req: "A-02",
    description: "DE legal address without a postal code is refused",
    given: { ...valid, legalAddress: address("DE", "") },
    expect: [
      {
        rule: "POSTAL_REQUIRED",
        severity: "HARD",
        path: "legalAddress.postalCode",
        messageKey: "intake.postal.required",
      },
    ],
  },
  {
    id: "F1-A02-002",
    req: "A-02",
    description: "HK, JM and LB addresses without a postal code are accepted",
    given: {
      ...valid,
      legalAddress: address("HK", ""),
      headquartersAddress: address("JM", ""),
      otherAddress: [{ ...address("LB", ""), type: "BRANCH" }],
    },
    expect: [],
  },
  {
    id: "F1-A02-003",
    req: "A-02",
    description: "AE (not on the list) without a postal code is accepted",
    given: { ...valid, legalAddress: address("AE", "") },
    expect: [],
  },
  {
    id: "F1-A02-004",
    req: "A-02",
    description: "A postal code of only spaces counts as empty",
    given: { ...valid, headquartersAddress: address("DE", "   ") },
    expect: [{ rule: "POSTAL_REQUIRED", severity: "HARD", path: "headquartersAddress.postalCode" }],
  },
  {
    id: "F1-E01-001",
    req: "E-01",
    description: "RA000681 11.222.333/0001-81 is accepted",
    given: CNPJ("11.222.333/0001-81"),
    expect: [],
  },
  {
    id: "F1-E01-002",
    req: "E-01",
    description: "RA000681 11222333000181 is refused with the CNPJ form as a suggestion",
    given: CNPJ("11222333000181"),
    expect: [
      {
        rule: "ENTITY_ID_FORMAT",
        severity: "HARD",
        path: "registrationEntityId",
        suggestion: "11.222.333/0001-81",
        messageKey: "intake.entityId.formatExample",
      },
    ],
  },
  {
    id: "F1-E01-004",
    req: "E-01",
    description: "A register with no format accepts any number",
    given: { ...valid, registrationAuthorityId: "RA000004", registrationEntityId: "x-1 / 2" },
    expect: [],
  },
  {
    id: "F1-E01-006",
    req: "E-01",
    description: "Validation authority and other validation authority numbers are checked too",
    given: {
      ...valid,
      validationAuthority: {
        registrationAuthorityId: "RA000681",
        registrationEntityId: "11222333000181",
      },
      otherValidationAuthority: [
        { registrationAuthorityId: "RA000003", registrationEntityId: "1234 5678" },
      ],
    },
    expect: [
      {
        rule: "ENTITY_ID_FORMAT",
        severity: "HARD",
        path: "validationAuthority.registrationEntityId",
        suggestion: "11.222.333/0001-81",
      },
      {
        rule: "ENTITY_ID_FORMAT",
        severity: "HARD",
        path: "otherValidationAuthority.0.registrationEntityId",
        suggestion: "12345678",
      },
    ],
  },
  {
    id: "F1-E02-001",
    req: "E-02",
    description: "The letters-and-digits CNPJ 12.ABC.345/01DE-35 is accepted",
    given: CNPJ("12.ABC.345/01DE-35"),
    expect: [],
  },
  {
    id: "F1-E02-002",
    req: "E-02",
    description: "CNPJ with a wrong check digit, algorithm not proven yet: plain warning, no ack",
    given: CNPJ("11.222.333/0001-82"),
    expect: [
      {
        rule: "ENTITY_ID_CHECK_DIGIT",
        severity: "WARN",
        path: "registrationEntityId",
        messageKey: "intake.entityId.cnpjCheckDigit",
        needsStaffAck: false,
      },
    ],
  },
  {
    id: "F1-E02-003",
    req: "E-02",
    description: "A proven algorithm and a wrong check digit: hard stop",
    given: {
      ...valid,
      registrationAuthorityId: "RA000990",
      registrationEntityId: "11222333000182",
    },
    expect: [{ rule: "ENTITY_ID_CHECK_DIGIT", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "F1-E02-004",
    req: "E-02",
    description: "Creation date before fromCreationDate (2015-12-31): not checked",
    given: {
      ...valid,
      registrationAuthorityId: "RA000991",
      registrationEntityId: "11222333000182",
      entityCreationDate: "2015-12-31",
    },
    expect: [],
  },
  {
    id: "F1-E02-005",
    req: "E-02",
    description: "Creation date on fromCreationDate (2016-01-01): checked",
    given: {
      ...valid,
      registrationAuthorityId: "RA000991",
      registrationEntityId: "11222333000182",
      entityCreationDate: "2016-01-01",
    },
    expect: [{ rule: "ENTITY_ID_CHECK_DIGIT", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "F1-E02-006",
    req: "E-02",
    description: "A number that fails E-01 gets only the format finding",
    given: CNPJ("11.222.333/0001-8X"),
    expect: [{ rule: "ENTITY_ID_FORMAT", severity: "HARD", path: "registrationEntityId" }],
  },
  {
    id: "F1-E02-007",
    req: "E-02",
    description: "A register with no local algorithm gets no check-digit finding",
    given: { ...valid, registrationAuthorityId: "RA000992", registrationEntityId: "123456" },
    expect: [],
  },
  // ------------------------------------------------------------------------------- DQC F2
  {
    id: "F2-A03-001",
    req: "A-03",
    description: "ID legal address with no region: hard stop (C000524)",
    given: { ...valid, legalAddress: address("ID", "10110") },
    expect: [
      {
        rule: "REGION_REQUIRED",
        severity: "HARD",
        path: "legalAddress.region",
        messageKey: "intake.region.required",
      },
    ],
  },
  {
    id: "F2-A03-002",
    req: "A-03",
    description: "IL address with no region: warning without staff acknowledgement",
    given: { ...valid, legalAddress: address("IL", "") },
    expect: [
      {
        rule: "REGION_RECOMMENDED",
        severity: "WARN",
        path: "legalAddress.region",
        needsStaffAck: false,
      },
    ],
  },
  {
    id: "F2-A03-003",
    req: "A-03",
    description: "RU headquarters address with no region: warning",
    given: { ...valid, headquartersAddress: address("RU", "") },
    expect: [
      {
        rule: "REGION_RECOMMENDED",
        severity: "WARN",
        path: "headquartersAddress.region",
        needsStaffAck: false,
      },
    ],
  },
  {
    id: "F2-A03-004",
    req: "A-03",
    description: "A region for a country with no subdivisions is refused",
    given: { ...valid, legalAddress: { ...address("NL", "3054 VG"), region: "NL-NH" } },
    expect: [{ rule: "REGION_NOT_EXPECTED", severity: "HARD", path: "legalAddress.region" }],
  },
  {
    id: "F2-A03-005",
    req: "A-03",
    description: "A region of another country is refused (C000460)",
    given: { ...valid, legalAddress: { ...address("PT", ""), region: "IT-MI" } },
    expect: [
      {
        rule: "REGION_VALID",
        severity: "HARD",
        path: "legalAddress.region",
        messageKey: "intake.region.wrongCountry",
      },
    ],
  },
  {
    id: "F2-A03-006",
    req: "A-03",
    description: "A well-formed code that is not in the active list is refused",
    given: { ...valid, legalAddress: { ...address("IT", ""), region: "IT-ZZ" } },
    expect: [
      {
        rule: "REGION_VALID",
        severity: "HARD",
        path: "legalAddress.region",
        messageKey: "intake.region.invalid",
      },
    ],
  },
  {
    id: "F2-A03-007",
    req: "A-03",
    description: "A lower-case code is refused with the capitalised code as a suggestion",
    given: { ...valid, legalAddress: { ...address("IT", ""), region: "it-mi" } },
    expect: [
      { rule: "REGION_VALID", severity: "HARD", path: "legalAddress.region", suggestion: "IT-MI" },
    ],
  },
  {
    id: "F2-A03-008",
    req: "A-03",
    description: "Other and transliterated addresses use their own country (C000526)",
    given: {
      ...valid,
      otherAddress: [{ ...address("ID", ""), type: "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS" }],
      entityOtherTransliteratedAddress: [
        { ...address("ID", ""), type: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS" },
      ],
    },
    expect: [
      {
        rule: "REGION_REQUIRED",
        severity: "HARD",
        path: "entityOtherTransliteratedAddress.0.region",
      },
      { rule: "REGION_REQUIRED", severity: "HARD", path: "otherAddress.0.region" },
    ],
  },
  {
    id: "F2-A03-009",
    req: "A-03",
    description: "Legal and headquarters addresses in different countries are each checked",
    given: {
      ...valid,
      legalAddress: { ...address("IT", ""), region: "IT-MI" },
      headquartersAddress: address("ID", ""),
    },
    expect: [{ rule: "REGION_REQUIRED", severity: "HARD", path: "headquartersAddress.region" }],
  },
  {
    id: "F2-A03-010",
    req: "A-03",
    description: "City repeated in line 2: warning, nothing removed",
    given: { ...valid, legalAddress: { ...address("NL", "3054 VG"), line2: "Testville" } },
    expect: [
      {
        rule: "ADDRESS_ELEMENT_REPEATED",
        severity: "WARN",
        path: "legalAddress.line2",
        needsStaffAck: false,
      },
    ],
  },
  {
    id: "F2-A03-011",
    req: "A-03",
    description:
      "Region name repeated as whole words; a city shorter than four characters is ignored",
    given: {
      ...valid,
      legalAddress: {
        ...address("IT", ""),
        city: "Ede",
        region: "IT-MI",
        line2: "Ede centro",
        line3: "Milano Nord",
      },
    },
    expect: [
      {
        rule: "ADDRESS_ELEMENT_REPEATED",
        severity: "WARN",
        path: "legalAddress.line3",
        needsStaffAck: false,
      },
    ],
  },
  {
    id: "F2-A04-001",
    req: "A-04",
    description: "IT-25 is a region, Italy expects a province: warning for VLA",
    given: { ...valid, legalAddress: { ...address("IT", ""), region: "IT-25" } },
    expect: [
      {
        rule: "REGION_LEVEL",
        severity: "WARN",
        path: "legalAddress.region",
        messageKey: "intake.region.levelExample",
        needsStaffAck: true,
      },
    ],
  },
  {
    id: "F2-A04-002",
    req: "A-04",
    description: "Severity HARD with an unapproved mapping: still a warning",
    given: { ...valid, legalAddress: { ...address("IT", ""), region: "IT-25" } },
    severityRows: [{ rule: "REGION_LEVEL", severity: "HARD" }],
    expect: [
      { rule: "REGION_LEVEL", severity: "WARN", path: "legalAddress.region", needsStaffAck: true },
    ],
  },
  {
    id: "F2-A04-003",
    req: "A-04",
    description: "Severity HARD with an approved mapping: hard stop",
    given: { ...valid, legalAddress: { ...address("TH", ""), region: "TH-S" } },
    severityRows: [{ rule: "REGION_LEVEL", severity: "HARD" }],
    expect: [{ rule: "REGION_LEVEL", severity: "HARD", path: "legalAddress.region" }],
  },
  {
    id: "F2-A04-004",
    req: "A-04",
    description: "An allowed single code is accepted whatever its type",
    given: { ...valid, legalAddress: { ...address("TH", ""), region: "TH-10" } },
    expect: [],
  },
  {
    id: "F2-A04-005",
    req: "A-04",
    description: "A country with no REGION_LEVELS row gets no level restriction",
    given: { ...valid, legalAddress: { ...address("PT", ""), region: "PT-30" } },
    expect: [],
  },
  {
    id: "F2-A06-001",
    req: "A-06",
    description: "Additional line N/A, any case: hard stop (C000440)",
    given: {
      ...valid,
      legalAddress: { ...address("NL", "3054 VG"), line2: "n/a" },
      headquartersAddress: { ...address("NL", "3054 VG"), line3: "000" },
    },
    expect: [
      {
        rule: "ADDRESS_PLACEHOLDER",
        severity: "HARD",
        path: "headquartersAddress.line3",
        messageKey: "intake.address.placeholder",
      },
      {
        rule: "ADDRESS_PLACEHOLDER",
        severity: "HARD",
        path: "legalAddress.line2",
        messageKey: "intake.address.placeholder",
      },
    ],
  },
  {
    id: "F2-A06-002",
    req: "A-06",
    description: "First line 'Rua das Flores, S/N' is accepted",
    given: {
      ...valid,
      legalAddress: { ...address("NL", "3054 VG"), line1: "Rua das Flores, S/N" },
    },
    expect: [],
  },
  {
    id: "F2-A06-003",
    req: "A-06",
    description: "First line '-' is punctuation only: hard stop",
    given: { ...valid, legalAddress: { ...address("NL", "3054 VG"), line1: "-" } },
    expect: [{ rule: "ADDRESS_PUNCT_ONLY", severity: "HARD", path: "legalAddress.line1" }],
  },
  {
    id: "F2-A06-004",
    req: "A-06",
    description: "City 'UNKNOWN' and 'n/a': hard stop with the city message",
    given: {
      ...valid,
      legalAddress: { ...address("NL", "3054 VG"), city: "UNKNOWN" },
      otherAddress: [
        { ...address("NL", "3054 VG"), city: "n/a", type: "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS" },
      ],
    },
    expect: [
      {
        rule: "ADDRESS_PLACEHOLDER",
        severity: "HARD",
        path: "legalAddress.city",
        messageKey: "intake.address.requiredValue",
      },
      {
        rule: "ADDRESS_PLACEHOLDER",
        severity: "HARD",
        path: "otherAddress.0.city",
        messageKey: "intake.address.requiredValue",
      },
    ],
  },
  {
    id: "F2-A06-005",
    req: "A-06",
    description: "Empty optional lines and Unicode letters are accepted",
    given: {
      ...valid,
      legalAddress: { ...address("NL", "3054 VG"), line2: "", line3: "   " },
      otherAddress: [
        {
          line1: "東京都千代田区1-1",
          city: "千代田区",
          country: "NL",
          postalCode: "3054 VG",
          type: "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS",
        },
      ],
    },
    expect: [],
  },
  {
    id: "F2-A06-006",
    req: "A-06",
    description:
      "Transliterated city 'NA' in Norway is the workbook exception; '—' elsewhere is refused",
    given: {
      ...valid,
      entityOtherTransliteratedAddress: [
        {
          line1: "Storgata 1",
          city: "NA",
          country: "NO",
          type: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS",
        },
        {
          line1: "Main Street 1",
          line2: "—",
          city: "Testville",
          country: "NL",
          postalCode: "3054 VG",
          type: "AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS",
        },
      ],
    },
    expect: [
      {
        rule: "ADDRESS_PUNCT_ONLY",
        severity: "HARD",
        path: "entityOtherTransliteratedAddress.1.line2",
      },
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
    needsStaffAck?: boolean;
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
    if (!expected.messageKey && expected.needsStaffAck === undefined) continue;
    const match = findings.find(
      (item) => item.rule === expected.rule && item.path === expected.path,
    );
    if (
      match &&
      expected.needsStaffAck !== undefined &&
      (match.needsStaffAck ?? false) !== expected.needsStaffAck
    ) {
      problems.push(
        `${goldenCase.id}: expected needsStaffAck ${String(expected.needsStaffAck)}, got ${String(match.needsStaffAck)}`,
      );
    }
    if (match && expected.messageKey && match.messageKey !== expected.messageKey) {
      problems.push(
        `${goldenCase.id}: expected message ${expected.messageKey}, got ${match.messageKey ?? "none"}`,
      );
    }
  }
  return problems;
}
