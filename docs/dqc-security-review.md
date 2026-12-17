# DQC v3.6 Security Review

Audit date: 2026-12-16. Only non-destructive checks were run. Database tests ran on throwaway local databases (`p01_test_b1audit`, `p02_test`, `p06_test`, `p07_test` on localhost).

## Fixed

| ID       | Area                      | Finding                                                                                                                                               | Fix                                                                        |
| -------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| B1-02    | Pre-Check status endpoint | `:preCheckId` and `:queryType` went into the GLEIF URL unchecked, with our Basic credentials; path or query injection; no timeout; redirects followed | Allowlist, enum, 30 s timeout, no redirects; 400 before any call           |
| B1-01    | Tag policy                | Other spellings of "Report" failed open                                                                                                               | Unicode normalisation and splitting                                        |
| B2-03    | Audit table               | TRUNCATE emptied the append-only table                                                                                                                | Statement-level TRUNCATE trigger (new migration)                           |
| PK-01/02 | Package engine            | A FAIL without findings, or an unknown status, could count as valid                                                                                   | Both now fail closed                                                       |
| PK-06    | Package regex             | Unanchored list patterns matched part of the value                                                                                                    | Full-match wrapper; back-references and look-arounds refused (ReDoS guard) |
| B1-03    | Test safety               | A test could connect to the developer database                                                                                                        | Database URL set first; connected database is checked                      |

## Open (need approval or infrastructure)

| ID    | Severity | Finding                                                                                                                               |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| B1-04 | MEDIUM   | IDOR: any user with the view permission can read any Pre-Check's results by ID                                                        |
| B1-05 | MEDIUM   | `getPreChechList` returns every Pre-Check row, with no paging or scoping                                                              |
| B1-10 | MEDIUM   | `update-application-status` has no VLA ownership check (pre-existing)                                                                 |
| B2-04 | MEDIUM   | The application DB role can disable or drop the audit trigger or table. It should run as a non-owner role with INSERT and SELECT only |
| B1-08 | Policy   | UAT bypass differs from the guidance; staging must be confirmed to run with an enforcing `NODE_ENV`                                   |
| B2-12 | LOW      | A thrown error inside the Joi DQC wrapper can show internal text in a 400 message                                                     |
| PK-11 | MEDIUM   | Public npm 0.2.0 and the vendored 0.2.0 differ (supply-chain identity). Lockfiles pin the vendored sha512, so installs are safe today |

## Verified

- **Workbook upload:** 5 MB, one `.xlsx` file, formula, DTD and zip-bomb guards, row and column limits, at most 2 concurrent uploads per process.
- **Admin routes:** permission middleware runs before the handlers; CSRF origin check.
- **Audit history APIs:** case-scoped, generic 404, capped at 100 rows, `no-store`.
- **Backend submission:** unknown keys refused; validation runs before the controller; no client policy is trusted.
- **Frontend:** 6 `dangerouslySetInnerHTML` uses, all sanitised, none with DQC text. VITE variables hold only URLs and publishable keys. No DQC result is sent to the server.
- **Package input guard:**
  - refuses `__proto__`, `constructor` and `prototype` keys and non-plain objects;
  - limits depth, keys and string length;
  - refuses real cycles;
  - limits batch size.
- **Package tarball** (`npm pack --dry-run`, and the published 0.0.0-stage, 0.1.0 and 0.2.0):
  - holds only `dist`, README, CHANGELOG, LICENSE and package.json;
  - has no lifecycle scripts, no credentials, no workbook or reference data, and no customer data;
  - source maps contain only the package's own source.
- **Dependencies:** 0 runtime vulnerabilities; `npm audit` reports 16 in dev dependencies only (glob, uuid), which are not shipped.
- **SQL:** catalogue gap upsert uses parameterised `ON CONFLICT`. No string-built SQL was found on the reviewed paths.

## Not verified

- Production database roles and privileges.
- Deployed `NODE_ENV` per environment.
- Live GLEIF behaviour.
- Distribution rights for GLEIF reference lists: the package ships none, so nothing applies today.
