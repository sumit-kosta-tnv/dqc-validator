import { describe, expect, it } from "vitest";
import { getPackageVersion, validate } from "../../src/index";
import { context } from "../fixtures/rules";

describe("public API", () => {
  it("exports version and fail-closed validation", () => {
    expect(getPackageVersion()).toBe("0.1.0");
    expect(validate({}, context).complete).toBe(false);
  });
});
