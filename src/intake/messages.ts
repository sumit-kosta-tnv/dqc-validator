// P-05: the authoritative English text for every intake message key.
//
// Rules return only a message key and parameters, never text. The frontend copies this
// catalogue into src/locales/en/client/create-lei.json (under "intake") and the backend into its
// English locale seed; a test in each repository checks that the copies are the same.
// Translations for other languages are entered by people through the translation admin screen.
//
// Placeholders use the i18next form {{name}}. Client messages never contain a pattern or a check ID.

export const INTAKE_MESSAGES_EN = Object.freeze({
  "intake.common.summary": "Please correct the highlighted fields.",
  "intake.common.generic": "Please check this value.",
  "intake.common.unavailable": "This check could not run right now. Please try again later.",
  "intake.common.useSuggestion": "Use {{suggestion}}",
  "intake.common.warning": "Please review this value.",
  "intake.common.formatHint": "Format, for example {{example}}",
  "intake.postal.format": "Enter a postal code in the format used in {{country}}.",
  "intake.postal.formatExample":
    "Enter a postal code in the format used in {{country}}, for example {{example}}.",
  "intake.postal.required": "Postal code is required for addresses in {{country}}.",
  // DQC F2: A-03, A-04 and A-06.
  "intake.region.required": "Choose the region for this address in {{country}}.",
  "intake.region.recommended":
    "Choose the region for this address in {{country}} if you can. It helps identify the address.",
  "intake.region.notExpected": "Addresses in {{country}} have no region. Leave the region empty.",
  "intake.region.invalid":
    "{{region}} is not a current region code. Choose a region from the list.",
  "intake.region.wrongCountry":
    "Region {{region}} does not belong to {{country}}. Choose a region of {{country}}.",
  "intake.region.level":
    "Region {{region}} is a {{regionType}}. For {{country}}, GLEIF expects: {{expectedTypes}}.",
  "intake.region.levelExample":
    "Region {{region}} is a {{regionType}}. For {{country}}, GLEIF expects: {{expectedTypes}}, for example {{example}}.",
  "intake.region.unavailable": "The regions could not be loaded. Please try again.",
  "intake.address.repeatedElement":
    'This line repeats "{{value}}", which is already in another address field. Enter each part of the address once.',
  "intake.address.placeholder":
    "Leave this line empty if there is nothing to add. Don't enter N/A.",
  "intake.address.requiredValue": "Enter the city.",
  "intake.address.postalPlaceholder":
    "Enter the postal code, or leave it empty if the address has none. Don't enter N/A.",
  "intake.address.punctuationOnly": "Enter a valid address value, not only punctuation.",
  "intake.entityId.required": "Enter the registration number issued by the selected register.",
  "intake.entityId.otherRegisterRequired": "Enter the name of the register.",
  "intake.entityId.notIssued":
    "This register does not issue registration numbers. Leave the registration number empty.",
  "intake.entityId.notAllowed":
    "Remove the registration number when no registration authority applies.",
  "intake.entityId.placeholder":
    "Enter the actual registration number, not a placeholder such as N/A.",
  "intake.entityId.punctuation": "The registration number cannot be only punctuation or symbols.",
  "intake.entityId.format":
    "The registration number does not match the format used by this register.",
  "intake.entityId.formatExample":
    "The registration number does not match the format used by this register, for example {{example}}.",
  "intake.entityId.checkDigit":
    "The check digits of this registration number are not correct. Check the number on the register's document.",
  "intake.entityId.cnpjCheckDigit":
    "This CNPJ isn't valid: the last two digits don't match. Check the number on the CNPJ card.",
  "intake.entityId.sometimesMissing":
    "Check whether this register has issued a number for the entity. If no number exists, record your review before continuing.",
  // DQC F3 (E-06, E-07, E-08).
  "intake.entityId.otherAuthorityRetired":
    "Validation authority {{authority}} is no longer on GLEIF's current list. Check the correct register and select it.",
  "intake.entityId.otherAuthorityInvalid":
    "{{authority}} is not on GLEIF's current list of registers. Select a current registration authority.",
  "intake.entityId.otherAuthorityDuplicate":
    "This supporting register has already been added (row {{row}}). Add each register once.",
  "intake.entityId.otherAuthorityNoRegister":
    "RA999999 means no register, so it can't be a supporting source. Select an applicable supporting register.",
  "intake.entityId.otherAuthorityOnly":
    "This register can only be added as a supporting source. Choose the main register for the entity.",
  "intake.entityId.ineligible":
    "This registration number belongs to a registration type that is not eligible for an LEI. Enter the registration number of the legal entity itself.",
  "intake.entityId.ineligibleFlorida":
    "This number is a Florida fictitious name or trademark registration, which can't have an LEI. Enter the registration number of the legal entity itself.",
  "intake.entityId.cleared":
    "{{authority}} does not issue a registration number for this purpose, so the number has been removed.",
  "intake.otherAuthority.required":
    "Enter the name of the register, for example Registro Mercantil de Madrid.",
  "intake.otherAuthority.placeholder":
    "Enter the actual name of the register, not a placeholder or an abbreviation such as N/A.",
  "intake.otherAuthority.punctuationOnly":
    "The name of the register cannot be only punctuation or symbols.",
  "intake.otherAuthority.looksLikeCode":
    "Enter the name of the register, not a registration authority code such as RA000123.",
  "intake.otherAuthority.digitsOnly": "Enter the name of the register, not a number.",
  "intake.otherAuthority.equalsLegalName":
    "Enter the name of the register, not the legal name of the entity.",
  "intake.otherAuthority.codeDigitsOnly":
    "The validation authority code cannot be only digits. Select a registration authority code.",
  "intake.name.required": "Enter the legal name of the entity.",
  "intake.name.placeholder": "Enter the actual legal name, not a placeholder or only punctuation.",
  // DQC F5 (N-01, N-02).
  // DQC F6 (T-05, T-06).
  "intake.address.localLanguage":
    "Addresses in {{country}} should be in {{languageName}} and tagged {{language}}. GLEIF's check is expected to fail with another language.",
  "intake.address.localLanguageRegional":
    "Addresses in {{country}} should be in {{languageName}} and tagged {{language}} (also accepted: {{codes}}). GLEIF's check is expected to fail with another language.",
  "intake.address.languageRecommended":
    "The usual language for addresses in {{country}} is {{languageName}} ({{language}}).",
  "intake.language.tagRequired": "Select the language of this value.",
  "intake.legalForm.scriptMismatch":
    "Write the legal form in the same language as the legal address ({{languageName}}). Characters not allowed: {{characters}}.",
  "intake.name.successorPlaceholder":
    "Enter the successor entity's actual legal name. {{value}} is not a valid successor name.",
  "intake.name.successorPunctuationOnly":
    "The successor entity name cannot consist only of punctuation.",
  "intake.name.alternativeEqualsPrevious":
    "This name is already recorded as a previous legal name (other name {{row}}).",
  "intake.legalForm.otherNameRequired":
    "Enter the name of the legal form when the legal form is not on the list.",
  "intake.legalForm.placeholder": "Enter the actual name of the legal form, not a placeholder.",
  "intake.legalForm.punctuation":
    "The name of the legal form cannot be only punctuation or symbols.",
  "intake.legalForm.noLetters":
    "Write the name of the legal form, for example Unincorporated association. It must contain letters.",
  "intake.legalForm.equalsLegalName":
    "Write the name of the legal form, not the legal name of the entity.",
  "intake.legalForm.notExpected":
    "Remove the legal form name. It is only used when the legal form is not on the list (8888 or 9999).",
  "intake.legalForm.elfRequestDateMissing":
    "Record the date of the ELF request sent to GLEIF before issuing this LEI.",
  "intake.legalForm.elfRequestDateFuture": "The date of the ELF request cannot be in the future.",
  "intake.legalForm.elfConfirmationRequired":
    "Confirm that the legal form text matches the request sent to GLEIF before issuing this LEI.",
  "intake.legalForm.textIsListed":
    "{{value}} has its own legal form code in {{country}} ({{code}}). Choose it from the list instead of typing it.",
  "intake.legalForm.multipleMatches":
    "{{value}} matches more than one listed legal form in {{country}} ({{codes}}). Choose the right one from the list instead of typing it.",
  "intake.legalForm.textIsCode":
    "Enter the name of the legal form, not a code. If the legal form has its own code, choose it from the list.",
  "intake.legalForm.entityIdMismatch":
    "This registration number matches the pattern for {{names}} ({{codes}}). Choose that legal form, or check the registration number.",
  "intake.legalForm.entityIdSingleChoice":
    "This registration number matches the pattern for {{names}} ({{codes}}). Check that this is the right legal form.",
  "intake.legalForm.entityIdMultipleChoices":
    "This registration number matches more than one legal form: {{names}} ({{codes}}). Choose the right one.",
  "intake.category.required": "Select the entity category.",
  "intake.date.year": "Enter a date with a four-digit year that does not start with 0.",
  // DQC F7 (D-09).
  "intake.creationDate.tooFarAhead":
    "The creation date can't be more than 30 days from today. Check the date on the registration document. The latest allowed date is {{maximumDate}}.",
  "intake.creationDate.future":
    "The entity creation date is in the future. Please confirm that it matches the registration document.",
  "intake.creationDate.invalid": "Enter a real calendar date, for example 2001-05-01.",
} as const);

export type IntakeMessageKey = keyof typeof INTAKE_MESSAGES_EN;
export const INTAKE_MESSAGE_KEYS = Object.freeze(
  Object.keys(INTAKE_MESSAGES_EN),
) as readonly IntakeMessageKey[];

const PLACEHOLDER = /\{\{\s*([A-Za-z][A-Za-z0-9]{0,40})\s*\}\}/g;

// The parameter names a message uses, for example ["country", "example"].
export function messageParameterNames(text: string): readonly string[] {
  return [...text.matchAll(PLACEHOLDER)].map((match) => match[1] ?? "");
}

// Fills {{name}} placeholders from params. Only own string or number values are used; a missing
// parameter leaves an empty string, never the placeholder itself. The result is plain text:
// callers must still escape it for the place they show it (HTML, spreadsheet, log).
export function interpolateMessage(
  text: string,
  params: Readonly<Record<string, unknown>> | undefined,
): string {
  return text.replace(PLACEHOLDER, (_match, name: string) => {
    if (!params || !Object.prototype.hasOwnProperty.call(params, name)) return "";
    const value = params[name];
    return typeof value === "string" || typeof value === "number" ? String(value) : "";
  });
}

// English text for a finding, used for API responses and logs. An unknown key gives the safe
// generic message, never the raw key.
export function renderIntakeMessageEn(finding: {
  readonly messageKey: string;
  readonly params?: Readonly<Record<string, unknown>>;
}): string {
  const catalogue = INTAKE_MESSAGES_EN as Readonly<Record<string, string>>;
  const text = Object.prototype.hasOwnProperty.call(catalogue, finding.messageKey)
    ? catalogue[finding.messageKey]
    : undefined;
  return interpolateMessage(text ?? INTAKE_MESSAGES_EN["intake.common.generic"], finding.params);
}

// The catalogue as the nested object the locale JSON files use: { intake: { postal: { ... } } }.
export function intakeMessagesAsNestedJson(): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [key, text] of Object.entries(INTAKE_MESSAGES_EN)) {
    const parts = key.split(".");
    let node = root;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) node[part] = text;
      else {
        const next = node[part];
        if (!next || typeof next !== "object") node[part] = {};
        node = node[part] as Record<string, unknown>;
      }
    });
  }
  return root;
}
