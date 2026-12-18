# Changelog

## 0.6.0 - Ready to publish (not yet on npm)

- DQC v3.6 F1 (A-01, A-02, E-01, E-02).
  - `POSTAL_FORMAT` 1.1.0 (A-01): now also checks transliterated addresses. Each finding names its
    own check: C000402 (legal, headquarters) or C000539 (other, transliterated). The suggestion
    follows the guidance order (tidy, remove spaces, remove hyphens, insert one space, insert one
    hyphen). Behaviour change: FR "75 008" now gets the suggestion "75008".
  - New `POSTAL_REQUIRED` (A-02, C000433, HARD): legal, headquarters and other addresses whose
    country is on POSTAL_CODES, unless POSTAL_CODE_EXAMPLES says `required = false` (HK, JM, LB).
    Without POSTAL_CODE_EXAMPLES the rule is not evaluated.
  - `ENTITY_ID_FORMAT` (E-01): adds C000347; each finding names C000276, C000346 or C000347.
    Suggestions: remove spaces, capitals, remove punctuation, then the RA_INPUT_MASKS mask. Only a
    value that matches the active pattern is offered. Optional `intake.entityId.formatExample`.
  - New `ENTITY_ID_CHECK_DIGIT` (E-02, C000501): CHECK_DIGIT_REGISTERS rows
    `{ ra, algorithm, proven, fromCreationDate }`. Proven: HARD. Not proven: WARN without staff
    acknowledgement. Empty algorithm: not checked locally (status NOT_APPLICABLE with a reason).
    Unknown algorithm: not evaluated. Runs only after E-01 passes. One algorithm: `CNPJ_MOD11`
    (numeric and letters-and-digits CNPJ).
  - Engine: a rule may lower one finding to WARN and set `needsStaffAck: false`. It can never raise
    a finding. Golden expectations may check `needsStaffAck`.
  - `getIntakeFieldRequirement`: postal code paths (required mark from A-02) and an optional
    `hint` (`intake.common.formatHint` with an example) for postal codes and register numbers.
    Never a pattern.
  - Lists: CHECK_DIGIT_REGISTERS `algorithm` is now optional. Staging refuses an unknown
    algorithm, `proven = true` without an algorithm, an invalid RA_INPUT_MASKS mask, and an example
    that does not fit its mask.
  - New exports: `checkCnpj`, `validateCnpjCheckDigits`, `compactCnpj`, `runCheckDigitAlgorithm`,
    `isKnownCheckDigitAlgorithm`, `CHECK_DIGIT_ALGORITHM_IDS`, `applyInputMask`, `checkInputMask`,
    `fitsInputMask`, `postalSuggestion`, `postalCodeRequired`, `postalExampleFor`,
    `entityIdSuggestion`, `entityIdExampleFor`, `entityIdFormatPattern`.
  - New message keys: `intake.common.formatHint`, `intake.postal.required`,
    `intake.entityId.formatExample`, `intake.entityId.checkDigit`, `intake.entityId.cnpjCheckDigit`.
  - Fix: `getPackageVersion()` returned "0.4.0" in the published 0.5.0.

## 0.5.0 - Published on npm

- Upload Guard and final publication integrity (integrity module). Its `getPackageVersion()` wrongly reports "0.4.0".

## 0.4.0 - Published on npm

- DQC v3.6 E3 (E-03, E-04, E-05, L-02): mandatory form rules.
  - Each authority slot cites its own check: C000310/C000348/C000349 and C000350/C000375/C000376.
    A finding may carry `checks` that differ from the rule's full list.
  - New rules:
    - `ENTITY_ID_SOMETIMES_MISSING` (WARN, staff stages);
    - `OTHER_VA_CODE_DIGITS_ONLY`;
    - `OTHER_RA_REQUIRED`, `OTHER_RA_PLACEHOLDER`, `OTHER_RA_PUNCT_ONLY`,
      `OTHER_RA_LOOKS_LIKE_CODE`, `OTHER_RA_DIGITS_ONLY`, `OTHER_RA_EQUALS_LEGAL_NAME` (C000340);
    - `OTHER_VA_REQUIRED`, `OTHER_VA_PLACEHOLDER`, `OTHER_VA_PUNCT_ONLY` (C000339);
    - `LEGAL_FORM_TEXT_NO_LETTERS`, `LEGAL_FORM_TEXT_EQUALS_LEGAL_NAME` (TRUST exception),
      `LEGAL_FORM_TEXT_NOT_EXPECTED`;
    - `ELF_REQUEST_EVIDENCE` (Issue only, evidence from the server).
  - New exports: `gleifNormalized`, `checkElfRequestDate`, `elfConfirmationMatches`, type
    `ElfRequestEvidence`. Canonical `registrationInfo.validationSources`.
  - Behaviour change: the name of an RA888888 register is reported by `OTHER_RA_REQUIRED`, no longer
    by `ENTITY_ID_REQUIRED`. An RA777777/RA888888 validation authority needs a name
    (`validationAuthority.otherRegistrationAuthorityId`), not an ID.
  - 15 new English message keys.
  - `getPackageVersion()` now reports the real version (0.4.0). 0.3.0 still reports 0.2.0.

## 0.3.0 - Published on npm

- DQC v3.6 P-04 / P-05 (E2): unified intake rules for every channel.
  - New API: `evaluateEntity`, `evaluateField`, `evaluateBatch` (at most 500 items),
    `normaliseText`, `normalisePostalCode`, `normalisePayload`, `getIntakeFieldRequirement`,
    `listIntakeRules`. The existing `validate`, `validateField`, `validateCheck` and
    `validateBatch` are unchanged.
  - Finding contract: `{ rule, ruleVersion, req, severity: HARD | WARN, path, messageKey, params,
suggestion?, checks, needsStaffAck?, value, identity, listVersions }`.
  - Rules: legal name (C000020), entity category (C000333), postal code format (A-01), entity id
    required / not issued / not allowed / placeholder / punctuation / format (E-01, E-03, E-04),
    other legal form name for 8888 and 9999 (L-02), four-digit year (D-08). C000020, C000292 and
    C000333 run through the existing engine, so there is one implementation of each.
  - Severity can be lowered to WARN only for rules marked as lowerable, and only by the active
    INTAKE_SEVERITY list. Unknown rules and other values are reported, never applied.
  - English message catalogue `INTAKE_MESSAGES_EN` (keys `intake.<area>.<rule>`),
    `renderIntakeMessageEn`, `intakeMessagesAsNestedJson`.
  - Synthetic golden fixtures (`INTAKE_GOLDEN_*`) shared with the backend and frontend tests. No
    real entity data and no internal workbook data are included.
- Known issue: `getPackageVersion()` and `packageVersion` in results report "0.2.0" in 0.3.0
  (`src/version.ts` was not updated). Fix in the next version.
- Both apps still vendor 0.2.0; re-vendoring 0.3.0 is pending.

## 0.2.0 - Unreleased

- Added reviewed record, relationship, authority, and submission rule registries.
- Preserved fail-closed behavior for missing trusted context and reference data.
- DQC v3.6 P-03 (E1): added the reference list ("code list") registry (`CODE_LIST_DEFINITIONS`,
  `validateCodeListRows`, `parseListSheetTitle`, `clientRows`), safe list patterns
  (`checkListPattern`, `testListPattern`) and the list-based form rules
  (`checkRegistrationEntityId`, `isPlaceholderValue`, `isOtherValidationAuthorityOnly`,
  `toValidatorReferenceLists`). The browser and the server now use these same functions.
- Fixed: C000402 compiled GLEIF postal patterns with the `u` flag, which made valid GLEIF
  patterns such as `^(LT\-)?(\d{5})$` unusable (the check was NOT_EVALUATED for those countries).
  Patterns are now compiled exactly as written, after the safety check.
- No list data is bundled in the package. The GLEIF workbook in `references/` is not published
  (only `dist`, `README.md`, `CHANGELOG.md` and `LICENSE` are in the package).

## 0.1.0 - Unreleased

- Added the Phase 1 validation engine, types, registry, policies, analysis tooling, and reports.
- No individual GLEIF DQC validation rule is implemented in this release.
