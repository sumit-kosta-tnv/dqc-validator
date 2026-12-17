# Changelog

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
