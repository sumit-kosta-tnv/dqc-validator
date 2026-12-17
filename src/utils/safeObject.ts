const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"]);

export interface InputInspectionLimits {
  readonly maxDepth: number;
  readonly maxKeys: number;
  readonly maxStringLength: number;
}

export interface InputInspectionResult {
  readonly valid: boolean;
  readonly reason?: string;
}

export const DEFAULT_INPUT_LIMITS: InputInspectionLimits = Object.freeze({
  maxDepth: 20,
  maxKeys: 10_000,
  maxStringLength: 100_000,
});

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function inspectInput(
  value: unknown,
  limits: InputInspectionLimits = DEFAULT_INPUT_LIMITS,
): InputInspectionResult {
  let keysSeen = 0;
  const seen = new WeakSet<object>();

  function visit(current: unknown, depth: number): string | undefined {
    if (typeof current === "string" && current.length > limits.maxStringLength) {
      return "Input contains a string that exceeds the configured length limit.";
    }
    if (current === null || typeof current !== "object" || current instanceof Date)
      return undefined;
    if (depth > limits.maxDepth) return "Input exceeds the configured object depth limit.";
    // Only an object that contains itself is circular; the same object used twice is allowed.
    if (seen.has(current)) return "Input contains a circular reference.";
    seen.add(current);
    try {
      return visitChildren(current, depth);
    } finally {
      seen.delete(current);
    }
  }

  function visitChildren(current: object, depth: number): string | undefined {
    if (!Array.isArray(current) && !isPlainObject(current)) {
      return "Input contains an unsupported object type.";
    }
    for (const key of Object.keys(current)) {
      keysSeen += 1;
      if (keysSeen > limits.maxKeys) return "Input exceeds the configured key limit.";
      if (FORBIDDEN_KEYS.has(key)) return `Input contains the forbidden property '${key}'.`;
      const reason = visit((current as Record<string, unknown>)[key], depth + 1);
      if (reason) return reason;
    }
    return undefined;
  }

  const reason = visit(value, 0);
  return reason ? { valid: false, reason } : { valid: true };
}

export function hasOwn(value: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}
