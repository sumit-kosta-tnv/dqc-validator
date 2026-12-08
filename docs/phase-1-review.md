# Phase 1 review handoff

## What changed and why

Created the Phase 1 foundation for `@tnvlei/dqc-validator`: source analysis, canonical types, immutable registry, fail-closed engine, dynamic reference snapshots, policy contracts, standardized results, bounded batch processing, build/test/lint configuration, documentation, and private-package controls. No individual DQC validation rule was implemented.

## Base/head and target

This directory is not currently inside a detected Git worktree, so base SHA, head SHA, and target branch cannot be reported. These must be recorded when the package is added to its destination repository.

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

There is no existing package behavior to replace. The new default is deliberately fail-closed: an empty registry, unsupported check, missing mandatory dependency, invalid configuration/input, or rule exception produces incomplete and invalid validation.

## Tests and verification

- `npm run analyse:checks`: 249 unique v1.16 checks analyzed.
- `npm run coverage:checks`: coverage generated; zero checks implemented.
- `npm run verify`: formatting, lint, strict TypeScript, 14 tests, and build passed.
- ESM and CommonJS smoke imports passed.
- `npm audit --omit=dev --audit-level=high`: zero runtime vulnerabilities.
- `npm pack --dry-run --cache .npm-cache`: 22 intended files; references/reports/tests excluded.

## Not verified

- No rule result was compared with a real GLEIF Pre-Check response because fixtures were not supplied.
- Full development audit reports advisories in development-only workbook dependencies; these are excluded from the distributable and documented in `security.md`.
- Git base/head and CI execution were not available because this package directory is not in a detected Git worktree.
- The automatically proposed classifications require domain review.

## Migration, deployment, and rollback

There is no database migration or production deployment. Do not publish or integrate as an enforcement boundary until Phase 2 rules are approved and tested. Rollback is removal of the package dependency/configuration from a consuming application; existing application validation must remain in place during adoption.

## Assumptions

- Rulesetting v1.16 is authoritative for check identities and conditions.
- The newer December 2026 draft PDFs provide local policy only where they do not conflict with v1.16.
- Reference lists and trusted records are supplied by consumers; the package does not retrieve or persist them.
- Phase 1 stops before individual DQC rules, Zod/Yup adapters, and production application integration.
