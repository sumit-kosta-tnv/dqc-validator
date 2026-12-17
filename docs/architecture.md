# Architecture

## Scope

The package supplies a framework-independent validation foundation plus a reviewed subset of exact GLEIF DQC check versions. Coverage is generated from the registry; checks without real logic and automated tests are never reported as implemented.

## Components

1. The check catalogue stores descriptive workbook metadata. It is data and cannot execute conditions.
2. The rule registry stores reviewed TypeScript rules and indexes them by check, workflow, stage, and field.
3. Reference-list snapshots are supplied by a consumer and copied into one immutable validation context.
4. Policies decide which finding severities block an operation. Policy must be constructed by the trusted backend for authoritative validation.
5. The engine evaluates applicable rules, catches execution failures, and returns serializable results.

The engine makes no database or network calls. A backend retrieves trusted published, historical, duplicate, and external data, then supplies it as context. A frontend may use the same pure rules for feedback, but is never an authorization or publication boundary.

## Canonical model

`DqcEntityRecord` contains stable LEI entity concepts rather than fields from one TNV application form. Optional values allow workflow-specific partial records. Rules decide applicability and completeness; the model does not pretend that every field is required in every workflow.

The supported workflows are registration, renewal, update, transfer-in, and bulk registration. Stages include draft, client submission, VRA, VLA, DQM, Pre-Check, issue, and CDF upload. These labels are configuration inputs, not claims that all workbook checks apply at every stage.

## Failure behavior

The engine fails closed. No matching rule, an invalid context, missing required reference data, missing external context, or a rule exception produces `complete: false` and `valid: false`. Unsupported checks are never reported as passing or not applicable.

Input inspection rejects cyclic structures, forbidden prototype-related keys, excessive depth, excessive keys, excessive strings, and unsupported object instances. Limits are bounded and configurable by the trusted caller.

## Distribution

The private bundle has no runtime dependency. Excel processing stays in development scripts and is excluded from package files. ESM, CommonJS, and TypeScript declarations are generated from explicit entry points.
