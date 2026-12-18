// P-04: the only changes the system makes to entered text on its own.
//
// - Every supported text field: space-like characters (for example the non-breaking space) become
//   a normal space, and spaces at the start and the end are removed.
// - Postal codes (A-01 rule 4): letters become capitals and runs of spaces become one space.
//
// Nothing else changes: no accents are removed, nothing is transliterated, punctuation and leading
// zeros stay, and dates are never touched (D-08 must see the raw value). Both functions are
// idempotent: running them twice gives the same result as running them once.

import type { CanonicalEntityPayload, IntakeNormalisationChange } from "./types";

// Unicode space separators (Zs) other than the normal space, plus tab and line breaks.
const SPACE_LIKE = /[\t\n\v\f\r\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]/g;

export function normaliseText(value: string): string {
  return value.replace(SPACE_LIKE, " ").trim();
}

// GLEIF $NORMALIZED comparison value: no spaces, no punctuation or symbols, capital letters.
// Accents stay. Used only to compare two values; never stored or shown instead of the entry.
// Input longer than 2000 characters is cut first, so the work stays small.
const NOT_COMPARED = /[\p{P}\p{S}\p{Z}\s]+/gu;
export function gleifNormalized(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.slice(0, 2000).replace(NOT_COMPARED, "").toUpperCase();
}

export function normalisePostalCode(value: string): string {
  return normaliseText(value).replace(/ {2,}/g, " ").toUpperCase();
}

type Kind = "text" | "postal";

const ADDRESS_FIELDS: readonly (readonly [string, Kind])[] = [
  ["line1", "text"],
  ["line2", "text"],
  ["line3", "text"],
  ["city", "text"],
  ["region", "text"],
  ["country", "text"],
  ["postalCode", "postal"],
  ["mailRouting", "text"],
];
const AUTHORITY_FIELDS: readonly (readonly [string, Kind])[] = [
  ["registrationAuthorityId", "text"],
  ["otherRegistrationAuthorityId", "text"],
  ["registrationEntityId", "text"],
];
const TOP_FIELDS: readonly (readonly [string, Kind])[] = [
  ["legalName", "text"],
  ["legalJurisdiction", "text"],
  ["registrationAuthorityId", "text"],
  ["otherRegistrationAuthorityId", "text"],
  ["registrationEntityId", "text"],
  ["entityLegalFormCode", "text"],
  ["otherEntityLegalFormName", "text"],
  ["entityCategory", "text"],
];

function normaliseFields(
  source: unknown,
  fields: readonly (readonly [string, Kind])[],
  prefix: string,
  changes: IntakeNormalisationChange[],
): unknown {
  if (!source || typeof source !== "object" || Array.isArray(source)) return source;
  const input = source as Record<string, unknown>;
  const out: Record<string, unknown> = { ...input };
  for (const [field, kind] of fields) {
    if (!Object.prototype.hasOwnProperty.call(input, field)) continue;
    const value = input[field];
    if (typeof value !== "string") continue;
    const next = kind === "postal" ? normalisePostalCode(value) : normaliseText(value);
    if (next !== value) {
      out[field] = next;
      changes.push({ path: prefix + field, from: value, to: next });
    }
  }
  return out;
}

function normaliseList(
  source: unknown,
  fields: readonly (readonly [string, Kind])[],
  prefix: string,
  changes: IntakeNormalisationChange[],
): unknown {
  if (!Array.isArray(source)) return source;
  return source.map((item, index) => normaliseFields(item, fields, `${prefix}.${index}.`, changes));
}

// Returns a normalised copy and the list of changed paths. The input is not modified. Only the
// fields named above are touched; every other field is copied as it is.
export function normalisePayload(payload: CanonicalEntityPayload): {
  payload: CanonicalEntityPayload;
  changes: readonly IntakeNormalisationChange[];
} {
  const changes: IntakeNormalisationChange[] = [];
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { payload, changes };
  }
  const out = normaliseFields(payload, TOP_FIELDS, "", changes) as Record<string, unknown>;
  for (const key of ["legalAddress", "headquartersAddress"]) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      out[key] = normaliseFields(out[key], ADDRESS_FIELDS, `${key}.`, changes);
    }
  }
  for (const key of ["otherAddress", "entityOtherTransliteratedAddress"]) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      out[key] = normaliseList(out[key], ADDRESS_FIELDS, key, changes);
    }
  }
  for (const key of ["otherEntityNames", "transliteratedOtherEntityNames"]) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      out[key] = normaliseList(out[key], [["name", "text"]], key, changes);
    }
  }
  // DQC F5 (N-01): successor names get the same space tidy-up as other names.
  if (Object.prototype.hasOwnProperty.call(payload, "events")) {
    out["events"] = normaliseList(
      out["events"],
      [["successorEntityName", "text"]],
      "events",
      changes,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "successorEntity")) {
    out["successorEntity"] = normaliseFields(
      out["successorEntity"],
      [["name", "text"]],
      "successorEntity.",
      changes,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "validationAuthority")) {
    out["validationAuthority"] = normaliseFields(
      out["validationAuthority"],
      AUTHORITY_FIELDS,
      "validationAuthority.",
      changes,
    );
  }
  if (Object.prototype.hasOwnProperty.call(payload, "otherValidationAuthority")) {
    out["otherValidationAuthority"] = normaliseList(
      out["otherValidationAuthority"],
      AUTHORITY_FIELDS,
      "otherValidationAuthority",
      changes,
    );
  }
  return { payload: out as CanonicalEntityPayload, changes };
}
