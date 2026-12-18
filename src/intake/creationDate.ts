// DQC v3.6 F7 (D-09): the entity creation date may be at most 30 days ahead of the current UTC
// time. A future date within the limit is allowed with a warning for VLA review.
//
// The caller supplies the trusted current time (the backend clock; the browser only for advice).
// Nothing here reads a clock, so the same input and time always give the same answer.
//
// Precision (see backend/Docs/dqc-f7-implementation.md, "Date precision"):
// - "YYYY-MM-DD" is a calendar date. It is compared with the UTC calendar date of the reference
//   time. The whole date exactly 30 calendar days ahead is allowed.
// - A full ISO timestamp ("YYYY-MM-DDTHH:MM[:SS[.mmm]]Z" or with an offset) is compared exactly
//   with the reference time and the reference time + 30 days. It is never truncated.
// - Anything else is INVALID (no JavaScript date rollover: 2027-02-30 is not 2 March).
// Only UTC methods are used, so the server or browser time zone never changes the answer.

export const MAX_CREATION_DATE_FUTURE_DAYS = 30;
const DAY_MS = 86_400_000;
const MAX_INPUT_LENGTH = 40;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIMESTAMP =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.(\d{1,3}))?)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

export type CreationDatePrecision = "DATE" | "TIMESTAMP";

export type CreationDateParse =
  | {
      readonly ok: true;
      readonly precision: CreationDatePrecision;
      readonly time: number;
      readonly day: string;
    }
  | { readonly ok: false };

// The UTC calendar date "YYYY-MM-DD" of a time in milliseconds.
export function utcCalendarDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

// Calendar arithmetic in UTC: the day `days` after `day` ("YYYY-MM-DD"). Months are not assumed
// to have 30 days.
export function addUtcDays(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  return utcCalendarDay(Date.UTC(year, month - 1, date + days));
}

function realDay(year: number, month: number, date: number): boolean {
  if (year < 1000 || month < 1 || month > 12 || date < 1) return false;
  const time = Date.UTC(year, month - 1, date);
  const check = new Date(time);
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === date
  );
}

// Strict parsing of a creation date. A year that starts with 0 is left to D-08 (INVALID here).
export function parseCreationDate(value: unknown): CreationDateParse {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_INPUT_LENGTH)
    return { ok: false };
  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) {
    const [year, month, date] = [Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3])];
    if (!realDay(year, month, date)) return { ok: false };
    return { ok: true, precision: "DATE", time: Date.UTC(year, month - 1, date), day: value };
  }
  const stamp = TIMESTAMP.exec(value);
  if (!stamp) return { ok: false };
  const [year, month, date] = [Number(stamp[1]), Number(stamp[2]), Number(stamp[3])];
  if (!realDay(year, month, date)) return { ok: false };
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return { ok: false };
  return { ok: true, precision: "TIMESTAMP", time, day: utcCalendarDay(time) };
}

// The reference time as milliseconds, or undefined when it is not a usable time.
function referenceTime(now: unknown): number | undefined {
  const time =
    now instanceof Date ? now.getTime() : typeof now === "string" ? Date.parse(now) : NaN;
  return Number.isFinite(time) ? time : undefined;
}

// The latest allowed creation date as a UTC calendar date (for a date picker "max"). Advice only:
// the server checks again with its own clock.
export function maximumCreationDate(now: Date | string): string | undefined {
  const time = referenceTime(now);
  return time === undefined
    ? undefined
    : addUtcDays(utcCalendarDay(time), MAX_CREATION_DATE_FUTURE_DAYS);
}

export type CreationDateCheck =
  | { readonly status: "MISSING" }
  | { readonly status: "INVALID" }
  | { readonly status: "NO_REFERENCE_TIME" }
  | {
      readonly status: "OK" | "FUTURE" | "TOO_FAR_AHEAD";
      readonly precision: CreationDatePrecision;
      readonly enteredDate: string;
      // UTC calendar date (DATE) or exact ISO time (TIMESTAMP) of the reference and the limit.
      readonly referenceDate: string;
      readonly maximumDate: string;
    };

// D-09 for one value: OK (past or now), FUTURE (within the limit, inclusive) or TOO_FAR_AHEAD.
export function checkCreationDate(value: unknown, now: Date | string): CreationDateCheck {
  if (value === undefined || value === null || (typeof value === "string" && value.trim() === ""))
    return { status: "MISSING" };
  const parsed = parseCreationDate(value);
  if (!parsed.ok) return { status: "INVALID" };
  const time = referenceTime(now);
  if (time === undefined) return { status: "NO_REFERENCE_TIME" };
  if (parsed.precision === "DATE") {
    const today = utcCalendarDay(time);
    const maximum = addUtcDays(today, MAX_CREATION_DATE_FUTURE_DAYS);
    // ISO calendar dates compare correctly as text.
    const status = parsed.day > maximum ? "TOO_FAR_AHEAD" : parsed.day > today ? "FUTURE" : "OK";
    return {
      status,
      precision: "DATE",
      enteredDate: parsed.day,
      referenceDate: today,
      maximumDate: maximum,
    };
  }
  const limit = time + MAX_CREATION_DATE_FUTURE_DAYS * DAY_MS;
  const status = parsed.time > limit ? "TOO_FAR_AHEAD" : parsed.time > time ? "FUTURE" : "OK";
  return {
    status,
    precision: "TIMESTAMP",
    enteredDate: String(value),
    referenceDate: new Date(time).toISOString(),
    maximumDate: new Date(limit).toISOString(),
  };
}
