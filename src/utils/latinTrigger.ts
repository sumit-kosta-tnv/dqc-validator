// DQC v3.6 T-01 rule 1 and T-04: does a text need a Latin-letter (ASCII) version?
// Depends only on the characters, never on a language tag. Pure, browser safe.
// The backend keeps a copy (backend/src/intake/rules/latinTrigger.ts) until this package
// version is packed and installed; a parity test keeps both the same.

const BASIC = /^[A-Za-z0-9./:;<=>?_!"%&'()*+,\- \t\n\r\f\v]+$/;
const ASCII_PUNCT = /[!-/:-@[-`{-~]/g;

export function needsTransliteration(text: string): boolean {
  if (typeof text !== "string" || !text || BASIC.test(text)) return false;
  return /[^A-Za-z0-9 \t\n\r\f\v]/.test(text.replace(ASCII_PUNCT, ""));
}
