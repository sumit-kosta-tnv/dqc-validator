// E-01: input masks for register numbers (RA_INPUT_MASKS list).
//
// Mask syntax: "#" stands for one ASCII letter or digit; every other character is a separator
// that is written as it is. Allowed separators: space . / - : ( ). Example for RA000681 (CNPJ):
// "##.###.###/####-##". A mask is only used to offer a suggestion; the suggestion is shown only
// when it also matches the register's RA_FORMATS pattern, and it is never applied on its own.

export const MAX_INPUT_MASK_LENGTH = 64;
const MASK_SYNTAX = /^[# ./\-:()]+$/;
const SLOT = "#";
const ALPHANUMERIC = /^[0-9A-Za-z]$/;

export type InputMaskProblem = "EMPTY" | "TOO_LONG" | "INVALID_CHARACTER" | "NO_SLOT";

export function checkInputMask(mask: unknown): InputMaskProblem | undefined {
  if (typeof mask !== "string" || mask.length === 0) return "EMPTY";
  if (mask.length > MAX_INPUT_MASK_LENGTH) return "TOO_LONG";
  if (!MASK_SYNTAX.test(mask)) return "INVALID_CHARACTER";
  if (!mask.includes(SLOT)) return "NO_SLOT";
  return undefined;
}

// True when the value has exactly the shape of the mask (used to check list examples).
export function fitsInputMask(mask: string, value: unknown): boolean {
  if (checkInputMask(mask) || typeof value !== "string" || value.length !== mask.length)
    return false;
  for (let index = 0; index < mask.length; index++) {
    const slot = mask[index];
    const char = value[index] ?? "";
    if (slot === SLOT ? !ALPHANUMERIC.test(char) : char !== slot) return false;
  }
  return true;
}

// The entered value written in the mask: spaces and punctuation are removed, letters become
// capitals, and the letters and digits are placed in the "#" slots in order. Returns undefined
// when the number of letters and digits does not equal the number of slots, or the value holds
// anything other than ASCII letters, digits, spaces and the separator characters. No character
// is ever added, removed (other than separators) or replaced.
export function applyInputMask(mask: string, value: unknown): string | undefined {
  if (checkInputMask(mask) || typeof value !== "string" || value.length > MAX_INPUT_MASK_LENGTH * 2)
    return undefined;
  if (!/^[0-9A-Za-z ./\-:()]*$/.test(value)) return undefined;
  const characters = value.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  const slots = [...mask].filter((char) => char === SLOT).length;
  if (characters.length !== slots) return undefined;
  let next = 0;
  let out = "";
  for (const char of mask) out += char === SLOT ? characters[next++] : char;
  return out;
}
