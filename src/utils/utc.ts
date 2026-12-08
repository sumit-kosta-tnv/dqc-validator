export function parseIsoTimestamp(value: string): Date | undefined {
  if (typeof value !== "string" || value.trim() !== value || value.length === 0) return undefined;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return undefined;
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function toUtcCalendarDate(date: Date): string {
  if (Number.isNaN(date.getTime())) throw new TypeError("A valid Date is required.");
  return date.toISOString().slice(0, 10);
}

export function compareTimestamps(left: Date, right: Date): -1 | 0 | 1 {
  const leftTime = left.getTime();
  const rightTime = right.getTime();
  if (!Number.isFinite(leftTime) || !Number.isFinite(rightTime)) {
    throw new TypeError("Valid dates are required.");
  }
  return leftTime === rightTime ? 0 : leftTime < rightTime ? -1 : 1;
}
