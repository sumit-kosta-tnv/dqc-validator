import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  TRANSLITERATION_RULE_MESSAGES,
  validateTransliteration,
  type TransliterationKind,
  type TransliterationValue,
} from "../../src/index";

// The same vectors are run against the backend copy by backend/tests/c3TransliterationRulesParity.test.js.
interface Vector {
  name: string;
  kind: TransliterationKind;
  original: TransliterationValue | null;
  candidate: TransliterationValue | null;
  evidencePresent?: boolean;
  expected: [string, string][];
}
const vectors = JSON.parse(
  readFileSync(new URL("../fixtures/transliterationRuleVectors.json", import.meta.url), "utf8"),
) as Vector[];

describe("validateTransliteration (T-02 hard rules)", () => {
  it.each(vectors.map((vector) => [vector.name, vector] as const))("%s", (_name, vector) => {
    const findings = validateTransliteration(vector.original, vector.candidate, {
      kind: vector.kind,
      ...(vector.evidencePresent !== undefined && { evidencePresent: vector.evidencePresent }),
    });
    expect(findings.map((finding) => [finding.rule, finding.field])).toEqual(vector.expected);
    for (const finding of findings) expect(finding.message).toBeTruthy();
  });

  it("uses the shared message for each rule unless the context is missing", () => {
    const [finding] = validateTransliteration(
      { name: "Ação Ltda", lang: "pt" },
      { type: "AUTO_ASCII_TRANSLITERATED_LEGAL_NAME", name: "Ação Ltda!", lang: "pt" },
      { kind: "LEGAL_NAME" },
    );
    expect(finding).toEqual({
      rule: "TRANSLIT_ASCII_ONLY",
      field: "name",
      message: TRANSLITERATION_RULE_MESSAGES.TRANSLIT_ASCII_ONLY,
    });
  });

  it("never reads inherited or __proto__ keys", () => {
    const candidate = JSON.parse(
      '{"type":"AUTO_ASCII_TRANSLITERATED_LEGAL_NAME","lang":"pt","__proto__":{"name":"Silva"}}',
    ) as TransliterationValue;
    const findings = validateTransliteration({ name: "Ação", lang: "pt" }, candidate, {
      kind: "LEGAL_NAME",
    });
    expect(findings.map((finding) => finding.rule)).toEqual(["TRANSLIT_REQUIRED_ELEMENTS"]);
    expect(({} as Record<string, unknown>)["name"]).toBeUndefined();
  });

  it("does not change its input", () => {
    const original = Object.freeze({ name: " Ação ", lang: "pt" });
    const candidate = Object.freeze({
      type: "AUTO_ASCII_TRANSLITERATED_LEGAL_NAME",
      name: "Acao",
      lang: "pt",
    });
    expect(validateTransliteration(original, candidate, { kind: "LEGAL_NAME" })).toEqual([]);
  });
});
