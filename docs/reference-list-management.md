# Reference-list management

Consumers supply named `{ version, data }` snapshots. The package validates their outer structure, copies the arrays, records versions in results, and never mutates caller data. A rule must declare every required list; absence makes that check not evaluated and the overall result incomplete.

List-specific schemas, unique keys, supported-version ranges, and cross-list consistency must be added with the rules that use them. Phase 1 does not guess these shapes. The consuming backend owns upload authorization, persistence, activation, cache invalidation, access control, and construction of the authoritative snapshot.
