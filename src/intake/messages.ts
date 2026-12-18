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
  "intake.postal.format": "Enter a postal code in the format used in {{country}}.",
  "intake.postal.formatExample":
    "Enter a postal code in the format used in {{country}}, for example {{example}}.",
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
  "intake.entityId.sometimesMissing":
    "Check whether this register has issued a number for the entity. If no number exists, record your review before continuing.",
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
  "intake.category.required": "Select the entity category.",
  "intake.date.year": "Enter a date with a four-digit year that does not start with 0.",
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
