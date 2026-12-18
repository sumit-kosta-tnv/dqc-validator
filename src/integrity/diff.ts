// D-11: which fields differ between two canonical record sets, with readable labels.
// diffRecords and labelFor are the same functions the backend used before; their output for
// the same input is unchanged.

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function diffRecords(first: unknown, second: unknown, path = ""): string[] {
  if (Array.isArray(first) && Array.isArray(second)) {
    const changes: string[] = [];
    for (let index = 0; index < Math.max(first.length, second.length); index += 1) {
      changes.push(...diffRecords(first[index], second[index], `${path}[${index}]`));
    }
    return changes;
  }
  if (isObject(first) && isObject(second)) {
    const keys = [...new Set([...Object.keys(first), ...Object.keys(second)])].sort();
    return keys.flatMap((key) =>
      diffRecords(first[key], second[key], path ? `${path}.${key}` : key),
    );
  }
  return JSON.stringify(first) === JSON.stringify(second) ? [] : [path];
}

const LABELS: [RegExp, string][] = [
  [/^lei\.legalName$/, "Legal name"],
  [/^lei\.OtherEntityNames/, "Other entity names"],
  [/^lei\.TransliteratedOtherEntityNames/, "Transliterated entity names"],
  [/^lei\.localAddress\.(\w+)/, "Legal address, $1"],
  [/^lei\.headquarterAddress\.(\w+)/, "Headquarters address, $1"],
  [/^lei\.OtherAddresses/, "Other addresses"],
  [/^lei\.TransliteratedOtherAddresses/, "Latin-letter (transliterated) addresses"],
  [/^lei\.RegistrationAuthority/, "Registration authority"],
  [/^lei\.entityJurisdictionCode$/, "Legal jurisdiction"],
  [/^lei\.category$/, "Entity category"],
  [/^lei\.subcategory$/, "Entity sub-category"],
  [/^lei\.entityLegalFormCode$/, "Legal form"],
  [/^lei\.otherLegalForm$/, "Legal form (other)"],
  [/^lei\.companyStatus$/, "Entity status"],
  [/^lei\.entityCreationDate$/, "Entity creation date"],
  [/^lei\.SuccessorEntity/, "Successor entity"],
  [/^lei\.entityEvents/, "Legal entity events"],
  [/^lei\.registration\.InitialRegistrationDate$/, "Initial registration date"],
  [/^lei\.registration\.LastUpdateDate$/, "Last update date"],
  [/^lei\.registration\.NextRenewalDate$/, "Next renewal date"],
  [/^lei\.registration\./, "Registration"],
  [/^lei\.(ValidationAuthority|OtherValidationAuthorities)/, "Validation authority"],
  [
    /^rr\[(\d+)\]\.Registration\.InitialRegistrationDate$/,
    "Relationship record $1, initial registration date",
  ],
  [/^rr\[(\d+)\]\.Registration\.LastUpdateDate$/, "Relationship record $1, last update date"],
  [/^rr\[(\d+)\]\.Registration\.NextRenewalDate$/, "Relationship record $1, next renewal date"],
  [/^rr\[(\d+)\]/, "Relationship record $1"],
  [/^re\[(\d+)\]/, "Reporting exception $1"],
];

export function labelFor(path: string): string {
  for (const [pattern, label] of LABELS) {
    const match = path.match(pattern);
    if (!match) continue;
    // Record numbers are shown from 1, not from 0.
    return label.replace(/\$1/g, () => {
      const value = match[1] ?? "";
      return /^\d+$/.test(value) ? String(Number(value) + 1) : value;
    });
  }
  return path;
}

// A label that never echoes an unknown path back: unknown paths get a fixed text. Used for
// messages to staff, where an unexpected path should not show raw record structure.
export function safeLabelFor(path: string): string {
  const label = labelFor(path);
  return label === path ? "Other record field" : label;
}

export const MAX_REPORTED_PATHS = 200;

export interface RecordComparison {
  match: boolean;
  rule: "D11_CANONICAL_COMPARE";
  messageKey: "integrity.records.match" | "integrity.records.changed";
  changedPaths: string[];
  changedFields: string[];
  truncated: boolean;
}

// Compares two canonical record sets. At most maxPaths paths are returned (truncated tells
// when there were more), so a very different record cannot produce an unbounded result.
export function compareCanonicalRecords(
  expected: unknown,
  actual: unknown,
  { maxPaths = MAX_REPORTED_PATHS }: { maxPaths?: number } = {},
): RecordComparison {
  const all = diffRecords(expected, actual);
  const limit = Math.max(1, Math.min(Math.floor(maxPaths), 10_000));
  const changedPaths = all.slice(0, limit);
  return {
    match: all.length === 0,
    rule: "D11_CANONICAL_COMPARE",
    messageKey: all.length === 0 ? "integrity.records.match" : "integrity.records.changed",
    changedPaths,
    changedFields: [...new Set(changedPaths.map(safeLabelFor))],
    truncated: all.length > changedPaths.length,
  };
}
