// E-02 (C000501): check-digit algorithms for register numbers.
//
// The CHECK_DIGIT_REGISTERS reference list names an algorithm for a register by its id. The list
// only selects one of the functions below; it never contains code. An id that is not in this
// registry is a configuration error, never a pass.
//
// A valid check digit only shows that the number is well formed. It does not show that the
// number exists or that it belongs to the entity.

export type CheckDigitResult = "VALID" | "INVALID" | "MALFORMED" | "UNKNOWN_ALGORITHM";

// Inputs longer than this are never processed.
const MAX_CHECK_DIGIT_INPUT = 64;

// CNPJ (Brazil, RA000681), numeric and the letters-and-digits form issued from July 2026.
// Each character counts as its character code minus 48 ("0" = 0, "9" = 9, "A" = 17, "Z" = 42).
// Weights run from 2 to 9 from the right; the digit is 0 when the remainder is below 2, else
// 11 minus the remainder. The two check digits are always digits.
const CNPJ_FIRST_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] as const;
const CNPJ_SECOND_WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] as const;
// Only the CNPJ separators may be removed, and only ASCII letters and digits may remain.
const CNPJ_ALLOWED = /^[0-9A-Za-z./-]+$/;
const CNPJ_COMPACT = /^[A-Z0-9]{12}[0-9]{2}$/;

function cnpjDigit(value: string, weights: readonly number[]): number {
  let sum = 0;
  for (let index = 0; index < weights.length; index++) {
    sum += (value.charCodeAt(index) - 48) * (weights[index] ?? 0);
  }
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

// The CNPJ as the algorithm reads it (separators removed, letters in capitals), or undefined
// when it is not a CNPJ shape. The stored value is never changed.
export function compactCnpj(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > MAX_CHECK_DIGIT_INPUT) return undefined;
  if (!CNPJ_ALLOWED.test(value)) return undefined;
  const compact = value.replace(/[./-]/g, "").toUpperCase();
  return CNPJ_COMPACT.test(compact) ? compact : undefined;
}

export function checkCnpj(value: unknown): Exclude<CheckDigitResult, "UNKNOWN_ALGORITHM"> {
  const compact = compactCnpj(value);
  if (!compact) return "MALFORMED";
  const base = compact.slice(0, 12);
  const first = cnpjDigit(base, CNPJ_FIRST_WEIGHTS);
  const second = cnpjDigit(`${base}${first}`, CNPJ_SECOND_WEIGHTS);
  return compact.slice(12) === `${first}${second}` ? "VALID" : "INVALID";
}

export function validateCnpjCheckDigits(value: unknown): boolean {
  return checkCnpj(value) === "VALID";
}

// The registry. Add an algorithm only with the register's official documentation, real test
// numbers and a GLEIF Pre-Check result (see docs/dqc-check-digit-algorithms.md).
const ALGORITHMS: Readonly<Record<string, (value: string) => CheckDigitResult>> = Object.freeze({
  CNPJ_MOD11: checkCnpj,
});

export const CHECK_DIGIT_ALGORITHM_IDS: readonly string[] = Object.freeze(Object.keys(ALGORITHMS));

export function isKnownCheckDigitAlgorithm(id: unknown): boolean {
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(ALGORITHMS, id);
}

export function runCheckDigitAlgorithm(id: unknown, value: unknown): CheckDigitResult {
  if (!isKnownCheckDigitAlgorithm(id)) return "UNKNOWN_ALGORITHM";
  if (typeof value !== "string" || value.length > MAX_CHECK_DIGIT_INPUT) return "MALFORMED";
  const run = ALGORITHMS[id as string];
  return run ? run(value) : "UNKNOWN_ALGORITHM";
}
