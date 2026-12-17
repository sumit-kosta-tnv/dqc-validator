// DQC D-08 (GLEIF check C000394): a date must have a four-digit year that does not start with 0.
// A value such as "0201-05-01" usually comes from a typing slip or a spreadsheet that dropped a digit.
//
// The check looks at the ORIGINAL value, before any normalisation:
// - a string is checked as it was received (no trimming, no parsing first);
// - a Date is checked through its ISO string (always UTC).
// Anything else (number, object, null, empty string) does not pass.
// Callers decide whether a missing optional date is allowed; this function only says
// whether a value that is present has a plausible year.
//
// Passing this check does not mean the date passes other rules (real calendar day, range, and so on).
//
// The backend (src/validations/fourDigitYear.ts) and the frontend (src/utils/dqc/fourDigitYear.js)
// hold a copy of this rule because they install a packed version of this package.
// Keep all three copies the same. Each repository has a parity test with the same test vectors.

export const FOUR_DIGIT_YEAR_MESSAGE_KEY = "validation.date.fourDigitYear";
export const FOUR_DIGIT_YEAR_MESSAGE = "Enter a four-digit year, for example 2001.";
export const FOUR_DIGIT_YEAR_PATTERN = /^[1-9]\d{3}-/;

export function hasFourDigitYear(value: unknown): boolean {
  if (typeof value === "string") return FOUR_DIGIT_YEAR_PATTERN.test(value);
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return false;
    return FOUR_DIGIT_YEAR_PATTERN.test(value.toISOString());
  }
  return false;
}
