# Implementation Plan

## Completed foundation

The source catalogue, canonical model, registry, engine, result contracts, reference snapshots, build, tests, and CI foundation are present. The incoming branch also contains a reviewed rule subset. Reviewers should continue to approve:

1. The classifications in `check-analysis.md`, especially external-data, GLEIF-only, and unclear checks.
2. The canonical `DqcEntityRecord`, workflow, and stage names.
3. Every next rule group and its authoritative reference-list versions.
4. The conflict policy: v1.16 identifies checks; the December 2026 draft PDFs provide local policy where they do not conflict with v1.16.

## Next rule order

1. Required and format rules with no external dependency.
2. Country, region, postal-code, registration-authority, entity-ID, and legal-form rules after reference snapshots are approved.
3. Cross-field rules whose conditions are unambiguous.
4. Workflow policies for submission, review, Pre-Check, and issue.

Each rule must name an exact check ID/version and source row, define applicable workflows and stages, declare dependencies, and include positive, negative, boundary, unexpected-type, and missing-dependency tests. An older implementation must never be silently reused for a newer check version.

## Later phases

Phase 3 covers dates, entity status, relationships, trusted published/history comparisons, and transliteration only where source behavior is clear. Phase 4 adds optional framework adapters and complete application integration examples. Official GLEIF Pre-Check remains an external verification step.
