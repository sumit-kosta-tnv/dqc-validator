import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPackageVersion, validate } from "../../src/index";
import { context } from "../fixtures/rules";

describe("public API", () => {
  it("exports version and fail-closed validation", () => {
    expect(getPackageVersion()).toBe("0.9.1");
    // 0.5.0 was published with a stale version constant; the constant must follow package.json.
    const manifest = JSON.parse(readFileSync(resolve(__dirname, "../../package.json"), "utf8")) as {
      version: string;
    };
    expect(getPackageVersion()).toBe(manifest.version);
    expect(validate({}, context).complete).toBe(false);
  });
});
