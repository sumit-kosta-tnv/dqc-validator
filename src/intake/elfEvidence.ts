// L-02: evidence that the DQM asked GLEIF (elf@gleif.org) for a new legal form before ELF 8888
// is used. Pure checks only; the backend stores the evidence and supplies it as trusted input.

// The evidence the backend passes in IntakeContext.evidence.elfRequest. null means "nothing was
// recorded". The text is the legal form text the DQM confirmed.
export interface ElfRequestEvidence {
  readonly date?: string | null;
  readonly confirmedText?: string | null;
  readonly confirmedElfCode?: string | null;
}

export type ElfRequestDateCheck = "OK" | "INVALID" | "FUTURE";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const utcDay = (date: Date) =>
  `${date.getUTCFullYear().toString().padStart(4, "0")}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;

// Checks the raw request date before it is parsed: exactly YYYY-MM-DD, a real calendar day, a
// year that does not start with 0, and not later than the UTC day of `now`.
export function checkElfRequestDate(raw: unknown, now: Date): ElfRequestDateCheck {
  if (typeof raw !== "string") return "INVALID";
  const match = ISO_DATE.exec(raw);
  if (!match || raw.startsWith("0")) return "INVALID";
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  )
    return "INVALID";
  if (!Number.isFinite(now.getTime())) return "INVALID";
  return raw > utcDay(now) ? "FUTURE" : "OK";
}

// The confirmation applies only to the exact text and code it was given for.
export function elfConfirmationMatches(
  evidence: ElfRequestEvidence | null | undefined,
  elfCode: string,
  legalFormText: string,
): boolean {
  if (!evidence) return false;
  return (
    typeof evidence.confirmedText === "string" &&
    evidence.confirmedText === legalFormText &&
    evidence.confirmedElfCode === elfCode
  );
}
