# @tnvlei/dqc-validator

Private, framework-independent TypeScript infrastructure for shared GLEIF DQC validation in browser and Node.js applications.

## Current status

Version 0.1.0 is Phase 1. It includes the strict public contracts, immutable rule registry, fail-closed validation engine, reference-list snapshot handling, bounded batch validation, source analysis, coverage generation, tests, and dual ESM/CommonJS builds. It contains **no implemented individual DQC check**. Review and approve `docs/check-analysis.md`, the canonical model, and `docs/implementation-plan.md` before Phase 2.

## Install and develop

```bash
npm install
npm run analyse:checks
npm run coverage:checks
npm run verify
npm run pack:check
```

The package is configured for restricted GitHub Packages distribution. It is private and has no publish script.

## Public API

- `validate`, `validateField`, `validateCheck`, and `validateBatch`
- `getApplicableRules`, `getSupportedChecks`, and `getRequiredReferenceLists`
- `getFieldRequirement` and `getPackageVersion`
- `RuleRegistry` and all public TypeScript contracts
- UTC and text normalization utilities

```ts
import { RuleRegistry, validate } from "@tnvlei/dqc-validator";

const registry = new RuleRegistry(reviewedRules);
const result = validate(
  entityData,
  {
    workflow: "REGISTRATION",
    stage: "CLIENT_SUBMISSION",
    referenceLists,
    now: new Date(),
  },
  registry,
);

if (!result.complete) {
  // Do not continue the protected operation.
}
```

Field validation includes rules that identify the field as a related or dependent field. Batch validation defaults to a maximum of 1,000 records and returns row and field details.

## Reference data and policy

Reference lists are dynamically supplied, versioned snapshots. Rules declare required lists. A missing list makes validation incomplete. The backend owns list storage and activation and must construct policy and trusted context independently of client input.

## Adding a rule

Implement `DqcRule`, bind it to the exact workbook check ID and version, cite its source row, declare workflows, stages, fields, lists, and trusted context, and add automated tests. Update generated analysis and coverage. Never apply an older rule to a newer check version without review.

## Integrations

React can use field and full-form functions for user feedback. Express or another backend must run the same registry again with authoritative context. Existing Zod and Yup schemas can map `errors` without discarding existing issues. Framework-specific adapters and expanded examples are Phase 4 work.

## Known limitations

- No individual DQC rule is implemented in Phase 1.
- The v1.16 workbook has 249 checks, while the supplied December 2026 draft PDFs describe v1.13 with 257 checks.
- Several standalone reference lists and representative payload/Pre-Check fixtures were not supplied.
- Automated classification requires human review.
- Local validation does not replace GLEIF Pre-Check.

See `docs/architecture.md`, `docs/security.md`, `docs/reference-list-management.md`, and `docs/integration-guide.md`.
