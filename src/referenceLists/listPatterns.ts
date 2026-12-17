// Patterns that come from reference lists (Postal Codes, RA Formats, ELF Entity ID Regex, ...).
//
// GLEIF applies every list pattern as a full match, also when the pattern has no anchors, so a
// pattern p is compiled as /^(?:p)$/. The patterns are written for the normal (non-unicode)
// JavaScript mode: several of them escape "-" outside a character class (for example
// "^(LT\-)?(\d{5})$"), which the unicode mode ("u" flag) refuses. They are therefore compiled
// without the "u" flag. Patterns are never changed to make them pass.
//
// A pattern that compiles can still be slow (ReDoS). The checks below refuse:
// - patterns longer than MAX_LIST_PATTERN_LENGTH,
// - back-references, look-arounds and named groups (the GLEIF lists do not use them),
// - a group that contains an unbounded quantifier (*, + or {n,}) and is itself repeated
//   (for example "(a+)+" or "([A-Z]*\s?)*"), the classic catastrophic backtracking shape.
// Values longer than MAX_LIST_VALUE_LENGTH are never tested against a list pattern.
// The backend also runs each new pattern against hostile input in a worker with a time limit
// before a list version can be staged.

export const MAX_LIST_PATTERN_LENGTH = 1024;
export const MAX_LIST_VALUE_LENGTH = 256;

export type PatternCheck =
  | { readonly ok: true; readonly regex: RegExp }
  | {
      readonly ok: false;
      readonly code:
        | "PATTERN_TOO_LONG"
        | "PATTERN_UNSUPPORTED"
        | "PATTERN_INVALID"
        | "PATTERN_UNSAFE";
      readonly message: string;
    };

const unsupported = /\\[1-9]|\\k<|\(\?[=!<]|\(\?>/;

// Returns true when a repeated group contains an unbounded quantifier.
export function hasNestedUnboundedQuantifier(pattern: string): boolean {
  // One entry per open group: does the group contain an unbounded quantifier?
  const stack: boolean[] = [];
  let inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === "\\") {
      i++;
      continue;
    }
    if (inClass) {
      if (char === "]") inClass = false;
      continue;
    }
    if (char === "[") {
      inClass = true;
      continue;
    }
    if (char === "(") {
      stack.push(false);
      continue;
    }
    if (char === ")") {
      const innerUnbounded = stack.pop() ?? false;
      const next = pattern[i + 1];
      const repeated =
        next === "*" ||
        next === "+" ||
        (next === "{" &&
          /^\{\d*,\d*\}/.test(pattern.slice(i + 1)) &&
          isLargeRepeat(pattern.slice(i + 1)));
      if (innerUnbounded && repeated) return true;
      // A group that holds an unbounded quantifier makes its parent unbounded too.
      if (stack.length && (innerUnbounded || unboundedAt(pattern, i + 1)))
        stack[stack.length - 1] = true;
      continue;
    }
    if (stack.length && unboundedAt(pattern, i)) stack[stack.length - 1] = true;
  }
  return false;
}

function isLargeRepeat(rest: string): boolean {
  const match = /^\{(\d*),(\d*)\}/.exec(rest);
  if (!match) return false;
  return match[2] === "" || Number(match[2]) > 1;
}

function unboundedAt(pattern: string, index: number): boolean {
  const char = pattern[index];
  if (char === "*" || char === "+") return true;
  if (char === "{") return /^\{\d+,\}/.test(pattern.slice(index));
  return false;
}

export function checkListPattern(pattern: unknown): PatternCheck {
  if (typeof pattern !== "string" || pattern.length === 0) {
    return { ok: false, code: "PATTERN_INVALID", message: "The pattern is empty." };
  }
  if (pattern.length > MAX_LIST_PATTERN_LENGTH) {
    return {
      ok: false,
      code: "PATTERN_TOO_LONG",
      message: `The pattern is longer than ${MAX_LIST_PATTERN_LENGTH} characters.`,
    };
  }
  if (unsupported.test(pattern)) {
    return {
      ok: false,
      code: "PATTERN_UNSUPPORTED",
      message:
        "The pattern uses back-references, look-arounds or named groups, which are not supported.",
    };
  }
  let regex: RegExp;
  try {
    regex = new RegExp(`^(?:${pattern})$`);
  } catch {
    return {
      ok: false,
      code: "PATTERN_INVALID",
      message: "The pattern is not a valid regular expression.",
    };
  }
  if (hasNestedUnboundedQuantifier(pattern)) {
    return {
      ok: false,
      code: "PATTERN_UNSAFE",
      message:
        "The pattern repeats a group that itself repeats without a limit, which can be very slow.",
    };
  }
  return { ok: true, regex };
}

// Compiles a list pattern. Throws when the pattern is refused.
export function compileListPattern(pattern: string): RegExp {
  const result = checkListPattern(pattern);
  if (!result.ok) throw new Error(result.message);
  return result.regex;
}

// Tests a value against a compiled list pattern with the value length limit.
// Returns undefined when the value is too long to be tested.
export function testListPattern(regex: RegExp, value: string): boolean | undefined {
  if (value.length > MAX_LIST_VALUE_LENGTH) return undefined;
  return regex.test(value);
}
