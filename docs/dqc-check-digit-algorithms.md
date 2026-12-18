# Check-digit algorithms (E-02, C000501)

GLEIF checks the check digits of register numbers for 48 registers, plus RA000092 for entities
created on or after 2016-01-01 (C000501 3.2.0 Consultation). GLEIF does not publish the
algorithms. This package holds the algorithms we have written. The CHECK_DIGIT_REGISTERS
reference list only chooses one of them by its ID.

## How it works

- `src/intake/checkDigits.ts` has a fixed registry: `{ CNPJ_MOD11 }`. Nothing else can run.
- CHECK_DIGIT_REGISTERS rows: `{ ra, algorithm, proven, fromCreationDate }`.
  - `algorithm` empty: no local check. The rule reports `NOT_APPLICABLE` with the reason
    "No local check-digit algorithm for RA…". It is never reported as a pass. GLEIF's Pre-Check
    still checks the number.
  - `algorithm` set to an ID that is not in the registry: refused when the list is staged. If such
    a row reaches the rule anyway, the rule is `NOT_EVALUATED` (configuration error).
  - `proven = "true"`: a wrong check digit is a HARD stop.
  - `proven = "false"`: a wrong check digit is a plain WARN. It needs no staff acknowledgement.
  - `proven = "true"` with an empty algorithm is refused when the list is staged.
  - `fromCreationDate`: the check applies only when the entity creation date (read in UTC) is on or
    after this date. A missing or unreadable creation date makes the rule `NOT_EVALUATED`.
- The rule runs only when ENTITY_ID_FORMAT (E-01) passes for the same number. A number that fails
  the format gets only the format finding.
- It runs for the registration authority, the validation authority and every other validation
  authority number.

## CNPJ_MOD11 (RA000681, Brazil)

- Accepts only ASCII letters, digits and the CNPJ separators `.` `/` `-`. The separators are removed
  and letters are put in capitals for the calculation. The stored value is never changed.
- Shape after that: 12 letters or digits, then 2 digits.
- Character value: character code minus 48 ("0" = 0, "9" = 9, "A" = 17, "Z" = 42).
- First digit weights: 5 4 3 2 9 8 7 6 5 4 3 2. Second digit weights: 6 5 4 3 2 9 8 7 6 5 4 3 2.
- Remainder r = sum mod 11. Digit = 0 when r < 2, else 11 − r.
- Verified on the three acceptance values: `11.222.333/0001-81` valid, `11.222.333/0001-82`
  invalid, `12.ABC.345/01DE-35` valid.

## Proof status

`CNPJ_MOD11` is **not proven**. The staged list proposal sets `proven = false`. Guidance E-02 says
it becomes proven once one Pre-Check file with an alphanumeric CNPJ passes at GLEIF. That has not
happened, and unit tests alone are not proof. Until then a wrong CNPJ check digit gives a warning,
not a hard stop. So acceptance criterion E-02 AC2 ("hard stop") is not met yet.

To mark it proven:

1. Run a GLEIF Pre-Check with at least one valid alphanumeric CNPJ and one valid numeric CNPJ.
2. Keep the Pre-Check result (file name, date, result) as evidence.
3. Stage a new CHECK_DIGIT_REGISTERS version with `proven = true` for RA000681, with the evidence
   in the version's source label.
4. A second person approves and activates it.

## Adding another algorithm

Only with all of these:

1. The register's own published documentation of the algorithm.
2. Unit tests from real numbers on GLEIF records of that register (public GLEIF data only).
3. A new package version with the function in the registry.
4. A new CHECK_DIGIT_REGISTERS version that names it, with `proven = false` until a Pre-Check passes.

Do not guess algorithms. Do not add algorithms only to raise coverage.
