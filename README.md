# @tnvlei/dqc-validator

Framework-independent TypeScript infrastructure for shared GLEIF DQC validation in browser and Node.js applications.

## Current status

This worktree contains a subset of the DQC 3.6 workbook rules. Use the exact check/version coverage report to see available rules.

## Install and develop

```bash
npm install
npm run analyse:checks
npm run coverage:checks
npm run verify
npm run pack:check
```

The package is private and configured for restricted GitHub Packages distribution. It has no publish script and is not published automatically.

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

- The v1.16 workbook has 249 checks, while the supplied December 2026 draft PDFs describe v1.13 with 257 checks.
- Several standalone reference lists and representative payload/Pre-Check fixtures were not supplied.
- Automated classification requires human review.
- Local validation does not replace GLEIF Pre-Check.

See `docs/architecture.md`, `docs/security.md`, `docs/reference-list-management.md`, and `docs/integration-guide.md`.

### Workbook rules under development

Import `workbookRuleRegistry` from the root export to opt in to the implemented
workbook rules. Pass it as the third argument to `validate`, or use
`validateCheck(checkId, record, context, workbookRuleRegistry, checkVersion)`
to select a specific version. See [check coverage](docs/check-coverage.md)
for the available versions and outstanding work.

Supply CDF header values as `contentDate` and `contentOriginator`. For
relationship rules, provide the complete relevant record set in
`reportedRelationships`. Use an empty array if there are no relationships.
An omitted set leaves applicable relationship checks unevaluated. Consultation
findings from the new record rules default to warnings.

The existing postal rules remain partial pending exact reference-version
binding and full positive, negative, boundary, and country-coverage tests.
They should not be selected for enforcement.
