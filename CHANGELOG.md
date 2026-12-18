# Changelog

## 0.9.1 - Ready to publish (not yet on npm)

- Fix: `LEGAL_NAME_PLAUSIBLE`, `ENTITY_ID_NOT_ALLOWED` and `ENTITY_CATEGORY_REQUIRED` could not run
  when the reference lists were large (for example an active CITY_NAMES). All lists were passed to
  these checks and passed the engine's input size limit, so the result was "not evaluated" and
  the server blocked the case. These checks use no list, so no list is passed now. The size limit
  and the rules themselves do not change.
- `getPackageVersion()` returns "0.9.1".

## 0.9.0 - Ready to publish (not yet on npm)

- DQC v3.6 F8 (P-08): check a proposed correction with the existing intake rules.
  - New `candidate` module: `evaluateCandidate(payload, changes, lists, context)` applies the
    changes to a copy of the canonical record and runs `evaluateEntity` before and after. It
    returns `ACCEPTED`, `REFUSED` (new HARD finding, or a HARD finding on the changed address or
    legal form), `INCOMPLETE` (a rule or list could not run: never accepted) or `INVALID`.
  - Only allowlisted paths can change: `legalAddress.region`, `headquartersAddress.region`,
    `otherAddress.N.region`, `entityLegalFormCode`, and clearing `otherEntityLegalFormName`.
    Prototype paths and unknown paths are refused; a missing target is never created.
  - Legal form: the code must be active for the legal jurisdiction in ELF_LIST; 8888 and 9999 are
    refused (they need free text and evidence through the normal edit).
  - No new rule and no change to existing rules. The source of a value (for example a GLEIF
    suggestion) is checked by the caller, not by this module.
  - `getPackageVersion()` returns "0.9.0".

## 0.8.0 - Ready to publish (not yet on npm)

- DQC v3.6 F7 (D-09): entity creation date future-date validation.
  - New `creationDate` module (UTC only, no local-time methods, no cached clock):
    `MAX_CREATION_DATE_FUTURE_DAYS` (30), `utcCalendarDay`, `addUtcDays`, `parseCreationDate`
    (strict: "YYYY-MM-DD" or a full ISO timestamp with Z or an offset; impossible days are refused,
    never rolled over), `maximumCreationDate(now)` (for date pickers) and `checkCreationDate`.
  - Precision: a date-only value is compared as a calendar day with the UTC day of the reference
    time; a timestamp is compared exactly (never truncated). The limit is inclusive.
  - New rules (all 1.0.0, HARD/WARN fixed: not downgradable by INTAKE_SEVERITY, every stage but
    FAST_TRACK_START):
    - `CREATION_DATE_TOO_FAR_AHEAD` (D-09, C000355, HARD): more than 30 days after the reference
      time. Params `enteredDate`, `referenceDate`, `maximumDate`, `maximumFutureDays`.
    - `CREATION_DATE_IN_FUTURE` (D-09, C000355, WARN with staff acknowledgement): after the
      reference time but within 30 days. The identity holds the entered value only, never the
      current time, so the warning keeps its fingerprint until the value changes.
    - `CREATION_DATE_INVALID` (D-09, HARD): a value with a valid four-digit year that is not a
      real date or timestamp. A value without a four-digit year is left to `DATE_YEAR` (D-08).
  - The reference time is always `context.now` (the caller's trusted clock); without it the rules
    are not evaluated (MISSING_EVIDENCE), never passed.
  - The C000355 record evaluators 3.0.1 (Report, FUND excluded) and 3.1.0 (Consultation) are
    unchanged and still use the file's ContentDate.
  - 3 new English message keys (`intake.creationDate.tooFarAhead`, `intake.creationDate.future`,
    `intake.creationDate.invalid`).
  - Behaviour change: an entity creation date more than 30 days ahead, or an impossible calendar
    day, is now refused in ENFORCE (it was accepted before).
  - Fix: `getPackageVersion()` returned "0.6.0" in the published 0.7.0.

## 0.7.0 - Published on npm

- DQC v3.6 F6 (T-05, T-06): address language and legal form characters.
  - New rules (all 1.0.0, all downgradable by INTAKE_SEVERITY):
    - `ADDRESS_LOCAL_LANGUAGE` (T-05, C000519, WARN with staff acknowledgement): a legal or
      headquarters address in BG, GE, KH, KR, MK, RU, TH, UA or VN whose language tag is not the
      country's language (ADDRESS_LANGUAGE_BY_COUNTRY), a regional language (REGIONAL_LANGUAGES) or
      a local alias of one of them. Compared in lower case; the stored tag is never changed. The
      identity holds the country, the accepted codes and the address text, so a changed address is
      a new warning.
    - `LANGUAGE_TAG_PRESENT` (T-05 rule 4, C000334, HARD): legal name, legal and headquarters
      address, other and transliterated addresses, other and transliterated names need a language
      tag when the value is given. Not at DRAFT.
    - `LEGAL_FORM_SCRIPT` (T-06, C000536, HARD): every character of `otherEntityLegalFormName` must
      be in the range of the legal address language or in the GLEIF punctuation row
      (LANGUAGE_CHARACTERS). Not applicable without a letter, without a tag, or for a language not
      on the list. Missing or unusable list: not evaluated, never a pass.
  - New `languages` module: `parseUnicodeRanges` (strict grammar, no regular expression is ever
    built from list text; merged sorted ranges with binary search), `buildLanguageCharacters`,
    `prepareLanguageCharacters` (cached per list snapshot), `checkLegalFormCharacters`,
    `parseLanguageAliases`, `addressLanguageFor`, `getAddressLanguageRecommendation` (shared
    preselection policy: AUTOMATIC / MANUAL / LOADED origins), `languageKey`, and the limits
    `MAX_UNICODE_RANGE_LENGTH`, `MAX_UNICODE_RANGE_TOKENS`, `MAX_LEGAL_FORM_SCRIPT_INPUT`,
    `MAX_INVALID_CHARACTERS`, `PUNCTUATION_LANGUAGE_CODE`.
  - New local workbook evaluators (never a GLEIF result): `evaluateC000519(record, lists)` (3.1.0)
    and `evaluateC000536(record, lists)` (3.0.0). A pass that needs a local alias, letter-case
    folding or the punctuation row is NEEDS_VERIFICATION.
  - Lists: ADDRESS_LANGUAGE_BY_COUNTRY gains an optional `aliases` column ("ba=bak|cv=chv");
    its `language` must be a plain 2-3 letter code. LANGUAGE_CHARACTERS staging now refuses an
    unparsable `unicode_range` (reversed, above U+10FFFF, surrogates, bad token, too long) and a
    list without exactly one `punct` row. Package 0.5.0 refuses the `aliases` column: stage that
    column only after this version is installed.
  - Golden data: LANGUAGE_CHARACTERS 2.8.2 subset (real GLEIF ranges for 15 languages and punct),
    ADDRESS_LANGUAGE_BY_COUNTRY, REGIONAL_LANGUAGES, `INTAKE_GOLDEN_ADDRESS_LANGUAGE`; golden
    addresses now carry a language tag.
  - 5 new English message keys (`intake.address.localLanguage`, `localLanguageRegional`,
    `languageRecommended`, `intake.language.tagRequired`, `intake.legalForm.scriptMismatch`).
  - Behaviour change: payloads without language tags on given names or addresses are now refused
    in ENFORCE (they were accepted before).

## 0.6.0 - Published on npm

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
- DQC v3.6 F2 (A-03, A-04, A-06; A-05 is a contract only).
  - New rules (all 1.0.0):
    - `REGION_REQUIRED` (A-03; C000524 legal, C000525 headquarters, C000526 other and
      transliterated): a country with ISO 3166-2 subdivisions needs a region, except IL and RU.
    - `REGION_RECOMMENDED` (IL, RU): WARN without staff acknowledgement.
    - `REGION_NOT_EXPECTED`: a region for a country without subdivisions.
    - `REGION_VALID` (C000075, C000351, C000464; C000460 for a code of another country): HARD,
      cannot be lowered. Needs the full ISO_3166_2 list, so it is NOT_EVALUATED in the browser.
    - `REGION_LEVEL` (A-04; C000508, C000529): the region is not one of the levels the country's
      REGION_LEVELS row expects. WARN that needs staff acknowledgement. HARD only when
      INTAKE_SEVERITY says HARD **and** the row is `approved = "true"`; an unapproved row stays
      WARN. The finding identity includes the mapping, so an acknowledgement does not carry over
      to a changed mapping.
    - `ADDRESS_ELEMENT_REPEATED` (A-03): city, postal code or region name repeated in an address
      line. WARN without acknowledgement. The text is never changed.
    - `ADDRESS_PLACEHOLDER` (A-06, C000440): PLACEHOLDERS values in line 2, line 3, city, postal
      code and mail routing (not line 1). Norway: "NA" as a transliterated city is allowed.
    - `ADDRESS_PUNCT_ONLY` (A-06, C000440): punctuation-only values, line 1 included.
  - No local postal-to-region rule (C000508/C000529 postal ranges are GLEIF's check; A-05).
  - New module `regions`: `subdivisionIndex`, `subdivisionCountries`,
    `buildCountriesWithSubdivisions` (the compact country list the browser gets instead of
    ISO_3166_2), `regionRequirement`, `regionLevelConfig`, `regionLevelsVersion`,
    `isExpectedRegionLevel`, `regionLevelExample`, `filterRegionOptions` (level=expected|all,
    never an empty list by mistake), `REGION_RECOMMENDED_COUNTRIES`, `MAX_SUBDIVISION_COUNTRIES`.
  - `getIntakeFieldRequirement`: region paths give required, recommended or hidden, plus
    `expectedTypes` and `referenceRevision`; NOT_EVALUATED without subdivision data.
  - Lists: ISO_3166_2 is no longer sent to browsers (`client: false`). REGION_LEVELS gains optional
    `helperText` and `approved`. Staging refuses an ISO code whose prefix is not the row's country,
    an empty allowedTypes entry, and an allowedCodes entry that is not a subdivision of the country.
  - Canonical `CanonicalAddress.mailRouting`; `IntakeFieldRequirement.recommended`,
    `expectedTypes`, `referenceRevision`; `IntakeRuleIssue.identityKey`.
  - Golden data: synthetic subdivisions and REGION_LEVELS rows; PLACEHOLDERS adds S/N, 000, NA;
    22 new golden cases (F2-A03, F2-A04, F2-A06).
  - 13 new English message keys (`intake.region.*`, `intake.address.*`).
  - Test change to flag: the message-parameter allowlist test now also allows `region`,
    `regionType`, `expectedTypes` and `value`.
- DQC v3.6 F3 (E-06, E-07, E-08).
  - New `ENTITY_ID_INELIGIBLE` (E-08, C000535, HARD): the registration number of the primary
    registration authority must not match that register's INELIGIBLE_RA_FORMATS pattern (for
    RA000603: Florida fictitious names and trademarks, `^[GTW](?:\d{5}|\d{11})$`). Runs before
    E-01; when it matches, the format and check-digit rules give no finding for the same number.
    Validation authorities are not checked. Message `intake.entityId.ineligibleFlorida` for
    RA000603, otherwise `intake.entityId.ineligible`. Missing list or unusable pattern: not
    evaluated. A lower-case value is not changed to match.
  - New `RA_ONLY_AS_OTHER_VA` (E-07, C000528, HARD): a register on OTHER_VALIDATION_AUTHORITY_ONLY
    is refused as registration authority and as main validation authority; it stays allowed as
    another validation authority. An empty active list restricts nothing; a missing list is not
    evaluated. No register code is built into the package.
  - New `OTHER_VA_CODE_CURRENT` (E-06, C000521, HARD): every other validation authority must be on
    the active RA_LIST. Decision 10: a code that the published record already has (trusted server
    evidence `issuedOtherValidationAuthorities`) is a WARN that needs VLA acknowledgement. No
    replacement code is ever suggested. Missing RA_LIST: not evaluated.
  - New `OTHER_VA_DUPLICATE` (HARD): a register may appear once among the other validation
    authorities (every later row is reported, with the first row number). New
    `OTHER_VA_IS_RA999999` (HARD): RA999999 is not a supporting source. RA777777/RA888888 rows are
    left to E-05.
  - New helpers: `isCurrentRaCode`, `checkIneligibleEntityId`, `filterAuthorityOptions` (role-based
    dropdown options), `gleifCheckApplicability` (when C000521/C000528/C000535 apply to a published
    record, per workbook v1.16; never a GLEIF result).
  - Golden data: RA_LIST (synthetic subset, RA000010 deliberately absent), an empty
    OTHER_VALIDATION_AUTHORITY_ONLY, and INELIGIBLE_RA_FORMATS RA000603.
  - 7 new English message keys (`intake.entityId.otherAuthority*`, `intake.entityId.ineligible*`).
  - Test changes to flag: the message-parameter allowlist test now also allows `row`; the E3 test
    "every other validation authority is checked on its own" now also expects the new duplicate
    finding (stricter, not weaker).
- DQC v3.6 F4 (L-01, L-03): legal form validation.
  - New `LEGAL_FORM_TEXT_IS_LISTED` (L-01, C000283, HARD): with ELF 8888 or 9999, the free legal
    form text must not be 8888/9999, an ELF code, or the name or abbreviation (local or
    transliterated) of an active legal form of the legal jurisdiction or its country (US-DE uses
    US-DE and US rows; never another subdivision, never the address country). Whole values only.
    Every matching code is named; one match gives `params.code` for a "Use <code>" action. Server:
    reads ELF_LIST from the same snapshot (complete code index). Browser: the jurisdiction's loaded
    rows as `context.evidence.legalForms`; a code-like text not among them is
    not evaluated (the server decides). Missing ELF data: not evaluated.
  - Abbreviation mode `context.evidence.legalFormAbbreviationMode`: "exact" or "folded" (case,
    spaces, punctuation and accents ignored). Anything else is "folded", so a broken setting never
    relaxes the rule. Names and codes are always compared folded.
  - New `LEGAL_FORM_VS_ENTITY_ID` (L-03, C000541, HARD): when the primary registration number
    fits an ELF_ENTITY_ID_REGEX pattern of the legal jurisdiction's country, the ELF must be one of
    the codes of the matching rows (both codes are accepted where two rows share a pattern). One
    fitting code is offered as the suggestion; several are listed for the person to choose. Not run
    when E-08 found the number ineligible. Missing or unusable list: not evaluated.
  - The specific-ELF-with-text case stays with the existing `LEGAL_FORM_TEXT_NOT_EXPECTED` (L-02).
  - New helpers: `foldLegalForm`, `parseAbbreviations`, `effectiveAbbreviationMode`,
    `legalFormIndex`, `findListedLegalForm`, `applicableLegalForms`,
    `getAllowedLegalFormsForEntityId`, `legalFormGuidance` (L-03 dropdown options and a preselect
    only when no legal form is chosen and exactly one fits), `gleifLegalFormCheckApplicability`
    (C000283, C000541 per workbook v1.16; never a GLEIF result).
  - Golden data: ELF_LIST (12 synthetic rows) and ELF_ENTITY_ID_REGEX (4 of the 17 workbook rows).
  - 6 new English message keys (`intake.legalForm.textIsListed`, `multipleMatches`, `textIsCode`,
    `entityIdMismatch`, `entityIdSingleChoice`, `entityIdMultipleChoices`).
  - Test change to flag: the message-parameter allowlist test now also allows `code`, `codes` and
    `names`.
- DQC v3.6 F5 (N-01, N-02): successor and alternative-language name validation.
  - New `SUCCESSOR_NAME_PLACEHOLDER` (N-01, C000462, HARD, not downgradable): a populated successor
    name (record level `successorEntity.name` and every `events[].successorEntityName`) must not be
    a whole PLACEHOLDERS value, any letter case. Every list row applies (the OtherLegalForm flag is
    only for the legal form text). "Unknown Ventures Limited" passes. Missing list: not evaluated.
  - New `SUCCESSOR_NAME_PUNCT_ONLY` (N-01, C000462, HARD, not downgradable): not only punctuation
    or symbols (the same `isPunctuationOnly` as A-06 and E-03). Runs without any list.
  - New `ALT_NAME_EQUALS_PREVIOUS` (N-02, C000527, HARD, not downgradable): an
    ALTERNATIVE_LANGUAGE_LEGAL_NAME must not equal a PREVIOUS_LEGAL_NAME of the record. Exact
    comparison after `normaliseText` only (no case, accent or punctuation folding). Language tags
    are ignored. The finding is on the alternative-language item, with the previous name's position.
    The local rule has no CH or KR exception (stricter than the workbook; see below).
  - Canonical payload: `events[].successorEntityName`, `events[].successorLei`,
    `events[].affectedFields` and `successorEntity { name, lei }`. `normalisePayload` tidies spaces in
    successor names.
  - New local workbook evaluators (never a GLEIF result): `evaluateC000462(version, record, lists)`
    for 3.0.2 (Report) and 3.2.0 (Consultation), and `evaluateC000527(record)` for 3.1.0 with the CH
    exception and KR returned as NEEDS_VERIFICATION. Also `SUCCESSOR_NAME_XPATH`,
    `C000462_VERSIONS`.
  - `isPlaceholderValue` accepts the field "successorName".
  - Golden data: PLACEHOLDERS gains "NOT AVAILABLE".
  - 3 new English message keys (`intake.name.successorPlaceholder`, `successorPunctuationOnly`,
    `alternativeEqualsPrevious`).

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
