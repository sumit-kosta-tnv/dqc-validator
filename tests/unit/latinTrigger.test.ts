import { describe, expect, it } from "vitest";
import { needsTransliteration, normalizeText } from "../../src/index";

// These vectors are repeated in the backend parity test (backend/tests/c2LatinTriggerParity.test.js).
export const TRIGGER_VECTORS: [string, boolean][] = [
  ["London", false],
  ["ACME (UK) Ltd.", false],
  ["São Paulo", true],
  ["Müllerstraße", true],
  ["1º andar", true],
  ["Calle Mayor n° 5", true],
  ["#5 @ London", false],
  ["[B] {x} ~", false],
  ["\u201CQuoted\u201D", true],
  ["Long \u2014 dash", true],
  ["", false],
  ["Łódź", true],
  ["Main\u00A0Street", true],
  ["กรุงเทพ", true],
  ["Москва", true],
  ["北京", true],
  ["القاهرة", true],
  ["Αθήνα", true],
  ["תל אביב", true],
  ["a\u0001b", true],
];

describe("needsTransliteration (T-01 rule 1, T-04)", () => {
  it.each(TRIGGER_VECTORS)("%j -> %s", (input, expected) => {
    expect(needsTransliteration(input)).toBe(expected);
  });
  it("a saved value with a no-break space no longer triggers after normalisation", () => {
    expect(needsTransliteration(normalizeText("Main\u00A0Street"))).toBe(false);
  });
  it("ignores non-text input", () => {
    expect(needsTransliteration(undefined as unknown as string)).toBe(false);
  });
});
