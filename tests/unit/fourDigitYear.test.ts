import { describe, expect, it } from "vitest";
import {
  FOUR_DIGIT_YEAR_MESSAGE,
  FOUR_DIGIT_YEAR_MESSAGE_KEY,
  FOUR_DIGIT_YEAR_PATTERN,
  hasFourDigitYear,
} from "../../src/index";

// These vectors are repeated in the backend and frontend parity tests. Keep them the same.
const valid = ["2001-05-01", "1000-01-01", "2024-02-29", "9999-12-31", "2001-05-01T10:20:30.000Z"];
const invalid = [
  "0201-05-01",
  "0024-01-01",
  "0999-12-31",
  "0000-01-01",
  "201-05-01",
  "20010-05-01",
  "+002001-05-01",
  "-002001-05-01",
  " 2001-05-01",
  "01/05/2001",
  "2001/05/01",
  "20010501",
  "abcd-05-01",
  "",
];

describe("D-08 hasFourDigitYear", () => {
  it("keeps the approved message key, message and pattern", () => {
    expect(FOUR_DIGIT_YEAR_MESSAGE_KEY).toBe("validation.date.fourDigitYear");
    expect(FOUR_DIGIT_YEAR_MESSAGE).toBe("Enter a four-digit year, for example 2001.");
    expect(FOUR_DIGIT_YEAR_PATTERN.source).toBe("^[1-9]\\d{3}-");
  });

  it.each(valid)("accepts %s", (value) => {
    expect(hasFourDigitYear(value)).toBe(true);
  });

  it.each(invalid)("refuses %j", (value) => {
    expect(hasFourDigitYear(value)).toBe(false);
  });

  it("checks a Date through its ISO string", () => {
    expect(hasFourDigitYear(new Date("2001-05-01T00:00:00.000Z"))).toBe(true);
    expect(hasFourDigitYear(new Date("1000-01-01T00:00:00.000Z"))).toBe(true);
    expect(hasFourDigitYear(new Date("2024-02-29T00:00:00.000Z"))).toBe(true);
    expect(hasFourDigitYear(new Date("0201-05-01T00:00:00.000Z"))).toBe(false);
    expect(hasFourDigitYear(new Date("0999-12-31T00:00:00.000Z"))).toBe(false);
    expect(hasFourDigitYear(new Date(Date.UTC(10000, 0, 1)))).toBe(false);
    expect(hasFourDigitYear(new Date(Number.NaN))).toBe(false);
  });

  it("refuses values that are not a string or a Date", () => {
    for (const value of [null, undefined, 20010501, {}, [], ["2001-05-01"], true]) {
      expect(hasFourDigitYear(value)).toBe(false);
    }
  });

  it("checks the original string, not a parsed copy", () => {
    // JavaScript would read "0201-05-01" as the year 201; the rule must still refuse it.
    expect(new Date("0201-05-01").getUTCFullYear()).toBe(201);
    expect(hasFourDigitYear("0201-05-01")).toBe(false);
  });
});
