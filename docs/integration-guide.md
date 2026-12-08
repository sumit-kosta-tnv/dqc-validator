# Integration guide

Create one immutable `RuleRegistry` from reviewed rules. Construct a validation context for every request using server-owned workflow, stage, policy, time, reference lists, and trusted records. Call `validate` before the protected write. Return a service-unavailable response when `complete` is false and a validation response when `valid` is false.

Frontend code may call `validateField`, `validate`, and `getFieldRequirement` with the same non-secret rules for immediate feedback. The backend must repeat validation with authoritative context.

Phase 1 intentionally ships an empty default registry. Calls without a registry return incomplete and invalid. Framework-specific Zod and Yup adapters are planned for Phase 4; existing schemas can currently map returned findings without replacing their own errors.
