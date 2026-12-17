# DQC v3.6 Implementation Audit

Audit date: 2026-12-16. Nothing was committed, pushed, merged, deployed or published. No production or shared database was changed.
Companion documents: `dqc-gap-analysis.md`, `dqc-requirement-traceability.md`, `dqc-security-review.md`, `dqc-regression-report.md`, `dqc-manual-testing.md`, `check-coverage.md`, and `reports/dqc-audit-results.json`, `reports/check-coverage.json`.

## 1. Sources

| Source                                         | Status                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------- |
| DQC-v3.6-Requirements-v0.9.2-2026-12-01.pdf    | Read (text extracted per page)                                                              |
| DQC-v3.6-Implementation-Guidance-v0.9.1.pdf    | Read (text extracted per page)                                                              |
| 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx      | Read directly (sheet "Check Specification", header on row 6, plus list sheets and Glossary) |
| 2026-04-29_dqc_rulesetting_3.5_v1.9_final.xlsx | **BLOCKED: not found on disk.** v3.5 comparisons were not done                              |
| Current-Database-Schema.txt                    | **BLOCKED: not found.** `backend/prisma/schema.prisma` and the migrations were used instead |
| Instruction-Prompt.txt                         | **BLOCKED: not found.** (`Task.txt` in the workspace is a work log, not this file)          |
| DQC workbook v1.13 (named by Req p11)          | Not found; the requirement text names v1.13 (257 rows), the repo holds v1.16 (249 rows)     |

## 2. Repositories at audit time

| Repository                        | Branch / HEAD                                        | State before audit                                                                           |
| --------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| backend                           | `feature/dqc_rule_setting_and_validation` @ e897e0f7 | 16 files with uncommitted user changes (kept)                                                |
| frontend                          | `feature/dqc_rule_setting_and_validation` @ 50bf01ce | clean                                                                                        |
| npm_packages/tnvlei-dqc-validator | `main` @ 86d90b1                                     | 17 files with uncommitted user changes, including a rename to `@tnvlei/dqc-validator` (kept) |

Package used by both apps: `@sumitkostatnv/dqc-validator` 0.2.0 from `vendor/sumitkostatnv-dqc-validator-0.2.0.tgz`. In both apps, package.json, the lockfile sha512 and `node_modules` all match the vendored file. The vendored file equals the package source, except for the C000402 source-row metadata (rows 158/159 in source, 170 in the tarball).

**Version-label collision (PK-11):** public npm `@sumitkostatnv/dqc-validator@0.2.0` is a different build. It does not export `entitySubmissionRuleRegistry`, which both apps import. The apps are safe only because their lockfiles pin the vendored bytes. The public versions 0.0.0-stage, 0.1.0 and 0.2.0 contain only `dist`, README, CHANGELOG, LICENSE and package.json. They hold no secrets, workbook data or lifecycle scripts.

## 3. What the package really executes

Independent count from the workbook: **249 check versions, 227 unique Check IDs, 205 Report, 44 Consultation.**

| Measure                                                                                           | Count                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Executable check versions (`localDqcRules`)                                                       | 50 (46 Report, 4 Consultation)                          |
| Executable coverage                                                                               | 20.1% (50 / 249), computed by `npm run coverage:checks` |
| Tested check versions (a test names the check and exact version, and calls it through the engine) | 50                                                      |
| Run in the browser form (`entitySubmissionRuleRegistry`)                                          | 3: C000020@3.0.0, C000292@3.0.0, C000333@3.0.0          |
| Run in the backend submission check                                                               | the same 3                                              |
| Context-dependent (catalogue hint: published or historical record)                                | 92                                                      |
| External data (catalogue hint)                                                                    | 16                                                      |
| Missing check versions                                                                            | 199 (planned for packages E1–E3, see Guid p6)           |

All 50 rules were checked line by line against their workbook rows (precondition, condition, expected results, fields, messages). 13 rule defects and 10 engine, list or report defects were fixed. See `dqc-gap-analysis.md` (PK-xx, R-xx).

Rule fixes in `src/rules/recordRules.ts` and `localRules.ts`:

- C000441@3.0.0 and C000448@3.2.0 (HIGH): an authority entry with no code gave PASS. It now gives NOT_EVALUATED (or FAIL for RA999999).
- C000304@3.1.0, C000305@3.1.0 and C000321@3.0.0 (MEDIUM): `null` was treated as present.
- C000401@3.0.0 (MEDIUM): the message did not describe the rule.
- Plain-English messages for C000020, C000237, C000261, C000274, C000302, C000304, C000305 and C000355.
- C000402 both versions: precondition (ISSUED only), expected results, exact list version, full-match patterns, and Consultation severity.
- C000075@3.10.0: whitespace region and list data shape.

Engine fixes (`src/core/validationEngine.ts`):

- A FAIL with no issues is now blocking.
- An unknown status becomes ERROR.
- Pinned list versions are enforced: a mismatch gives NOT_EVALUATED and an incomplete result.

Validation status handling, all covered by tests:

- Missing reference lists, missing list versions, missing context and rule exceptions never give PASS. Each gives NOT_EVALUATED or ERROR with `complete: false`.
- `valid` (no blocking finding) and `complete` (every selected check evaluated) stay separate.

Assumptions applied to every rule (from the rule audit):

- A missing value meets a "NOT IN [...]" precondition, and does not meet an "IN [...]" or $MUTABLE precondition.
- Missing data for a mandatory field gives FAIL; missing comparison data or context gives NOT_EVALUATED.
- $PRESENT follows the workbook Glossary (not only whitespace).
- The Postal Codes list version for each C000402 version is inferred from the Overview sheet's "current" and "upcoming" labels.

## 4. Area summaries

**P-01 check catalogue (backend):** VERIFIED. The parser reads the real v1.16 workbook with 0 differences from an independent extraction. Loads are versioned, one load is active at a time (partial unique index, transaction and advisory lock), rollback works and earlier loads are kept. Gaps are upserted atomically (8 parallel sightings give a count of 8) and a later load resolves them. Exact version only in enrichment. Admin auth runs before every handler. Upload limits are in place: 5 MB, `.xlsx` only, formula, DTD and zip-bomb guards. See B1-06 for the check-details version fallback decision.

**P-02 tag-based blocking (backend and frontend):** VERIFIED, with B1-01 fixed. The tag comes from the live GLEIF response. Only FAIL with a Report tag blocks. `passed` and `canProceed` are separate. Invalid or failed responses give 422 in every environment. VLA submit and DQM issue re-check the server gate before any write, and forged client flags are ignored (tested). The frontend uses the server's `preCheckGate.canProceed`. Environment policy: production and staging enforce; unknown or missing environment enforces; `uat`, `development`, `dev` and `test` may bypass. The guidance says UAT must enforce (Guid p25); this project's approved policy differs (B1-08). The C000506 release hook exists but has no source (DEFERRED, L04).

**P-06 audit trail:** VERIFIED after the fix. Model fields match the guidance. Row trigger blocks UPDATE and DELETE; a new statement trigger blocks TRUNCATE (B2-03, new migration). Audit rows are written with the same transaction client, and a failed audit stops the business write (tested on Postgres). Repeated Pre-Check stamps are traceable by `preCheckId`. History APIs require login and permission, are case-scoped (404 for another user's case), are capped at 100 rows and send `no-store`. Open items: client submission paths are not audited by design (B2-05), and DB-owner privileges (B2-04). Pre-Check evidence endpoint returns PRECHECK_EVIDENCE_UNAVAILABLE until D-11 (DEFERRED).

**P-07 UTC:** VERIFIED. The checks below pass in `utcClock.test.js` and on Postgres:

| Check                                         | Result                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Fresh clock (no stored start-up time in use)  | Pass                                                                                        |
| 2028-02-29T08:00:00.000Z + 1 year             | 2029-02-28T08:00:00.000Z                                                                    |
| 2028-02-29 + 4 years                          | 2032-02-29                                                                                  |
| 2027-02-02 05:10 IST                          | UTC day 2027-02-01 (23:40Z)                                                                 |
| Renewal listing, now 2026-11-27T08:44:45.209Z | cutoff 2027-01-25T08:44:45.209Z is included, .210 is excluded, overdue records still listed |

Fixed in the stamp: one clock reading for all records (B2-01), and NRD kept for non-registration Pre-Checks (B2-02). Open: transfer-in +330 minute shifts (B2-07, needs approval) and listing vs decision window (B2-08).

**Registration dates and Issue gate:** only the existing inline stamp and the 10-minute and future-time Issue checks exist. They were fixed where defective (B2-01, B2-02). Everything else in D-01 to D-11 is pending and is marked DEFERRED, not done.

**Frontend integration:** VERIFIED for the entity form.

- The package runs on change and blur for all 7 schema branches.
- Next is blocked only by the current step; drafts are not blocked; final submit is blocked by DQC errors.
- Messages come from translation keys with an English fallback, and refresh on a language switch.
- Only Report findings block.
- The payload carries no results, policies or bypass flags.

Fixed: hidden stale ELF, other-legal-form text and sub-category were being sent (F-01 to F-03); missing translation keys and no check ID on staff screens (F-04). Open: Fast Track start and bulk Excel do not use the adapter (F-05).

**Backend integration:** VERIFIED for the wired routes. The server picks the workflow and stage itself and validates independently. Unknown keys such as `rulePolicy` or `skipDqc` are refused, and invalid payloads are refused before the controller runs (`tests/entitySubmissionDqcRoutes.test.js`). Challenge stores a proposal only, and transfer-in data comes from GLEIF, so neither runs client-submission DQC (NOT_APPLICABLE). Open: entity creation after payment does not re-validate stored cart data (B2-06).

**Frontend and backend consistency:** both call the same package build with the same registry and severity policy. The backend maps 4 fields and validates on the server. The browser shows the same three checks. Legitimate differences:

- the backend can refuse keys the browser never sends;
- staff screens add the check ID.

No DQC logic is duplicated outside the package.

## 5. Deferred scope (not marked complete)

- C1 PR #1221 integration and the 8888/9999 legal-form text bug.
- Live run of the 14 GLEIF Pre-Check test files. **Still pending**: no live execution evidence exists, and mocked responses are not counted.
- D-01 to D-11 stamp, snapshot, single mapper and Issue gate.
- Transliteration (T01–T04).
- C000506 release workflow (L04).
- Versioned code-list store (P-03, E1).
- Publication and auto-lapse controls.
- Bulk Excel integration.

## 6. Decisions made without explicit guidance

- Postal Codes v1.4.2 is used for C000402@3.1.2 (Report) and v1.5.3 for C000402@3.2.3 (Consultation), from the workbook Overview labels "current" and "upcoming".
- Audit documents are kept in this package repository's existing `docs/` and `reports/` folders, because `reports/check-coverage.json` already lives here.

## 7. Release steps needed (not done)

The fixes in this package reach the apps only after a new build is vendored.

1. Decide the package identity: keep `@sumitkostatnv/dqc-validator` (public) or adopt the uncommitted `@tnvlei/dqc-validator` (private), and change the imports in both apps to match (PK-13).
2. Bump to a new version, for example 0.3.0 (never reuse 0.2.0, see PK-11).
3. Run `npm run verify` and `npm pack`.
4. Replace the tarball in `frontend/vendor` and `backend/vendor`, then `npm install` in both apps so the lockfile integrity updates.
5. Rerun both app test suites. Messages changed for C000020 (missing name), so check the frontend translations.
6. Publish only after approval.
