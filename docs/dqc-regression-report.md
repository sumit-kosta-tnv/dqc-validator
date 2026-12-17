# DQC v3.6 Regression Report

All commands below were run on 2026-12-16 after every fix. Baselines were taken before any change.

## Shared package (`npm_packages/tnvlei-dqc-validator`)

| Command                                                                                             | Baseline                                                                                                         | Final                                  |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `npm run format:check`                                                                              | pass                                                                                                             | pass                                   |
| `npm run lint`                                                                                      | pass                                                                                                             | pass                                   |
| `npm run typecheck`                                                                                 | pass                                                                                                             | pass                                   |
| `npm test`                                                                                          | 68 tests, 8 files, all pass                                                                                      | **406 tests, 15 files, all pass**      |
| `npm run test:unit` / `test:integration` / `test:security` / `test:regression` / `test:performance` | –                                                                                                                | 398 / 1 / 4 / 2 / 1, all pass          |
| `npm run build`                                                                                     | pass                                                                                                             | pass                                   |
| `npm run pack:check`                                                                                | pass                                                                                                             | pass (22 files, 67.9 kB)               |
| `npm run coverage:checks`                                                                           | –                                                                                                                | 249 versions, 50 executable, 50 tested |
| `npm run analyse:checks`                                                                            | not run (would rewrite `reports/check-catalogue.json`; the independent workbook extraction matched its 249 rows) | –                                      |

## Backend

| Command                                                                 | Baseline                                  | Final                                                                                                               |
| ----------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                                                      | 0 errors                                  | 0 errors                                                                                                            |
| `npm test`                                                              | 1063 tests: 1042 pass, 0 fail, 21 skipped | **1082 tests: 1060 pass, 0 fail, 22 skipped**                                                                       |
| `npx prisma validate`                                                   | valid                                     | valid                                                                                                               |
| `tests/checkCatalogue.test.js` (local throwaway DB)                     | –                                         | 16 pass, 1 skip (v1.13 workbook absent)                                                                             |
| `tests/preCheckAttempts.postgres.test.js` (seeded local DB)             | –                                         | 2 pass                                                                                                              |
| `tests/dqcAudit.postgres.test.js` + `dqcAuditTruncate.postgres.test.js` | 19 pass                                   | 20 pass                                                                                                             |
| `tests/utcClock.postgres.test.js`                                       | 2 pass                                    | 2 pass                                                                                                              |
| `npx prisma migrate diff` (local shadow DB)                             | –                                         | no DQC drift. Two drifts outside DQC: the `updatedAt` default on `ApplicationSetting` and on `OrderSettlementEntry` |

Skipped tests need a database variable that was not set. They are not failures.

## Frontend

| Command           | Baseline                                      | Final                                       |
| ----------------- | --------------------------------------------- | ------------------------------------------- |
| `npm test`        | 236 tests: 235 pass, 1 fail                   | **249 tests: 248 pass, 1 fail (same test)** |
| `npm run build`   | pass                                          | pass                                        |
| Lint / type-check | not available (no eslint config, no tsconfig) | not run                                     |

**Pre-existing failure, not DQC-related:** `tests/couponFlows.test.js:179` "Refresh renewal preview allows early paid checkout and still requires the authority document" (`TypeError … reading 'props'`). It failed before any change.

## Workflows covered by automated tests

- **Registration, update, renewal and cart:** DQC refusal before any write.
- **VLA Pre-Check and DQM issue gates:** forged flags ignored, no writes.
- **Pre-Check date stamp:** six application types.
- **Audit trail:** transaction rollback and append-only rules.
- **UTC helpers, the renewal listing boundary and CDF dates.**
- **Entity form:**
  - all 7 schema branches;
  - step navigation, drafts and language switch;
  - dependent-field clearing.
- **Catalogue:** load, activate and rollback.

## Not covered by automation (manual testing needed)

- The real browser UI.
- Full Issue and upload journeys.
- Live GLEIF Pre-Check.
- Document upload and payment screens.
- Transfer-in from live GLEIF data.

See `dqc-manual-testing.md`.
