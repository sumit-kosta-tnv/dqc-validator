# Phase 1 review handoff

## What changed and why

Restored the `@tnvlei/dqc-validator` foundation after the pull, preserved the incoming exact-version rule subset, restored private-package controls, regenerated source analysis and coverage, and corrected rule traceability. Rules are reported as implemented only when executable logic and automated tests exist.

## Base/head and target

Target branch: `main`. The pulled base/head before these working-tree repairs is `86d90b185d9ef44cf88ff981c63f1a295b55f66c`. A new head SHA does not exist until the reviewed changes are committed.

## Execution paths traced

- Full validation: consumer request → consumer authentication/authorization → consumer schema validation → trusted context construction → `validate` → registry selection → dependency checks → rule applicability/evaluation → standardized result → consumer protected operation/response.
- Field validation: form event → `validateField` → field/dependency registry selection → rule evaluation → inline findings. The backend independently repeats full validation.
- Batch validation: converted canonical rows → batch-size guard → per-record validation → aggregate counts → consumer response/persistence.
- Workbook analysis: repository-controlled workbook → worksheet/header validation → formula rejection → metadata extraction → identity validation → non-executable classification → generated catalogue/analysis.

## Protection parity

| Previous Protection                                                                                                    | Base Location                             | PR Behavior                                              | Equivalent Protection Exists?                                   | Risk                            |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------- |
| Existing application authentication, authorization, validation, publication, database, audit, and operational controls | Existing consumer applications; unchanged | This new isolated package does not modify or bypass them | Yes; consumers remain responsible and must validate server-side | No regression in reviewed paths |

No removed, weakened, bypassed, or unreachable protections were identified in the reviewed paths.

## Behavior changes

The conflict resolution had changed the package name, access, registry, and licence to a public package. These are restored to `@tnvlei/dqc-validator`, private, `UNLICENSED`, and restricted GitHub Packages. The package version remains 0.2.0 to preserve the incoming rule release. Fail-closed engine behavior is unchanged.

## Tests and verification

- `npm run analyse:checks`: 249 unique v1.16 checks analyzed.
- `npm run coverage:checks`: 249 source versions; 48 implemented, 2 partial, and 199 not implemented.
- `npm run verify`: formatting, lint, strict TypeScript, 68 tests across 8 files, and build passed.
- ESM and CommonJS smoke imports passed.
- `npm audit --omit=dev --audit-level=high`: zero runtime vulnerabilities.
- `npm pack --dry-run --cache .npm-cache`: 22 intended files; references/reports/tests excluded.

## Not verified

- No rule result was compared with a real GLEIF Pre-Check response because fixtures were not supplied.
- Full development audit reports advisories in development-only workbook dependencies; these are excluded from the distributable and documented in `security.md`.
- Hosted CI execution was not available locally.
- The automatically proposed classifications require domain review.

## Migration, deployment, and rollback

There is no database migration or production deployment. Do not publish automatically. Integrate only exact rules shown as implemented in the generated coverage report, with their required trusted context. Rollback is removal of the package dependency/configuration from a consuming application; existing application validation must remain in place during adoption.

## Assumptions

- Rulesetting v1.16 is authoritative for check identities and conditions.
- The newer December 2026 draft PDFs provide local policy only where they do not conflict with v1.16.
- Reference lists and trusted records are supplied by consumers; the package does not retrieve or persist them.
- Incoming individual rules are preserved; remaining rules, Zod/Yup adapters, and production application integration still require their planned phases.
