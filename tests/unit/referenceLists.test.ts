import { describe, expect, it } from "vitest";
import { createReferenceListSnapshot } from "../../src/referenceLists/validation";

describe("reference-list snapshots", () => {
  it("copies data and records the version", () => {
    const data = [{ code: "X" }];
    const snapshot = createReferenceListSnapshot({ example: { version: "1", data } });
    data.push({ code: "Y" });
    expect(snapshot.versions).toEqual({ example: "1" });
    expect(snapshot.lists["example"]?.data).toHaveLength(1);
  });

  it("reports invalid list structure", () => {
    const snapshot = createReferenceListSnapshot({ example: { version: "", data: [] } });
    expect(snapshot.issues[0]?.code).toBe("INVALID_DATA");
  });
});
