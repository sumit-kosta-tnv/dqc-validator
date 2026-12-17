// Turns the canonical intake payload into the record shape of the existing check engine
// (DqcEntityRecord), so intake rules can reuse the engine's checks without a second copy.
// Only own string values are read; anything else is left out.

import type { DqcAddress, DqcEntityRecord } from "../types/entity.types";
import { parseIsoTimestamp, toUtcCalendarDate } from "../utils/utc";
import type { CanonicalAddress, CanonicalEntityPayload } from "./types";

const text = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

function address(source: CanonicalAddress | undefined): DqcAddress | undefined {
  if (!source || typeof source !== "object") return undefined;
  const lines = [text(source.line2), text(source.line3)].filter((line): line is string => !!line);
  const out: Record<string, unknown> = {};
  const set = (key: string, value: unknown) => {
    if (value !== undefined) out[key] = value;
  };
  set("language", text(source.language));
  set("firstAddressLine", text(source.line1));
  set("additionalAddressLines", lines);
  set("city", text(source.city));
  set("region", text(source.region));
  set("country", text(source.country));
  set("postalCode", text(source.postalCode));
  return out as DqcAddress;
}

export function toDqcRecord(payload: CanonicalEntityPayload): DqcEntityRecord {
  const out: Record<string, unknown> = {};
  const set = (key: string, value: unknown) => {
    if (value !== undefined) out[key] = value;
  };
  const authority = text(payload.registrationAuthorityId);
  const authorityValue = text(payload.registrationEntityId);
  const rawDate = text(payload.entityCreationDate);
  const parsed = rawDate ? parseIsoTimestamp(rawDate) : undefined;
  set("legalName", text(payload.legalName));
  set("legalNameLanguage", text(payload.legalNameLanguage));
  set("legalJurisdiction", text(payload.legalJurisdiction));
  set("legalFormCode", text(payload.entityLegalFormCode));
  set("otherLegalForm", text(payload.otherEntityLegalFormName));
  set("entityCategory", text(payload.entityCategory));
  set(
    "entityCreationDate",
    parsed && Number.isFinite(parsed.getTime()) ? toUtcCalendarDate(parsed) : rawDate,
  );
  set("legalAddress", address(payload.legalAddress));
  set("headquartersAddress", address(payload.headquartersAddress));
  if (Array.isArray(payload.otherAddress))
    out["otherAddresses"] = payload.otherAddress.map((item) => address(item) ?? {});
  set("registrationStatus", text(payload.registrationInfo?.registrationStatus));
  // The existing CDF formatter keeps the name of an "other" register in the entity ID field.
  out["registrationAuthority"] =
    authority === "RA888888"
      ? { code: authority, ...(authorityValue !== undefined ? { otherName: authorityValue } : {}) }
      : {
          ...(authority !== undefined ? { code: authority } : {}),
          ...(authorityValue !== undefined ? { entityId: authorityValue } : {}),
        };
  return out as DqcEntityRecord;
}
