import { describe } from "vitest";
import { describeCheck } from "./helpers";

const ra = (code?: string, extra: object = {}) => ({ ...(code && { code }), ...extra });
const issued = { registrationStatus: "ISSUED" };

// Row 51. Listed RA (not RA888888/RA999999/RA000413/RA001124) needs corroboration.
describe("C000280@3.3.1 corroboration for registration authority", () => {
  const listed = { registrationAuthority: ra("RA000585") };
  describeCheck("C000280", "3.3.1", {
    pass: {
      "fully corroborated": { ...listed, validationSources: "FULLY_CORROBORATED" },
      "partially corroborated": { ...listed, validationSources: "PARTIALLY_CORROBORATED" },
    },
    fail: {
      "entity supplied only": { ...listed, validationSources: "ENTITY_SUPPLIED_ONLY" },
      "validation sources missing": listed,
    },
    notApplicable: {
      RA888888: {
        registrationAuthority: ra("RA888888"),
        validationSources: "ENTITY_SUPPLIED_ONLY",
      },
      RA999999: {
        registrationAuthority: ra("RA999999"),
        validationSources: "ENTITY_SUPPLIED_ONLY",
      },
      RA000413: {
        registrationAuthority: ra("RA000413"),
        validationSources: "ENTITY_SUPPLIED_ONLY",
      },
      RA001124: {
        registrationAuthority: ra("RA001124"),
        validationSources: "ENTITY_SUPPLIED_ONLY",
      },
    },
  });
});

// Row 68. Corroborated records need a validation authority other than RA999999/RA888888.
describe("C000302@3.2.0 corroborated record has a real validation authority", () => {
  const corroborated = { ...issued, validationSources: "FULLY_CORROBORATED" };
  describeCheck("C000302", "3.2.0", {
    pass: {
      "listed authority": { ...corroborated, validationAuthority: ra("RA000754") },
      "RA777777 is allowed by this check": {
        ...corroborated,
        validationAuthority: ra("RA777777"),
      },
    },
    fail: {
      "authority missing": corroborated,
      RA999999: { ...corroborated, validationAuthority: ra("RA999999") },
      RA888888: { ...corroborated, validationAuthority: ra("RA888888") },
      "container without an authority code": { ...corroborated, validationAuthority: {} },
    },
    notApplicable: {
      "entity supplied only": { ...issued, validationSources: "ENTITY_SUPPLIED_ONLY" },
      "validation sources missing": issued,
      "annulled record": { ...corroborated, registrationStatus: "ANNULLED" },
    },
  });
});

// Rows 70 and 71. Listed RA and listed VA must be used together.
describe("C000304@3.1.0 listed registration authority needs listed validation authority", () => {
  const registered = { registrationAuthority: ra("RA000585") };
  describeCheck("C000304", "3.1.0", {
    pass: { "both listed": { ...registered, validationAuthority: ra("RA000754") } },
    fail: {
      RA777777: { ...registered, validationAuthority: ra("RA777777") },
      RA888888: { ...registered, validationAuthority: ra("RA888888") },
      RA999999: { ...registered, validationAuthority: ra("RA999999") },
      "validation authority without a code": { ...registered, validationAuthority: {} },
    },
    notApplicable: {
      "reserved registration authority": {
        registrationAuthority: ra("RA999999"),
        validationAuthority: ra("RA777777"),
      },
      "no validation authority": registered,
      "validation authority is JSON null": { ...registered, validationAuthority: null },
      "no registration authority": { validationAuthority: ra("RA777777") },
    },
  });
});
describe("C000305@3.1.0 listed validation authority needs listed registration authority", () => {
  const validated = { validationAuthority: ra("RA000754") };
  describeCheck("C000305", "3.1.0", {
    pass: { "both listed": { ...validated, registrationAuthority: ra("RA000585") } },
    fail: {
      RA777777: { ...validated, registrationAuthority: ra("RA777777") },
      RA888888: { ...validated, registrationAuthority: ra("RA888888") },
      RA999999: { ...validated, registrationAuthority: ra("RA999999") },
      "registration authority without a code": { ...validated, registrationAuthority: {} },
    },
    notApplicable: {
      "reserved validation authority": {
        validationAuthority: ra("RA888888"),
        registrationAuthority: ra("RA999999"),
      },
      "no registration authority": validated,
      "registration authority is JSON null": { ...validated, registrationAuthority: null },
    },
  });
});

// Row 102. OtherValidationAuthorityID only with RA777777 or RA888888 (mutable records).
describe("C000341@3.1.0 other validation authority name", () => {
  describeCheck("C000341", "3.1.0", {
    pass: {
      RA888888: { ...issued, validationAuthority: ra("RA888888", { otherName: "Registry" }) },
      RA777777: { ...issued, validationAuthority: ra("RA777777", { otherName: "Registry" }) },
    },
    fail: {
      "listed authority": { ...issued, validationAuthority: ra("RA000754", { otherName: "X" }) },
      RA999999: { ...issued, validationAuthority: ra("RA999999", { otherName: "X" }) },
    },
    notApplicable: {
      "retired record": {
        registrationStatus: "RETIRED",
        validationAuthority: ra("RA000754", { otherName: "X" }),
      },
      "no other name": { ...issued, validationAuthority: ra("RA000754") },
      "authority code missing": {
        ...issued,
        validationAuthority: ra(undefined, { otherName: "X" }),
      },
      "registration status missing": { validationAuthority: ra("RA000754", { otherName: "X" }) },
    },
  });
});

// Row 181. ISSUED: no OtherValidationAuthority may be RA999999.
describe("C000441@3.0.0 RA999999 is not an other validation authority", () => {
  describeCheck("C000441", "3.0.0", {
    pass: { listed: { ...issued, validationAuthorities: [ra("RA000585"), ra("RA000754")] } },
    fail: {
      "RA999999 among others": {
        ...issued,
        validationAuthorities: [ra("RA000585"), ra("RA999999")],
      },
      "RA999999 next to an entry without a code": {
        ...issued,
        validationAuthorities: [{}, ra("RA999999")],
      },
    },
    notApplicable: {
      "lapsed record": { registrationStatus: "LAPSED", validationAuthorities: [ra("RA999999")] },
      "no other validation authorities": issued,
      "empty list": { ...issued, validationAuthorities: [] },
    },
    notEvaluated: {
      "entry without an authority code": { ...issued, validationAuthorities: [ra("RA000585"), {}] },
    },
  });
});

// Row 185. ISSUED with VA RA000091/RA000412/RA000533/RA000754 needs OtherValidationAuthorities.
describe("C000448@3.2.0 other validation authorities are provided", () => {
  const base = { ...issued, validationAuthority: ra("RA000754") };
  describeCheck("C000448", "3.2.0", {
    pass: {
      provided: { ...base, validationAuthorities: [ra("RA000585")] },
      "RA000091 with provided list": {
        ...issued,
        validationAuthority: ra("RA000091"),
        validationAuthorities: [ra("RA000585")],
      },
    },
    fail: { missing: base, "empty list": { ...base, validationAuthorities: [] } },
    notApplicable: {
      "lapsed record": { ...base, registrationStatus: "LAPSED" },
      "other validation authority": { ...issued, validationAuthority: ra("RA000585") },
      "no validation authority": issued,
    },
    notEvaluated: {
      "entries without authority codes": { ...base, validationAuthorities: [{}] },
    },
  });
});
