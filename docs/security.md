# Security

The core is deterministic and performs no network, database, filesystem, credential, or logging operation. Spreadsheet cells are treated only as data. The analysis script rejects formula cells in the check specification and never uses `eval`, `new Function`, or generated executable code.

Public inputs are bounded and inspected for unsafe object shapes and prototype-related property names. Rule exceptions fail closed as execution errors. Missing required dependencies cannot produce success. Batch size is bounded.

Consuming backends must construct policies, timestamps, reference snapshots, published records, and historical records from trusted sources. They must independently authenticate, authorize, validate, rate-limit, and audit protected operations. Client results and client-supplied policy or trusted context must never be accepted as authoritative.

The package does not replace official GLEIF Pre-Check. Phase 1 has no individual DQC rules and makes no compliance claim.

The published package has no runtime dependency. Development-only workbook tooling is excluded from the package. Full development audits may still report transitive advisories in Excel parsing tooling; analysis is limited to trusted, repository-controlled workbooks, formula cells are rejected, and this tooling must never be exposed as an upload service.
