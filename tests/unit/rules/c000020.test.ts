import { describe, expect, it } from "vitest";
import { describeCheck, run } from "./helpers";

// Workbook row 7: C000020 3.0.0 (Report). Precondition: RegistrationStatus NOT IN ['ANNULLED'].
describe("C000020@3.0.0 legal name is plausible", () => {
  describeCheck("C000020", "3.0.0", {
    pass: {
      "ordinary name": { registrationStatus: "ISSUED", legalName: "Acme Ltd" },
      "non-Latin name": { registrationStatus: "ISSUED", legalName: "東京株式会社" },
      "placeholder text inside a longer name": {
        registrationStatus: "ISSUED",
        legalName: "N/A Holdings",
      },
      "one letter with punctuation": { registrationStatus: "LAPSED", legalName: "A." },
      "no registration status yet (new registration)": { legalName: "Acme Ltd" },
    },
    fail: {
      "N/A placeholder": { registrationStatus: "ISSUED", legalName: "N/A" },
      "lower-case n.a. placeholder": { registrationStatus: "ISSUED", legalName: "n.a." },
      "mixed-case Not Available placeholder": {
        registrationStatus: "RETIRED",
        legalName: "Not Available",
      },
      "placeholder with outer spaces": { registrationStatus: "ISSUED", legalName: " n/a " },
      "punctuation only": { registrationStatus: "DUPLICATE", legalName: "..." },
      "punctuation and symbols only": { registrationStatus: "ISSUED", legalName: "$+-/" },
      "missing legal name": { registrationStatus: "ISSUED" },
      "empty legal name": { registrationStatus: "ISSUED", legalName: "" },
      "whitespace-only legal name": { registrationStatus: "ISSUED", legalName: " \t\n" },
      "legal name that is not a string": { registrationStatus: "ISSUED", legalName: 42 },
    },
    notApplicable: {
      "annulled record with a placeholder": { registrationStatus: "ANNULLED", legalName: "N/A" },
    },
  });

  it("C000020@3.0.0 gives a clear message for a missing name and for a placeholder", () => {
    expect(run("C000020", "3.0.0", { legalName: "" }).result.errors[0]?.message).toBe(
      "Enter the legal name of the entity.",
    );
    expect(run("C000020", "3.0.0", { legalName: "N/A" }).result.errors[0]?.message).toBe(
      "Enter the actual legal name instead of a placeholder or punctuation.",
    );
  });
});
