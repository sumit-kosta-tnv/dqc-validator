# GLEIF DQC 3.6 Check Analysis

Generated from the unmodified v1.16 workbook. This report is analysis, not executable validation logic. Spreadsheet conditions were read as text and were never executed. Automated classification is an implementation triage that requires human approval before Phase 2.

## Source decision and conflicts

- The authoritative check catalogue for this package is `2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx`, containing 249 unique check/version rows.
- `DQC-v3.6-Requirements-v0.9.2-2026-12-01.pdf` and `DQC-v3.6-Implementation-Guidance-v0.9.1.pdf` are newer draft policy documents, but both describe Rulesetting v1.13 with 257 checks. They do not match the supplied v1.16 catalogue.
- The PDFs are used for local policy and architecture guidance. They do not override v1.16 check identities or conditions.
- No standalone DQC 3.5 workbook, ISO country/region list, Registration Authority list, Entity Legal Form list, sample application payloads, or sample GLEIF Pre-Check responses were supplied in this package. Several versioned lists are embedded in the v1.16 workbook.
- Some embedded reference-list versions are newer than those cited by the v1.13-based PDFs. Consumers must supply and identify the active list snapshot explicitly.

## Counts

### Tag

- Consultation: 44
- Report: 205

### Maturity

- EXCELLENT: 52
- EXPECTED: 78
- REQUIRED: 119

### Workbook category

- content: 74
- duplicate: 11
- field_deprecation: 3
- field_relation: 55
- format: 20
- mandatory_fields: 11
- optional_fields: 3
- record_relation: 53
- value_ranges: 19

### Phase 1 status

- EXTERNAL_DEPENDENCY: 174
- GLEIF_ONLY: 52
- PENDING: 23

## Classification limits

Classification is conservative and keyword-assisted. It does not translate spreadsheet prose into code. No check is marked implemented because Phase 1 contains no individual DQC rules and therefore no per-rule automated tests. Checks requiring trusted records, reference data, repository-wide comparison, or external corroboration are not suitable as browser-only security controls.

## C000020 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 7 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, names |
| Workbook category | format |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Legal name is plausible

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* lei:LegalName $PRESENT

* lei:LegalName NOT IN $CASE_INSENSITIVE(['NOT AVAILABLE', 'N.A.', 'N/A']) 

* lei:LegalName NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:LegalName is in ['n.a.', 'not available', 'n/a'] (case-insensitive) or consists only of punctuation characters

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:LegalName is different from ['n.a.', 'not available', 'n/a'] (case-insensitive) and includes at least one non-punctuation character

**Rationale**

One of LEI objectives is to enhance transparency in the global marketplace, therefore the legal name shall not be masked. Reference about the LEI: https://www.gleif.org/en/about-lei/introducing-the-legal-entity-identifier-lei

## C000066 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 8 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | format |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure LEI code is ISO 17442 compliant

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* lei:InitialRegistrationDate >= $DATETIME('2016-07-07T00:00:00+00:00')

**Condition**

* lei:LEI $ISO_17442_COMPLIANT

**Expected results**

NOT_APPLICABLE, if the LEI record has lei:InitialRegistrationDate before 2016-07-07 or if lei:RegistrationStatus is LAPSED, RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:InitialRegistrationDate after 2016-07-07 and lei:RegistrationStatus ISSUED, PENDING_TRANSFER or PENDING_ARCHIVAL and the LEI code is not ISO 17442 compliant, e.g. having non-valid check digit pairs ("00", "01", "99")

PASS, if lei:InitialRegistrationDate after 2016-07-07 and lei:RegistrationStatus ISSUED, PENDING_TRANSFER or PENDING_ARCHIVAL and the LEI code is ISO 17442 compliant

Note:  The date used in the precondition was selected as the date, when ISO explicitely described "00", "01" and "99" as not valid check digit pairs.

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.8 LEI Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

International Standard 17442 'Financial Services Legal entity identifier (LEI)', published by the International Standard Organization (https://www.iso.org/standard/78829.html)

## C000075 3.10.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 9 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, addresses, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region |
| Related checks | C000351, C000464 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure appropriate code in legal address region

**Precondition**

* lei:LegalAddress/lei:Region $PRESENT

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:LegalAddress/lei:Region IN $ISO_3166_2

**Expected results**

NOT_APPLICABLE, if lei:LegalAddress/lei:Region is not present or lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalAddress/lei:Region included and not a sub-division code from the ISO 3166-2 code list

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalAddress/lei:Region included and a sub-division code from the ISO 3166-2 code list

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.12 RegionCode Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000076 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 10 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, addresses, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000097, C000352 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure appropriate code in legal address country

**Precondition**

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:LegalAddress/lei:Country IN ['XK', $ISO_3166_1_ALPHA_2]

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalAddress/lei:Country included and not XK or an officially assigned country code from the ISO 3166-1 code list

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalAddress/lei:Country included and on the ISO 3166-1 country code list with status 'officially-assigned' (CSV file) or XK

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.4 CountryCode Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

GLEIF Accepted Legal Jurisdictions Code List (https://www.gleif.org/en/about-lei/code-lists/gleif-accepted-legal-jurisdictions-code-list)

## C000097 3.11.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 11 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate |
| Related checks | C000076 |
| Classification | Duplicate detection, Date validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure compliance with GLEIF Accepted Legal Jurisdictions Code List

**Precondition**

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:LegalJurisdiction IN $GLEIF_ACCEPTED_LEGAL_JURISDICTIONS

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction is not a code from the expected code list

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction is a code from the expected code list

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.3.1 Entity Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

GLEIF Accepted Legal Jurisdictions Code List (https://www.gleif.org/en/about-lei/code-lists/gleif-accepted-legal-jurisdictions-code-list)

## C000146 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 12 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, lifecycle |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Record has plausible renewal date

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

**Condition**

* lei:NextRenewalDate + $TIME_INTERVAL('1 D') >= leiFileHeader:ContentDate

* lei:NextRenewalDate <= leiFileHeader:ContentDate + $TIME_INTERVAL('1 Y', '60 D')

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED and either lei:NextRenewalDate is before leiFileHeader:ContentDate minus one day or lei:NextRenewalDate is after leiFileHeader:ContentDate plus one year and 60 days

PASS, if lei:RegistrationStatus ISSUED and lei:NextRenewalDate is between leiFileHeader:ContentDate minus one day and leiFileHeader:ContentDate plus one year plus 60 days

Note:  "one year" means 366 days in a leap year and 365 days in a non-leap year

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter 2.3. Life cycle (www.gleif.org)

## C000153 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 13 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | general, dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:LastUpdateDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Verify plausibility of dates for the record

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* leiFileHeader:ContentDate >= lei:LastUpdateDate

* lei:LastUpdateDate >= lei:InitialRegistrationDate

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:LastUpdateDate > leiFileHeader:ContentDate or lei:InitialRegistrationDate > lei:LastUpdateDate

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:InitialRegistrationDate <= lei:LastUpdateDate and lei:LastUpdateDate <= leiFileHeader:ContentDate

Note:  This Check considers milliseconds when comparing dates

**Rationale**

ROC Policy 'LEI Data File Format 1.0' Chapter '3.3.2 Registration Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000154 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 14 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | general, dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Appropriate setting of next renewal date of the record

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* lei:NextRenewalDate > lei:InitialRegistrationDate

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:NextRenewalDate is equal to or before lei:InitialRegistrationDate

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:NextRenewalDate is after lei:InitialRegistrationDate

**Rationale**

LEI Lifecycle introduced by ROC Policy 'LEI Data File Format 1.0' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

State Transition and Validation Rules for Common Data File formats Chapter 2.3. Life cycle (www.gleif.org)

## C000173 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 15 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | successor |
| Workbook category | optional_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000182, C000298, C000337, C000395 |
| Classification | Duplicate detection, Relationship validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure DUPLICATE records have at least one successor LEI

**Precondition**

* lei:RegistrationStatus IN ['DUPLICATE']

**Condition**

* lei:SuccessorLEI $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or ANNULLED

FAIL, if lei:RegistrationStatus DUPLICATE and lei:SuccessorEntity container not included or no lei:SuccessorLEI provided

PASS, if lei:RegistrationStatus DUPLICATE and lei:SuccessorEntity container included and at least one lei:SuccessorLEI provided

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.3.1 Entity Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

## C000180 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 16 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | unique |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:Originator, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid uniqueness violations outside of transfers

**Precondition**

* $COUNT(lei:LEI) > 1

**Condition**

* $COUNT(lei:LEI) == 2

* FOR lei:LEI:

    * leiFileHeader:Originator $UNIQUE 

* IF RUT lei:RegistrationStatus IN ['PENDING_ARCHIVAL']:

    * $REFERRED_RECORD lei:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* IF RUT lei:RegistrationStatus NOT IN ['PENDING_ARCHIVAL']: 

    * $REFERRED_RECORD lei:RegistrationStatus IN ['PENDING_ARCHIVAL']

* RUT lei:RegistrationStatus NOT IN ['PENDING_TRANSFER']

**Expected results**

NOT_APPLICABLE, if there is no other record with the same lei:LEI

FAIL, if two records with the same lei:LEI exist from the same leiFileHeader:Originator or if two records from different leiFileHeader:Originator exist and lei:RegistrationStatus combination of both is not allowed by the transfer protocol or if there are more than two records with the same lei:LEI

PASS, if two records with the same lei:LEI exist from different leiFileHeader:Originator and the lei:RegistrationStatus combination of both is allowed by the transfer protocol

Note:  Allowed combinations from SendingLOU perspective: While RUT is PENDING_ARCHIVAL, the ReceivingLOU's record can be ISSUED, LAPSED, RETIRED, DUPLICATE or ANNULLED. Allowed combination from ReceivingLOU perspective: RUT can only be ISSUED, LAPSED, RETIRED, DUPLICATE, ANNULLED, once the SendingLOU's record is PENDING_ARCHIVAL.

**Rationale**

Uniqueness principle introduced by ROC policy 'Principles to be observed by Pre-LOUs that wish to integrate into the Interim Global Legal Entity Identifier System (GLEIS)' (https://www.leiroc.org/publications/gls/lou_20130727.pdf)

Transient states introduced by ROC policy 'LEI Data File Format 1.0' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000182 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 17 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | successor |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000173, C000298, C000337, C000395 |
| Classification | Duplicate detection, Relationship validation, Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Validate SuccessorLEI

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

* FOR lei:SuccessorLEI:

    * lei:SuccessorLEI $PRESENT

**Condition**

* lei:SuccessorLEI $VALID

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED or lei:SuccessorLEI not included

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:SuccessorLEI included but not found in Global LEI Repository

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:SuccessorLEI included and found in Global LEI Repository

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.3.1 Entity Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

## C000232 3.9.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 18 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ManagingLOU |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure record is managed by an accredited LEI Issuer

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* lei:ManagingLOU $LEI_ISSUER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:ManagingLOU is not the LEI code of an accredited LOU

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE and lei:ManagingLOU is the LEI code of an accredited LOU

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.3.2 Registration Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000237 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 19 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | general, lifecycle |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus |
| Related checks | C000240, C000326 |
| Classification | Duplicate detection, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure correct registration statuses for active entities

**Precondition**

* lei:EntityStatus IN ['ACTIVE']

**Condition**

* lei:RegistrationStatus $MUTABLE

**Expected results**

NOT_APPLICABLE, if lei:EntityStatus is INACTIVE or NULL

FAIL, if lei:EntityStatus is ACTIVE and lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

PASS, if lei:EntityStatus is ACTIVE and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.5.7 RegistrationStatusEnum Code List' and Appendix 10: 'LEI Record Transition Diagram' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

State Transition Rules for Common Data File formats chapter '3.24. Entity Status (updated in LEI-CDF 3.0)' (www.gleif.org)

## C000239 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 20 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:Originator, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ManagingLOU |
| Related checks | None supplied |
| Classification | CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Check ManagingLOU equals Originator of the file

**Precondition**

Not supplied.

**Condition**

* lei:ManagingLOU $EQUALS leiFileHeader:Originator

**Expected results**

this Check is never NOT_APPLICABLE, that means it is applicable for all LEIs

FAIL, if leiFileHeader:Originator and lei:ManagingLOU are not the same

PASS, if leiFileHeader:Originator and lei:ManagingLOU are the same

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.1 LEI File Header' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000240 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 21 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | le_events |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus |
| Related checks | C000237, C000326 |
| Classification | Duplicate detection, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Inactive entities have correct registration status

**Precondition**

* lei:RegistrationStatus NOT IN ['PENDING_TRANSFER','PENDING_ARCHIVAL']

* lei:EntityStatus IN ['INACTIVE']

**Condition**

* lei:RegistrationStatus IN ['RETIRED']

**Expected results**

NOT_APPLICABLE, if lei:EntityStatus ACTIVE or NULL or if lei:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if lei:EntityStatus INACTIVE and lei:RegistrationStatus ISSUED, LAPSED, ANNULLED or DUPLICATE

PASS, if lei:EntityStatus INACTIVE and lei:RegistrationStatus RETIRED

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.5.7 RegistrationStatusEnum Code List' and Appendix 10: 'LEI Record Transition Diagram' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

State Transition Rules for Common Data File formats chapter '3.24. Entity Status (updated in LEI-CDF 3.0)' (gleif.org)

## C000243 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 22 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000291 |
| Classification | Relationship validation, Date validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ultimate parent has correct relationship information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH: 

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

**Condition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionReason IN ['NATURAL_PERSONS', 'NON_CONSOLIDATING', 'NO_KNOWN_PERSON']

    * repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionReason IN ['NATURAL_PERSONS', 'NON_CONSOLIDATING', 'NO_KNOWN_PERSON']

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not ISSUED or LEI record has no ultimate children (lei:LEI does not appear as rr:EndNode/rr:NodeID in any relationship record with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED)

FAIL, if lei:RegistrationStatus ISSUED and LEI record has ultimate children and at least one of the following for direct or ultimate parent:
    - a relationship record with rr:RegistrationStatus PUBLISHED
    - an exception with repex:ExceptionReason other than NON_CONSOLIDATING, NO_KNOWN_PERSON or NATURAL_PERSONS
    - more than one exception per parent
    - no relationship information at all

PASS, if lei:RegistrationStatus ISSUED and LEI record has ultimate children and has exactly one exception for direct and ultimate parent each with repex:ExceptionReason NON_CONSOLIDATING, NO_KNOWN_PERSON or NATURAL_PERSONS

Note:  This check considers all published relationship and exception records regardless of the originator.

## Related Checks
- C000291

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000244 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 23 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000245 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Reporting exceptions are distinct and without concurrent relationship records

**Precondition**

* $COUNT($REPORTED_EXCEPTIONS) > 0

**Condition**

* FOR $REPORTED_EXCEPTIONS:

    * repex:ExceptionCategory $UNIQUE

    * IF repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']:

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

            * rr:RegistrationStatus IN ['PUBLISHED','LAPSED']:

            * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * IF repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

            * rr:RegistrationStatus IN ['PUBLISHED','LAPSED']:

            * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

**Expected results**

NOT_APPLICABLE, if no Reporting Exceptions are included

FAIL, if multiple Reporting Exceptions of the same repex:ExceptionCategory are included or if a relationship record with a corresponding rr:RelationshipType (direct / ultimate parent) and rr:RegistrationStatus PUBLISHED or LAPSED is included

PASS, if all Reporting Exceptions are unique per repex:ExceptionCategory and all relationship records of the corresponding rr:RelationshipType (if any) have rr:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf) 

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000245 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 24 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | general, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory |
| Related checks | C000244, C000470, C000471 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Provide complete, distinct parent information for non-branches

**Precondition**

* lei:EntityCategory NOT IN ['BRANCH']

* lei:RegistrationStatus IN ['ISSUED']

**Condition**

* FOR $REPORTED_DIRECT_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1 

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH: 

            * rr:RegistrationStatus IN ['PUBLISHED']

    * OR 

        * $COUNT($REPORTED_EXCEPTIONS) == 0

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

            * rr:RegistrationStatus IN ['PUBLISHED']



* FOR $REPORTED_ULTIMATE_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH: 

            * rr:RegistrationStatus IN ['PUBLISHED']

    * OR

        * $COUNT($REPORTED_EXCEPTIONS) == 0

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

            * rr:RegistrationStatus IN ['PUBLISHED']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory BRANCH or if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:EntityCategory not BRANCH and lei:RegistrationStatus ISSUED and no direct/ultimate parent information is reported (either Reporting Exceptions or relationship record with rr:RegistrationStatus PUBLISHED) or if more than one such reporting occurs

PASS, if lei:EntityCategory not BRANCH and lei:RegistrationStatus ISSUED and exactly one direct and one ultimate parent information is reported (either Reporting Exception or relationship record with rr:RegistrationStatus PUBLISHED)

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000247 3.2.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 25 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Published relationships point to an appropriate parent

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS WITH:

    * lei:LEI NOT $EQUALS rr:EndNode/rr:NodeID: 

        * rr:EndNode/rr:NodeID $VALID  

        * lei:RegistrationStatus $MUTABLE

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS WITH:

    * lei:LEI $EQUALS rr:EndNode/rr:NodeID:

        * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RegistrationStatus PUBLISHED is included

FAIL, if for any relationship with rr:RegistrationStatus PUBLISHED and lei:LEI different to rr:EndNode/rr:NodeID, the LEI record matching rr:EndNode/rr:NodeID does not exist in the Global LEI Repository or has lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED, or if for any relationship with rr:RegistrationStatus PUBLISHED and with lei:LEI equals rr:EndNode/rr:NodeID, rr:RelationshipType is not IS_FUND-MANAGED_BY

PASS, if for all relationships with rr:RegistrationStatus PUBLISHED and with lei:LEI different to rr:EndNode/rr:NodeID, the LEI record exists in the Global LEI Repository and is matching rr:EndNode/rr:NodeID has lei:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL, or if all relationships with rr:RegistrationStatus PUBLISHED and with lei:LEI equals rr:EndNode/rr:NodeID, rr:RelationshipType is IS_FUND-MANAGED_BY

**Rationale**

ROC policy 'Collecting data on direct and ultimate parents of legal entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

ROC policy 'Fund Relationships in the GLEIS and Guidelines on the registration of funds' (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

## C000250 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 26 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ValidationDocuments, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ValidationReference, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ValidationSources |
| Related checks | None supplied |
| Classification | Relationship validation, External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Validation reference is provided for public regulatory filings

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:ValidationDocuments IN ['REGULATORY_FILING']

    * rr:ValidationSources IN ['FULLY_CORROBORATED', 'PARTIALLY_CORROBORATED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:ValidationReference $PRESENT

**Expected results**

NOT_APPLICABLE, if no Relationship Record with rr:ValidationDocuments REGULATORY_FILING and rr:ValidationSources FULLY_CORROBORATED or PARTIALLY_CORROBORATED included

FAIL, if at least one Relationship Record with rr:ValidationDocuments REGULATORY_FILING and rr:ValidationSources FULLY_CORROBORATED or PARTIALLY_CORROBORATED included and rr:ValidationReference not included

PASS, if at least one Relationship Record with rr:ValidationDocuments REGULATORY_FILING and rr:ValidationSources FULLY_CORROBORATED or PARTIALLY_CORROBORATED included and rr:ValidationReference included

**Rationale**

Introduced by ROC policy 'Collecting data on direct and ultimate parents of legal entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf) 

State Transition and Validation Rules for Common Data File formats chapter '3.61 Validation Documents' (www.gleif.org)

## C000252 3.2.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 27 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, level2 |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:EndDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType |
| Related checks | C000255, C000260, C000266 |
| Classification | Relationship validation, Date validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure correct period dates of retired relationships

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['RETIRED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT(rr:RelationshipPeriod) > 0 WITH:

        * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

        * rr:StartDate $PRESENT

        * rr:EndDate $PRESENT

    * IF rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY','IS_ULTIMATELY_CONSOLIDATED_BY']: 

        * $COUNT(rr:RelationshipPeriod) > 0 WITH:

            * rr:PeriodType IN ['ACCOUNTING_PERIOD']

    * IF $COUNT(rr:RelationshipPeriod) > 0 WITH rr:PeriodType IN ['ACCOUNTING_PERIOD']:

        * FOR ALL-APPLICABLE rr:RelationshipPeriod:

            * rr:StartDate $PRESENT

            * rr:EndDate $PRESENT

**Expected results**

NOT_APPLICABLE, if LEI has no RETIRED relationships

FAIL, if any RETIRED relationship does not include a RELATIONSHIP_PERIOD and for rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY also an ACCOUNTING_PERIOD or if any included RELATIONSHIP_PERIOD or ACCOUNTING_PERIOD does not have a StartDate and an EndDate

PASS, if all applicable RETIRED relationships include a RELATIONSHIP_PERIOD and for rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY also an ACCOUNTING_PERIOD and if all included RELATIONSHIP_PERIOD and ACCOUNTING_PERIOD have a StartDate and an EndDate

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter 3.51. Relationship Periods (www.gleif.org)

## C000253 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 28 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, le_events, level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000254, C000256, C000261 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Relationship status is correct when parent record is inactive

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['DUPLICATE', 'ANNULLED', 'PENDING_ARCHIVAL', 'PENDING_TRANSFER'] 

    * $END_NODE_RECORD lei:RegistrationStatus IN ['RETIRED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RelationshipStatus IN ['INACTIVE']

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED has a parent record with lei:RegistrationStatus RETIRED

FAIL, if any relationship record with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED is included where the parent record has lei:RegistrationStatus RETIRED and the rr:RelationshipStatus is ACTIVE or NULL

PASS, if all relationship records with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED where the parent record has lei:RegistrationStatus RETIRED have rr:RelationshipStatus INACTIVE

**Rationale**

State Transition and Validation Rules for Common Data File formats '3.52. Relationship Status' (www.gleif.org)

## C000254 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 29 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, le_events, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | C000253, C000256, C000261, C000407 |
| Classification | Duplicate detection, Relationship validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure relationship status is correct when child record is inactive

**Precondition**

* lei:RegistrationStatus IN ['RETIRED']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['DUPLICATE', 'ANNULLED']

**Condition**

* rr:RelationshipStatus IN ['INACTIVE']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or if all reported relationships have rr:RegistrationStatus DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus RETIRED and any relationship has rr:RelationshipStatus ACTIVE or NULL

PASS, if lei:RegistrationStatus RETIRED and all applicable relationships have rr:RelationshipStatus INACTIVE

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.52. Relationship Status' (www.gleif.org)

## C000255 3.2.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 30 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | level2, dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:EndDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000252, C000266, C000260 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify plausibility of relationship period dates

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED', 'RETIRED'] 

    * rr:RelationshipPeriod/rr:StartDate $PRESENT 

    * rr:RelationshipPeriod/rr:EndDate $PRESENT

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RelationshipPeriod/rr:StartDate $DATE_PART < rr:RelationshipPeriod/rr:EndDate $DATE_PART

**Expected results**

NOT_APPLICABLE, if there are only relationships with rr:RegistrationStatus DUPLICATE, ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL present or rr:RelationshipPeriod/rr:StartDate is missing or rr:RelationshipPeriod/rr:EndDate is missing

FAIL, if at least one relationship with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED and at least one relatiship period with rr:RelationshipPeriod/rr:StartDate and rr:RelationshipPeriod/rr:EndDate is reported and the date part of rr:RelationshipPeriod/rr:StartDate is equal to or after the date part of rr:RelationshipPeriod/rr:EndDate

PASS, if at least one relationship with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED and for all applicable relatiship periods that report rr:RelationshipPeriod/rr:StartDate and rr:RelationshipPeriod/rr:EndDate the date part of rr:RelationshipPeriod/rr:StartDate is before the date part of rr:RelationshipPeriod/rr:EndDate

**Rationale**

GLEIF State Transition and Validation Rules for Common Data File formats Chapter '3.51. Relationship Periods' (www.gleif.org)

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

## C000256 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 31 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, le_events |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | C000253, C000254, C000261, C000274, C000326, C000331 |
| Classification | Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure valid connection between relationship and registration statuses

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['INACTIVE']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RegistrationStatus IN ['RETIRED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Expected results**

NOT_APPLICABLE, if no relationship records with rr:RelationshipStatus INACTIVE are included

FAIL, if any relationship record with rr:RelationshipStatus INACTIVE and rr:RegistrationStatus PUBLISHED or LAPSED is included

PASS, if all relationship records with rr:RelationshipStatus INACTIVE have rr:RegistrationStatus RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.13.22. Legal Entity Event Effects on parent and child relationships' (www.gleif.org)

State Transition and Validation Rules for Common Data File formats Chapter '4.18. LEI Record Set update Transfer' (www.gleif.org)

## C000257 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 32 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | general, addresses |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode |
| Related checks | C000258 |
| Classification | Duplicate detection, Reference-list validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid redundancy in legal address and addresses in alternative languages

**Precondition**

* lei:OtherAddress/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS']

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddress:

    * lei:OtherAddress/@xml:lang $PRESENT 

    * lei:OtherAddress/@xml:lang NOT $EQUALS lei:LegalAddress/@xml:lang

    * lei:OtherAddress/@xml:lang $UNIQUE

    * lei:OtherAddress NOT $EQUALS_NORMALIZED lei:LegalAddress

    * FOR FIELD IN [lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:AddressNumber, lei:AddressNumberWithinBuilding, lei:MailRouting, lei:City, lei:PostalCode]: 

        * lei:OtherAddress $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS included

FAIL, if at least one lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS included and if lei:OtherAddress/@xml:lang not included, empty string or same as lei:LegalAddress/@xml:lang or /@xml:lang of another lei:OtherAddress with the same /@type or if all elements in lei:OtherAddress are identical to the elements in lei:LegalAddress or any other lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS

PASS, if all lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS included provide /@xml:lang tags different from lei:LegalAddress/@xml:lang and all /@xml:lang of other lei:OtherAddress with the same /@type and if at least one element in lei:OtherAddress is not the same in lei:LegalAddress and all other lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS

Note:  Address elements that are normalized (remove punctuation and space, case-insensitive) and compared: FirstAddressLine, AdditionalAddressLines, AddressNumber, AddressNumberWithinBuilding, MailRouting, City, PostalCode. If an element is present in one address but not in the other, it will count as different and pass the NOT $EQUALS_NORMALIZED conditions.

## Related Checks
- C000258

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.9. Language, translation and transliteration' (www.gleif.org)

## C000258 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 33 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | general, addresses |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode |
| Related checks | C000257 |
| Classification | Duplicate detection, Reference-list validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid redundancy in headquarters address and addresses in alternative languages

**Precondition**

* lei:OtherAddress/@type IN ['ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS']

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddress:

    * lei:OtherAddress/@xml:lang $PRESENT 

    * lei:OtherAddress/@xml:lang NOT $EQUALS lei:HeadquartersAddress/@xml:lang 

    * lei:OtherAddress NOT $EQUALS_NORMALIZED lei:HeadquartersAddress 

    * FOR FIELD IN [lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:AddressNumber, lei:AddressNumberWithinBuilding, lei:MailRouting, lei:City, lei:PostalCode]: 

        * lei:OtherAddress $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS included

FAIL, if at least one lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS included and if lei:OtherAddress/@xml:lang not included, empty string or same as lei:HeadquartersAddress/@xml:lang or /@xml:lang of another lei:OtherAddress with the same /@type or if all elements in lei:OtherAddress are identical to the elements in lei:HeadquartersAddress or any other lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS

PASS, if all lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS included provide /@xml:lang tags different from lei:HeadquartersAddress/@xml:lang and all /@xml:lang of other lei:OtherAddress with the same /@type and if at least one element in lei:OtherAddress is not the same in lei:HeadquartersAddress and all other lei:OtherAddress with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_HEADQUARTERS_ADDRESS

Note:  Address elements that are normalized (remove punctuation and space, case-insensitive) and compared: FirstAddressLine, AdditionalAddressLines, AddressNumber, AddressNumberWithinBuilding, MailRouting, City, PostalCode. If an element is present in one address but not in the other, it will count as different and pass the NOT $EQUALS_NORMALIZED conditions.

## Related Checks
- C000257

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.9. Language, translation and transliteration' (www.gleif.org)

## C000259 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 34 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, corroboration |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000303, C000302 |
| Classification | External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No validation information is provided for self-supplied entities

**Precondition**

* lei:ValidationAuthority $PRESENT

* lei:ValidationSources $PRESENT

* lei:ValidationSources IN ['ENTITY_SUPPLIED_ONLY']

* lei:ValidationAuthorityID NOT IN ['RA888888', 'RA000413', 'RA001124']

**Condition**

* lei:ValidationAuthorityID IN ['RA999999']

* lei:ValidationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthorityID is RA888888, RA000413 or RA001124 or if lei:ValidationSources is not present or if lei:ValidationAuthority is not present

FAIL, if lei:ValidationSources is present, lei:ValidationSources is ENTITY_SUPPLIED_ONLY, lei:ValidationAuthority container is included, lei:ValidationAuthorityID is not RA888888, RA000413 or RA001124 and if lei:ValidationAuthorityEntityID is included or lei:ValidationAuthorityID is not RA999999

PASS, if lei:ValidationSources is present, lei:ValidationSources is ENTITY_SUPPLIED_ONLY, lei:ValidationAuthority container is included, lei:ValidationAuthorityID is not RA888888, RA000413 or RA001124 and lei:ValidationAuthorityEntityID is not included and lei:ValidationAuthorityID is RA999999

**Rationale**

GLEIF Registration Authorities Code List (https://www.gleif.org/en/about-lei/code-lists/gleif-registration-authorities-list)

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

## C000260 3.2.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 35 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate |
| Related checks | C000252, C000255, C000266 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure complete relationship periods with start date for active entities

**Precondition**

* lei:EntityStatus IN ['ACTIVE']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE','PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT(rr:RelationshipPeriod) >= 1 WITH:

        * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

        * rr:StartDate $PRESENT

    * IF rr:ValidationDocuments IN ['REGULATORY_FILING']:

        * $COUNT(rr:RelationshipPeriod) > 0 WITH:

            * rr:PeriodType IN ['DOCUMENT_FILING_PERIOD']

            * rr:StartDate $PRESENT

    * IF rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']: 

        * $COUNT(rr:RelationshipPeriod) > 0 WITH:

            * rr:PeriodType IN ['ACCOUNTING_PERIOD']

            * rr:StartDate $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:EntityStatus INACTIVE or if no relationship records with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED included

FAIL, if lei:EntityStatus ACTIVE and any included relationship record with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED does not have a RELATIONSHIP_PERIOD with start date and for rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY also an ACCOUNTING_PERIOD with start date and for rr:ValidationDocuments REGULATORY_FILING also a REGULATORY_FILING_PERIOD with start date

PASS, if lei:EntityStatus ACTIVE and all included relationship records with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED have a RELATIONSHIP_PERIOD with start date and for rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY also an ACCOUNTING_PERIOD with start date and for rr:ValidationDocuments REGULATORY_FILING also a REGULATORY_FILING_PERIOD with start date

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000261 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 36 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure relationship's registration status is correct when child record lapses

**Precondition**

* lei:RegistrationStatus IN ['LAPSED']

* $COUNT($REPORTED_RELATIONSHIPS) > 0

**Condition**

* FOR $REPORTED_RELATIONSHIPS:

    * EITHER

        * rr:RegistrationStatus IN ['LAPSED'] 

    * OR 

        * rr:RegistrationStatus $IMMUTABLE

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if no relationship records are included

FAIL, if lei:RegistrationStatus LAPSED and any relationship record has rr:RegistrationStatus PUBLISHED, PENDING_TRANSFER or PENDING_ARCHIVAL

PASS, if lei:RegistrationStatus LAPSED and all relationship records have rr:RegistrationStatus LAPSED, RETIRED, DUPLICATE or ANNULLED

**Rationale**

GLEIF State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000262 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 37 |
| Tag | Report |
| Criterion | CURRENCY |
| Subject area | level2, lifecycle |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Assert record and relationships share renewal cycle

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['ACTIVE']

    * rr:RegistrationStatus $MUTABLE

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:NextRenewalDate $PRESENT 

    * EITHER

        * rr:NextRenewalDate - lei:NextRenewalDate <= $TIME_INTERVAL('24 H')

    * OR

        * lei:NextRenewalDate - rr:NextRenewalDate <= $TIME_INTERVAL('24 H')

**Expected results**

NOT_APPLICABLE, if no relationship records are included or if all relationship records have either rr:RelationshipStatus INACTIVE, NULL or rr:RegistrationStatus RETIRED, DUPLICATE or ANNULLED

FAIL, if rr:RelationshipStatus ACTIVE and rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and rr:NextRenewalDate is not included or the absolute difference between lei:NextRenewalDate and rr:NextRenewalDate is larger than 24 hours

PASS, if rr:RelationshipStatus ACTIVE and rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and rr:NextRenewalDate is included and the absolute difference between lei:NextRenewalDate and rr:NextRenewalDate is less than or equal to 24 hours

Note:  All dates and times are converted to UTC prior to comparison

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000263 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 38 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ManagingLOU, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ManagingLOU |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure child LEI and relationship records are managed by the same LEI issuer

**Precondition**

* lei:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * lei:ManagingLOU $EQUALS rr:ManagingLOU

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL or if no relationship records are included or if all included relationship records have rr:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, RETIRED, DUPLICATE or ANNULLED and any relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, RETIRED, DUPLICATE or ANNULLED included has rr:ManagingLOU different from lei:ManagingLOU

PASS, if lei:RegistrationStatus ISSUED, LAPSED, RETIRED, DUPLICATE or ANNULLED and all relationship records with rr:RegistrationStatus PUBLISHED, LAPSED, RETIRED, DUPLICATE or ANNULLED included have rr:ManagingLOU same as lei:ManagingLOU

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000264 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 39 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000265 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure relationship's registration status is correct when child record is invalid

**Precondition**

* lei:RegistrationStatus IN ['DUPLICATE', 'ANNULLED']

**Condition**

* rr:RegistrationStatus IN ['ANNULLED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or if no relationship records are included

FAIL, if lei:RegistrationStatus DUPLICATE or ANNULLED and any relationship record has rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE

PASS, if lei:RegistrationStatus DUPLICATE or ANNULLED and all relationship records have rr:RegistrationStatus ANNULLED

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000265 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 40 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, le_events, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000264 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure relationship's registration status is correct when parent record is invalid

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * $END_NODE_RECORD lei:RegistrationStatus IN ['DUPLICATE', 'ANNULLED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RegistrationStatus IN ['ANNULLED']

**Expected results**

NOT_APPLICABLE, if no relationship records is included where the parent LEI record has lei:RegistrationStatus DUPLICATE or ANNULLED

FAIL, if any relationship record where the parent LEI record has lei:RegistrationStatus DUPLICATE or ANNULLED has rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED or DUPLICATE

PASS, if all relationship records where the parent LEI record has lei:RegistrationStatus DUPLICATE or ANNULLED have rr:RegistrationStatus ANNULLED

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '4.19 Registration errors Exclusivity Violation (duplication)' & '4.21 Registration error Eligibility Violation (invalid LEI issuance)' (www.gleif.org)

## C000266 3.3.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 41 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | level2 |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ValidationDocuments, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType |
| Related checks | C000252, C000255, C000260 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Provide appropriate periods for relationships

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT(rr:RelationshipPeriod) >= 1  WITH: 

        * rr:PeriodType IN ['RELATIONSHIP_PERIOD'] 

    * IF rr:ValidationDocuments IN ['REGULATORY_FILING']: 

        * $COUNT(rr:RelationshipPeriod) >= 1 WITH: 

            * rr:PeriodType IN ['DOCUMENT_FILING_PERIOD']

    * IF rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']:

        * $COUNT(rr:RelationshipPeriod) == 1 WITH: 

            * rr:PeriodType IN ['ACCOUNTING_PERIOD']

    * IF rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']:

        * $COUNT(rr:RelationshipPeriod) <= 1 WITH: 

            * rr:PeriodType IN ['ACCOUNTING_PERIOD']

**Expected results**

NOT_APPLICABLE, if LEI has no relationships with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED

FAIL, if any relationship with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED does not include a rr:RelationshipPeriod with rr:PeriodType RELATIONSHIP_PERIOD or does not include exactly one rr:RelationshipPeriod with rr:PeriodType ACCOUNTING_PERIOD if rr:RelationshipType is IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY or includes more than one rr:RelationshipPeriod with rr:RelationshipType ACCOUNTING_PERIOD if rr:RelationshipType is IS_INTERNATIONAL_BRANCH_OF or does not include a rr:RelationshipPeriod with rr:PeriodType DOCUMENT_FILING_PERIOD if rr:ValidationDocuments is REGULATORY_FILING

PASS, if all relationships with rr:RegistrationStatus PUBLISHED, LAPSED or RETIRED include a rr:RelationshipPeriod with rr:PeriodType RELATIONSHIP_PERIOD and include exactly one rr:RelationshipPeriod with rr:PeriodType ACCOUNTING_PERIOD if rr:RelationshipType is IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and include not more than one rr:RelationshipPeriod with rr:RelationshipType ACCOUNTING_PERIOD if rr:RelationshipType is IS_INTERNATIONAL_BRANCH_OF and include a rr:RelationshipPeriod with rr:PeriodType DOCUMENT_FILING_PERIOD if rr:ValidationDocuments is REGULATORY_FILING

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.1.2. Legal Entity relationship information (Level 2 data `Who owns whom`)' (www.gleif.org)

## C000270 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 42 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2, state_transition |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000498 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure correct transfer statuses for relationship records

**Precondition**

* lei:RegistrationStatus IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* $COUNT($REPORTED_RELATIONSHIPS) > 0

**Condition**

* FOR $REPORTED_RELATIONSHIPS:

    * rr:RegistrationStatus $EQUALS lei:RegistrationStatus

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, DUPLICATE or ANNULLED or if no relationship record is present

FAIL, if lei:RegistrationStatus is PENDING_TRANSFER or PENDING_ARCHIVAL and at least one relationship record with rr:RegistrationStatus not identical to lei:RegistrationStatus is included

PASS, if lei:RegistrationStatus is PENDING_TRANSFER or PENDING_ARCHIVAL and for all relationship records rr:RegistrationStatus equals lei:RegistrationStatus

**Rationale**

State Transition and Validation Rules for Common Data File formats chapter '4.19 LEI Record Set update – Transfer' (www.gleif.org)

## C000271 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 43 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | names |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type |
| Related checks | C000272 (Deprecated), C000445, C000466, C000467 |
| Classification | Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure trading names are unique

**Precondition**

* COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityName/@type IN ['TRADING_OR_OPERATING_NAME']

**Condition**

* FOR ALL-APPLICABLE lei:OtherEntityName:

    * lei:OtherEntityName NOT $EQUALS lei:LegalName 

    * lei:OtherEntityName $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:OtherEntityName with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME is included

FAIL, if any pair of lei:LegalName and lei:OtherEntityNames with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME is exactly the same (exact string match, no normalization)

PASS, if no pair of lei:LegalName and lei:OtherEntityNames with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME is exactly the same (exact string match, no normalization)

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000273 3.0.4

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 44 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID |
| Related checks | None supplied |
| Classification | Duplicate detection, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Avoid duplication of validation authority

**Precondition**

* lei:OtherValidationAuthorities $PRESENT

* lei:ValidationAuthority/lei:ValidationAuthorityID NOT IN ['RA000466', 'RA000585', 'RA000586', 'RA000587', 'RA000754']

**Condition**

* lei:ValidationAuthority $PRESENT

* IF EntityCategory NOT IN ['SOLE_PROPRIETOR']:

    * FOR lei:OtherValidationAuthority:

        * lei:OtherValidationAuthority/lei:ValidationAuthorityID NOT $EQUALS lei:ValidationAuthority/lei:ValidationAuthorityID

* IF EntityCategory IN ['SOLE_PROPRIETOR']:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $UNIQUE

    * FOR lei:OtherValidationAuthority:

        * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT $EQUALS lei:ValidationAuthority/lei:ValidationAuthorityEntityID

**Expected results**

NOT_APPLICABLE, if lei:OtherValidationAuthorities not included or if lei:ValidationAuthority/lei:ValidationAuthorityID is RA000466, RA000585, RA000586, RA000587 or RA000754

FAIL, if lei:OtherValidationAuthorities included and not RA000466, RA000585, RA000586, RA000587 or RA000754 and if any lei:OtherValidationAuthority/lei:ValidationAuthorityID is the same as lei:ValidationAuthority/lei:ValidationAuthorityID if lei:EntityCategory is not SOLE_PROPRIETOR or if lei:EntityCategory is SOLE_PROPRIETOR and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is not unique or one of lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is the same as lei:ValidationAuthority/lei:ValidationAuthorityEntityID

PASS, if lei:OtherValidationAuthorities included and not RA000466, RA000585, RA000586, RA000587 or RA000754 and if all lei:OtherValidationAuthority/lei:ValidationAuthorityID are different from lei:ValidationAuthority/lei:ValidationAuthorityID if lei:EntityCategory is not SOLE_PROPRIETOR and if lei:EntityCategory is SOLE_PROPRIETOR and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is unique and none of lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is the same as lei:ValidationAuthority/lei:ValidationAuthorityEntityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

## C000274 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 45 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | C000256, C000326 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Valid connection between relationship and registration statuses

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['ACTIVE']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RegistrationStatus $MUTABLE

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RelationshipStatus ACTIVE is included

FAIL, if any ACTIVE relationship record has rr:RegistrationStatus RETIRED, DUPLICATE or ANNULLED

PASS, if all ACTIVE relationship records have rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.1.2. Legal Entity relationship information (Level 2 data `Who owns whom`)' (www.gleif.org)

## C000275 3.8.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 46 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | general, code_lists |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000299 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure RA code corresponds to legal jurisdiction

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthority $PRESENT

* lei:RegistrationAuthorityID IN $RA_CODE_LIST

* lei:EntityCategory NOT IN ['INTERNATIONAL_ORGANIZATION']

**Condition**

* EITHER

    * lei:RegistrationAuthorityID IN ['RA777777', 'RA888888', 'RA999999', 'RA000463']

* OR

    * IF lei:EntityCategory NOT IN ['BRANCH']:

      * $RA_CODE_LIST/CountryCode $EQUALS lei:LegalJurisdiction(country-part)

* OR

    * IF lei:EntityCategory IN ['BRANCH']:

      * $RA_CODE_LIST/CountryCode $EQUALS lei:LegalAddress/Country

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or lei:RegistrationAuthority not included or lei:RegistrationAuthorityID not in RA Code List or lei:EntityCategory is INTERNATIONAL_ORGANIZATION

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is valid RA Code and lei:EntityCategory is not INTERNATIONAL_ORGANIZATION and not RA777777, RA888888, RA999999 or RA000463 and lei:LegalJurisdiction (country part), or if lei:EntityCategory is BRANCH lei:LegalAddress/Country, does not match the registers jurisdiction from RA code list

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is valid RA Code and lei:EntityCategory is not INTERNATIONAL_ORGANIZATION and lei:LegalJurisdiction (country part), or if lei:EntityCategory is BRANCH lei:LegalAddress/Country, matches the registers jurisdiction from RA code list or lei:RegistrationAuthorityID RA777777, RA888888, RA999999 or RA000463

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

'ISO 20275: Entity Legal Form Code List' (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list/)

## C000276 3.7.17

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 47 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000346, C000347 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure the entity's register number has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthority $PRESENT

* lei:RegistrationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:RegistrationAuthorityEntityID $PRESENT

**Condition**

* lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthority not included or if lei:RegistrationAuthorityID not included in Registration Authority Format List or lei:RegistrationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is included in Registration Authority Format List and lei:RegistrationAuthorityEntityID is does not match with the pattern defined for this lei:RegistrationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is included in Registration Authority Format List and lei:RegistrationAuthorityEntityID matches with the pattern defined for this lei:RegistrationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000276 3.10.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 48 |
| Tag | Consultation |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000346, C000347 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure the entity's register number has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthority $PRESENT

* lei:RegistrationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:RegistrationAuthorityEntityID $PRESENT

**Condition**

* lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthority not included or if lei:RegistrationAuthorityID not included in Registration Authority Format List or lei:RegistrationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is included in Registration Authority Format List and lei:RegistrationAuthorityEntityID is does not match with the pattern defined for this lei:RegistrationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is included in Registration Authority Format List and lei:RegistrationAuthorityEntityID matches with the pattern defined for this lei:RegistrationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000278 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 49 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | general, redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | None supplied |
| Classification | Reference-list validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure local registration identifiers are not repeated

**Precondition**

* lei:OtherRegistrationAuthorityID $PRESENT

**Condition**

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED lei:RegistrationAuthorityEntityID

**Expected results**

NOT_APPLICABLE, if lei:OtherRegistrationAuthorityID is not included

FAIL, if normalized lei:OtherRegistrationAuthorityID is identical to normalized lei:RegistrationAuthorityEntityID

PASS, if normalized lei:OtherRegistrationAuthorityID is different from normalized lei:RegistrationAuthorityEntityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.19. Other Registration Authority ID' (www.gleif.org)

## C000279 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 50 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | general, corroboration |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources |
| Related checks | C000345, C000280 |
| Classification | Duplicate detection, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify expected level of validation for unregistered entities

**Precondition**

* lei:RegistrationAuthorityID IN ['RA999999']

* lei:RegistrationStatus $MUTABLE

**Condition**

* EITHER

    * IF lei:ValidationAuthorityID IN ['RA777777']:

        * lei:ValidationSources IN ['PARTIALLY_CORROBORATED', 'FULLY_CORROBORATED']

* OR

    * lei:ValidationSources IN ['ENTITY_SUPPLIED_ONLY']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationAuthorityID is not RA999999 or if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationAuthorityID is RA999999 and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is not RA777777 and lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthorityID is RA777777 and lei:ValidationSources is ENTITY_SUPPLIED_ONLY

PASS, if lei:RegistrationAuthorityID is RA999999 and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is RA777777 and lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthorityID is not RA777777 and lei:ValidationSources is ENTITY_SUPPLIED_ONLY

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.5.8 ValidationSourcesEnum Code List' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

ROC document 'Principles to be Observed by Pre-LOUs that Wish to Integrate into the Interim Global Entity Identifier System (GLEIS)' (https://www.leiroc.org/publications/gls/lou_20150129.pdf)

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

## C000280 3.3.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 51 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, corroboration |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources |
| Related checks | C000345, C000279 |
| Classification | External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify expected level of validation for registered entities

**Precondition**

* lei:RegistrationAuthorityID NOT IN ['RA888888', 'RA999999', 'RA000413', 'RA001124']

**Condition**

* lei:ValidationSources IN ['PARTIALLY_CORROBORATED', 'FULLY_CORROBORATED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationAuthorityID is RA000413, RA001124, RA888888 or RA999999

FAIL, if lei:RegistrationAuthorityID is not RA000413, RA001124, RA888888 or RA999999 and lei:ValidationSources is ENTITY_SUPPLIED_ONLY

PASS, if lei:RegistrationAuthorityID is not RA000413, RA001124, RA888888 or RA999999 and lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED

**Rationale**

Introduced by ROC policy 'LEI Data File Format 1.0' [3.5.8 ValidationSourcesEnum Code List] (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

Further source is the open document issued by the ROC about 'Principles to be Observed by Pre-LOUs that Wish to Integrate into the Interim Global Entity Identifier System (GLEIS)' (https://www.leiroc.org/publications/gls/lou_20150129.pdf)

State Transition and Validation Rules for Common Data File formats v2.0 Chapter [2.2.3. Application of GLEIF Registration Authorities List](www.gleif.org)

## C000281 3.8.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 52 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000300 |
| Classification | Duplicate detection, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure ELF code corresponds to legal jurisdiction

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:LegalJurisdiction $PRESENT

* lei:EntityLegalFormCode IN $ELF_CODE_LIST

**Condition**

* EITHER

    * lei:EntityLegalFormCode IN ['8888', '9999']

* OR

    * IF $ELF_CODE_LIST/SubDivisionCode $PRESENT:

        * $ELF_CODE_LIST/SubDivisionCode $EQUALS lei:LegalJurisdiction

* OR

    * IF $ELF_CODE_LIST/SubDivisionCode NOT $PRESENT:

        * $ELF_CODE_LIST/CountryCode $EQUALS lei:LegalJurisdiction

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or lei:LegalJurisdiction not included or lei:LegalFormCode is not a valid code from the Entity Legal Form Code List

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction included and lei:LegalFormCode is a valid code from the Entity Legal Form Code List and lei:LegalJurisdiction does not match the subdivision code (if present) or the country code assigned to the ELF code

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction included and lei:LegalFormCode either a reserved code (8888, 9999) or a valid code from the Entity Legal Form Code List and the lei:LegalJurisdiction matches the subdivision code (if present) or the country code assigned to the ELF code

**Rationale**

International Standard 20275 'Financial services Entity legal forms (ELF)', published by the International Standard Organization (https://www.iso.org/standard/67462.html)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000283 3.5.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 53 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | code_lists |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | C000507 |
| Classification | Duplicate detection, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure OtherLegalForm is not in ELF codelist

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherLegalForm $PRESENT

* lei:LegalJurisdiction $PRESENT

**Condition**

* lei:OtherLegalForm NOT IN ['9999', '8888']

* lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/ELF Code

* IF lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV':

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Local name WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

    * lei:OtherLegalForm NOT $EQUALS $ELF_CODE_LIST/Abbreviations Local language WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Transliterated name WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

* IF lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/CountryCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV':

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Local name WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

    * lei:OtherLegalForm NOT $EQUALS $ELF_CODE_LIST/Abbreviations Local language WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Transliterated name  WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:OtherLegalForm not present or if lei:LegalJurisdiction not present

FAIL, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is 9999 or 8888 or lei:OtherLegalForm equals the normalized $ELF_CODE_LIST/ELF Code or if lei:OtherLegalForm equals $ELF_CODE_LIST/Abbreviations or the normalized $ELF_CODE_LIST/Entity Legal Form name Local name or $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction equals $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is'ACTV'

PASS, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is not 9999 or 8888 and lei:OtherLegalForm is not listed in the normalized $ELF_CODE_LIST/ELF Code and lei:OtherLegalForm is not listed in the $ELF_CODE_LIST/Abbreviations and in the normalized $ELF_CODE_LIST/Entity Legal Form name Local name and $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction equals $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is'ACTV'

**Rationale**

International Standard 20275 'Financial services Entity legal forms (ELF)', published by the International Standard Organization (https://www.iso.org/standard/67462.html)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000283 3.6.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 54 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | code_lists |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | C000507 |
| Classification | Duplicate detection, Reference-list validation, Published-record validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure OtherLegalForm is not in ELF codelist

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherLegalForm $PRESENT

* lei:LegalJurisdiction $PRESENT

**Condition**

* lei:OtherLegalForm NOT IN ['9999', '8888']

* lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/ELF Code

* IF lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV':

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Local name WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

    * lei:OtherLegalForm NOT $EQUALS $ELF_CODE_LIST/Abbreviations Local language WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Transliterated name WITH lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode

* IF lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/CountryCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV':

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Local name WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

    * lei:OtherLegalForm NOT $EQUALS $ELF_CODE_LIST/Abbreviations Local language WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Transliterated name  WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $ELF_CODE_LIST/CountryCode

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:OtherLegalForm not present or if lei:LegalJurisdiction not present

FAIL, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is 9999 or 8888 or lei:OtherLegalForm equals the normalized $ELF_CODE_LIST/ELF Code or if lei:OtherLegalForm equals $ELF_CODE_LIST/Abbreviations or the normalized $ELF_CODE_LIST/Entity Legal Form name Local name or $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction equals $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is'ACTV'

PASS, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is not 9999 or 8888 and lei:OtherLegalForm is not listed in the normalized $ELF_CODE_LIST/ELF Code and lei:OtherLegalForm is not listed in the $ELF_CODE_LIST/Abbreviations and in the normalized $ELF_CODE_LIST/Entity Legal Form name Local name and $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction equals $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is'ACTV'

**Rationale**

International Standard 20275 'Financial services Entity legal forms (ELF)', published by the International Standard Organization (https://www.iso.org/standard/67462.html)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000284 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 55 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | C000285, C000286 |
| Classification | Relationship validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure appropriate entity categorization for entities declaring branch relationship

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['ACTIVE']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

**Condition**

* lei:EntityCategory IN ['BRANCH']

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RelationshipStatus ACTIVE is included

FAIL, if at least one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RelationshipStatus ACTIVE  is included and lei:EntityCategory is not specified or different from BRANCH

PASS, if at least one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RelationshipStatus ACTIVE  is included and lei:EntityCategory is specified as BRANCH

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf) 

State Transition and Validation Rules for Common Data File formats Chapter '4.2. Issue New LEI Branch' (www.gleif.org)

## C000285 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 56 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000284, C000286 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Only one active relationship of type IS_INTERNATIONAL_BRANCH_OF for Branches

**Precondition**

* lei:RegistrationStatus $MUTABLE

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RegistrationStatus $MUTABLE

* $COUNT($REPORTED_EXCEPTIONS) == 0

**Condition**

* rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if Reporting Exceptions are included or if either no or more than one relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL is included

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and no reporting exceptions are included and exactly one relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL is included with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and no reporting exceptions are included and exactly one relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL is included with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf) 

State Transition and Validation Rules for Common Data File formats Chapter '4.2. Issue New LEI Branch' (www.gleif.org)

## C000286 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 57 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, branch |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:LEI |
| Related checks | C000284, C000285 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure branches have expected relationship information

**Precondition**

* lei:EntityCategory IN ['BRANCH']

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

**Condition**

* $COUNT($REPORTED_EXCEPTIONS) == 0

* $COUNT($REPORTED_RELATIONSHIPS) == 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY', 'IS_SUBFUND_OF', 'IS_FUND-MANAGED_BY', 'IS_FEEDER_TO']

* $COUNT($REPORTED_RELATIONSHIPS) == 1 WITH: 

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory not BRANCH or lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and at least one of the following conditions:
    - no relationship records
    - one or more exceptions
    - one or more relationships with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY, IS_ULTIMATELY_CONSOLIDATED_BY, IS_SUBFUND_OF, IS_FUND-MANAGED_BY or IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED
    - either no or more than one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED or LAPSED

PASS, if lei:EntityCateory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and exactly one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED or LAPSED and no other PUBLISHED or LAPSED relationships or reporting exceptions

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.2. Issue New LEI Branch' (www.gleif.org)

## C000287 3.3.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 58 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | level2, branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000401, C000446, C000457 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure there is only one branch per country and it has correct country information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS:

    * rr:EndNode/rr:NodeID $VALID  

    * lei:LegalAddress/lei:Country NOT $EQUALS $END_NODE_RECORD lei:LegalJurisdiction $COUNTRY_PART

    * lei:HeadQuartersAddress/lei:Country $EQUALS $END_NODE_RECORD lei:LegalJurisdiction $COUNTRY_PART

    * lei:LegalJurisdiction $COUNTRY_PART $EQUALS $END_NODE_RECORD lei:LegalJurisdiction $COUNTRY_PART

* FOR $START_NODE_RECORD WITH:

    * RUT rr:EndNode/rr:NodeID $EQUALS REFERRED_RECORD rr:EndNode/rr:NodeID

    * REFERRED_RECORD rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * REFERRED_RECORD rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']:

        * RUT lei:LegalAddress/lei:Country NOT $EQUALS REFERRED_RECORD lei:LegalAddress/lei:Country

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if no relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED or LAPSED is included or if there is more than one such branch relationship included

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and exactly one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED or LAPSED is included and rr:EndNode/rr:NodeID is not found in the Global LEI Repository or if lei:LegalAddress/lei:Country of the branch is the same as the lei:LegalJurisdiction (country part) of the head office or if lei:HeadQuartersAddress/lei:Country of the branch is not the same as the lei:LegalJurisdiction (country part) of the head office or if lei:LegalJurisdiction (country part) of the branch is not the same as the lei:LegalJurisdiction (country part) of the head office or if another branch of the head office exists with the same lei:LegalAddress/lei:Country

PASS, if lei:RegistrationStatus ISSUED or LAPSED and exactly one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED or LAPSED is included and rr:EndNode/rr:NodeID is found in the Global LEI Repository and lei:LegalAddress/lei:Country of the branch is not the same as the lei:LegalJurisdiction (country part) of the head office and if lei:HeadQuartersAddress/lei:Country of the branch is the same as the lei:LegalJurisdiction (country part) of the head office and if lei:LegalJurisdiction (country part) of the branch is the same as the lei:LegalJurisdiction (country part) of the head office and no other branch of the head office exists with the same lei:LegalAddress/lei:Country

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000288 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 59 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, addresses, redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode |
| Related checks | C000289 |
| Classification | Reference-list validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

No repetition of legal address postal code in other legal address fields

**Precondition**

* lei:LegalAddress/lei:PostalCode $PRESENT

**Condition**

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:FirstAddressLine

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:AdditionalAddressLine[1]

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:AdditionalAddressLine[2]

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:AdditionalAddressLine[3]

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:City

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:AddressNumber

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:AddressNumberWithinBuilding

* lei:LegalAddress/lei:PostalCode NOT $SUBSTRING lei:LegalAddress/lei:MailRouting

**Expected results**

NOT_APPLICABLE, if lei:LegalAddress/lei:PostalCode is not included

FAIL, if lei:LegalAddress/lei:PostalCode is repeated as part of any other lei:LegalAddress field

PASS, if lei:LegalAddress/lei:PostalCode is not repeated as part of any other lei:LegalAddress field

Note:  Region and Country fields are not considered for this Check, as they are under the validation of ISO 3166 standard

## Related Checks
- C000289

**Rationale**

Structured representation of addresses introduced with Common Data File Format 2.1 (https://www.gleif.org/content/2-about-lei/6-common-data-file-format/1-lei-cdf-format/2017-03-21_lei-cdf-v2-1.pdf)

## C000289 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 60 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, addresses, redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AddressNumberWithinBuilding, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | C000288 |
| Classification | Reference-list validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

No repetition of headquarters address postal code in other headquarters address fields

**Precondition**

* lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Condition**

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:FirstAddressLine

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:AdditionalAddressLine[1]

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:AdditionalAddressLine[2]

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:AdditionalAddressLine[3]

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:City

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:AddressNumber

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:AddressNumberWithinBuilding

* lei:HeadquartersAddress/lei:PostalCode NOT $SUBSTRING lei:HeadquartersAddress/lei:MailRouting

**Expected results**

NOT_APPLICABLE, if lei:HeadquartersAddress/lei:PostalCode is not included

FAIL, if lei:HeadquartersAddress/lei:PostalCode is repeated as part of any other lei:HeadquartersAddress field

PASS, if lei:HeadquartersAddress/lei:PostalCode is not repeated as part of any other lei:HeadquartersAddress field

Note:  Region and Country fields are not considered for this Check, as they are under the validation of ISO 3166 standard

## Related Checks
- C000288

**Rationale**

Structured representation of addresses introduced with Common Data File Format 2.1 (https://www.gleif.org/content/2-about-lei/6-common-data-file-format/1-lei-cdf-format/2017-03-21_lei-cdf-v2-1.pdf)

## C000291 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 61 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:LEI, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Declared ultimate parent meets the requirements for ultimate parents

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * FOR $END_NODE_RECORD:

        * lei:RegistrationStatus NOT IN ['LAPSED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

    * FOR $END_NODE_RECORD:

        * EITHER

            * $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

                * rr:RegistrationStatus IN ['PUBLISHED']

        * OR 

            * $COUNT($REPORTED_EXCEPTIONS) <= 2 WITH:

                * EITHER

                    * $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

                        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

                * OR

                    * $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

                        * repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']

**Condition**

* FOR $END_NODE_RECORD:

    * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

        * rr:RegistrationStatus IN ['PUBLISHED']

    * $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

        * repex:ExceptionReason IN ['NATURAL_PERSONS', 'NON_CONSOLIDATING', 'NO_KNOWN_PERSON']

        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

    * $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

        * repex:ExceptionReason IN ['NATURAL_PERSONS', 'NON_CONSOLIDATING', 'NO_KNOWN_PERSON']

        * repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if no public ultimate parent relationships with rr:RegistrationStatus PUBLISHED are included or if the declared ultimate parent has lei:RegistrationStatus LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL or is not declaring any relationship records with rr:RegistrationStatus PUBLISHED or if no Reporting Exceptions or more than one Reporting Exception per Exception Category is reported

FAIL, if lei:RegistrationStatus ISSUED and at least one public ultimate parent relationship with rr:RegistrationStatus PUBLISHED is included and the ultimate parent is declaring any relationship records with rr:RegistrationStatus PUBLISHED or if the ultimate parent is declaring Reporting Exceptions with repex:ExceptionReason other than NON_CONSOLIDATING, NO_KNOWN_PERSON or NATURAL_PERSONS

PASS, if lei:RegistrationStatus ISSUED and at least one public ultimate parent relationship with rr:RegistrationStatus PUBLISHED is included and the ultimate parent is declaring a Reporting Exception for its direct parent and one for its ultimate parent with repex:ExceptionReason NON_CONSOLIDATING, NO_KNOWN_PERSON or NATURAL_PERSONS; additional relationship records with rr:RegistrationStatus LAPSED, PENDING_ARCHIVAL, PENDING_TRANSFER, RETIRED, DUPLICATE or ANNULLED may be included

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000292 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 62 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | general, corroboration |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | None supplied |
| Classification | External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity identifier is not provided for unregistered entities

**Precondition**

* lei:RegistrationAuthorityID IN ['RA999999']

**Condition**

* lei:RegistrationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationAuthorityID is not RA999999

FAIL, if lei:RegistrationAuthorityID RA999999 and lei:RegistrationAuthorityEntityID is included

PASS, if lei:RegistrationAuthorityID RA999999 and lei:RegistrationAuthorityEntityID is not included

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

## C000295 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 63 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | general, redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID |
| Related checks | C000296 |
| Classification | Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Information on other validation authority is not repeated as validation entity identifier

**Precondition**

* lei:OtherValidationAuthorityID $PRESENT

**Condition**

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED lei:ValidationAuthorityEntityID

**Expected results**

NOT_APPLICABLE, if lei:OtherValidationAuthorityID is not included

FAIL, if lei:OtherValidationAuthorityID is equal to lei:ValidationAuthorityEntityID (normalized)

PASS, if lei:OtherValidationAuthorityID is different from lei:ValidationAuthorityEntityID (normalized)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

## C000298 3.1.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 64 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | le_events, successor |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status |
| Related checks | C000173, C000182, C000337, C000395 |
| Classification | Duplicate detection, Relationship validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Successor information corresponds to the registration status or entity events

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* lei:SuccessorEntity $PRESENT

**Condition**

* EITHER

    * IF lei:SuccessorEntityName $PRESENT:

        * IF lei:SuccessorLEI NOT $PRESENT:

            * lei:RegistrationStatus IN ['RETIRED']

* OR

    * IF lei:SuccessorLEI $PRESENT:

        * lei:RegistrationStatus IN ['RETIRED', 'DUPLICATE']

* OR

    * $COUNT($LEGAL_ENTITY_EVENTS) >= 1 WITH: 

        * lei:LegalEntityEventType IN ['DEMERGER', 'SPINOFF']

        * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL or if lei:SuccessorEntity is not included

FAIL, if lei:SuccessorEntity includes at least one lei:SuccessorLEI element and lei:RegistrationStatus is not RETIRED or DUPLICATE or if lei:SuccessorEntity includes only lei:SuccessorEntityName elements and lei:RegistrationStatus is not RETIRED or if lei:SuccessorEntity is included an no legal entity event with lei:LegalEntityEventType DEMERGER or SPINOFF and lei:LegalEntityEvent/@event_status COMPLETE is present

PASS, if lei:SuccessorEntity includes at least one lei:SuccessorLEI element and lei:RegistrationStatus is RETIRED or DUPLICATE or if lei:SuccessorEntity includes only lei:SuccessorEntityName elements and lei:RegistrationStatus is RETIRED or if lei:SuccessorEntity is included and a legal entity event with lei:LegalEntityEventType DEMERGER or SPINOFF and lei:LegalEntityEvent/@event_status COMPLETE is present

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.3.1 Entity Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

GLEIF State Transition and Validation Rules for Common Data File formats Chapter '4.19. Registration errors – Exclusivity Violation (duplication)' (www.gleif.org)

## C000299 3.7.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 65 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, code_lists |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID |
| Related checks | C000275 |
| Classification | Field-level validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure valid RA code is included

**Precondition**

Not supplied.

**Condition**

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationAuthorityID IN $RA_CODE_LIST

* lei:RegistrationAuthorityID NOT IN ['RA777777']

**Expected results**

this Check is never NOT_APPLICABLE, that means it is applicable for all LEIs

FAIL, if lei:RegistrationAuthorityID not included or not a valid code from the current GLEIF Registration Authorities List or lei:RegistrationAuthorityID is RA777777

PASS, if lei:RegistrationAuthorityID included and a valid code from the current GLEIF Registration Authorities List and lei:RegistrationAuthorityID is not RA777777

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000300 3.8.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 66 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000281, C000506 |
| Classification | Reference-list validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure valid ELF code is included

**Precondition**

Not supplied.

**Condition**

* lei:EntityLegalFormCode $PRESENT

* lei:EntityLegalFormCode IN $ELF_CODE_LIST

* IF lei:RegistrationStatus $MUTABLE:

    * lei:EntityLegalFormCode IN $ELF_CODE_LIST WITH:

        * $ELF_CODE_LIST/ELF_STATUS == 'ACTV'

**Expected results**

FAIL, if lei:EntityLegalFormCode not included or not a valid code from the current Entity Legal Forms Code List is used or if LEI has lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL with an INAC code from the current Entity Legal Forms Code List

PASS, if lei:EntityLegalFormCode included and a valid code from the current Entity Legal Forms Code List is used and if LEI has lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL the ELF_Status is ACTV

**Rationale**

International Standard 20275 'Financial services Entity legal forms (ELF)', published by the International Standard Organization (https://www.iso.org/standard/67462.html)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000301 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 67 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | level2 |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType, /rr:RelationshipData/rr:Header/rr:Originator |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure no duplicate relationship records are introduced

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY', 'IS_SUBFUND_OF', 'IS_FUND-MANAGED_BY', 'IS_FEEDER_TO', 'IS_INTERNATIONAL_BRANCH_OF']

    * rr:PeriodType IN ['RELATIONSHIP_PERIOD'] WITH:

        * rr:RelationshipPeriod/rr:StartDate $PRESENT

* FOR $REPORTED_RELATIONSHIPS AND $EXISTING_RELATIONSHIPS:

    * rr:RelationshipPeriods/rr:StartDate $PRESENT

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT($EXISTING_RELATIONSHIPS) == 0 WITH: 

        * $REPORTED_RELATIONSHIPS rr:Header:Originator NOT $EQUALS $EXISTING_RELATIONSHIPS rr:Header:Originator

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS WITH:

    * $EXISTING_RELATIONSHIPS rr:RegistrationStatus IN ['RETIRED', 'ANNULLED', 'DUPLICATE']

        * $COUNT($EXISTING_RELATIONSHIPS) == 1 WITH:

            * $REPORTED_RELATIONSHIPS rr:RelationshipType $EQUALS $EXISTING_RELATIONSHIPS rr:RelationshipType

            * $REPORTED_RELATIONSHIPS rr:Header:Originator $EQUALS $EXISTING_RELATIONSHIPS rr:Header:Originator

            * $REPORTED_RELATIONSHIPS rr:EndNode/rr:NodeID $EQUALS $EXISTING_RELATIONSHIPS rr:EndNode/rr:NodeID

            * $REPORTED_RELATIONSHIPS rr:RelationshipPeriod/rr:StartDate $DATE_PART == $EXISTING_RELATIONSHIPS rr:RelationshipPeriod/rr:StartDate $DATE_PART WITH:

                * $REPORTED_RELATIONSHIPS rr:PeriodType IN ['RELATIONSHIP_PERIOD'] 

                * $EXISTING_RELATIONSHIPS rr:PeriodType IN ['RELATIONSHIP_PERIOD'] 

    * $EXISTING_RELATIONSHIPS rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

        * $COUNT($EXISTING_RELATIONSHIPS) == 1 WITH:

            * $REPORTED_RELATIONSHIPS rr:RelationshipType $EQUALS $EXISTING_RELATIONSHIPS rr:RelationshipType

            * $REPORTED_RELATIONSHIPS rr:Header:Originator $EQUALS $EXISTING_RELATIONSHIPS rr:Header:Originator

            * $REPORTED_RELATIONSHIPS rr:EndNode/rr:NodeID $EQUALS $EXISTING_RELATIONSHIPS rr:EndNode/rr:NodeID

**Expected results**

NOT_APPLICABLE, if relationship record with rr:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL is included or rr:RelationshipPeriod/rr:StartDate $PRESENT for rr:PeriodType 'RELATIONSHIP_PERIOD is missing

FAIL, if at least one relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, RETIRED, ANNULLED or DUPLICATE is included and there is at least one duplicate relationship (same StartNode, same EndNode, same RelationshipType, same rr:PeriodType of type 'RELATIONSHIP_PERIOD' with same rr:RelationshipPeriod/rr:StartDate (date part) (only for rr:RegistrationStatus RETIRED, ANNULLED, DUPLICATE)) present in the Global LEI Repository and there is more than one duplicate relationship from the same rr:Header:Originator or any duplicate relationship from a different rr:Header:Originator

PASS, if at least one relationship record with rr:RegistrationStatus PUBLISHED, LAPSED, RETIRED, ANNULLED or DUPLICATE is included and there is at least one duplicate relationship (same StartNode, same EndNode, same RelationshipType, same rr:PeriodType of type 'RELATIONSHIP_PERIOD' with same rr:RelationshipPeriod/rr:StartDate (date part) (only for rr:RegistrationStatus RETIRED, ANNULLED, DUPLICATE)) present in the Global LEI Repository and there is only one duplicate relationship from the same rr:Header:Originator and no duplicate relationship from a different rr:Header:Originator

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.20.	Registration error – Relationship Record or reporting exception is a duplicate' (www.gleif.org)

## C000302 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 68 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, corroboration |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000259, C000303 |
| Classification | External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure source for corroboration is provided

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

* lei:ValidationSources $PRESENT

* lei:ValidationSources IN ['PARTIALLY_CORROBORATED', 'FULLY_CORROBORATED']

**Condition**

* lei:ValidationAuthority $PRESENT

* lei:ValidationAuthorityID NOT IN ['RA999999', 'RA888888']

**Expected results**

NOT_APPLICABLE, if lei:ValidationSources not included or ENTITY_SUPPLIED_ONLY or if lei:RegistrationStatus is ANNULLED

FAIL, if lei:ValidationSources PARTIALLY_CORROBORATED or FULLY_CORROBORATED and lei:RegistrationStatus is not ANNULLED and lei:ValidationAuthority not included or lei:ValidationAuthorityID RA999999 or RA888888

PASS, if lei:ValidationSources PARTIALLY_CORROBORATED or FULLY_CORROBORATED and lei:RegistrationStatus is not ANNULLED and lei:ValidationAuthority included and lei:ValidationAuthorityID not RA999999 or RA888888

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000303 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 69 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, corroboration |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources |
| Related checks | C000259, C000302 |
| Classification | Duplicate detection, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure no validation source is given for uncorroborated records

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationSources $PRESENT

* lei:ValidationSources IN ['ENTITY_SUPPLIED_ONLY']

* lei:ValidationAuthority $PRESENT

* lei:ValidationAuthorityID NOT IN ['RA999999', 'RA000413', 'RA001124']

**Condition**

* lei:ValidationAuthorityID IN ['RA888888']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:ValidationSources is not present, FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthority is not present or RA999999, RA000413 or RA001124

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationSources is ENTITY_SUPPLIED_ONLY and lei:ValidationAuthority is not RA999999, RA000413, RA001124 or RA888888

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationSources is ENTITY_SUPPLIED_ONLY and lei:ValidationAuthority is RA888888

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000304 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 70 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID |
| Related checks | C000305 |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure consistent validation information based on registration

**Precondition**

* lei:RegistrationAuthority $PRESENT

* lei:RegistrationAuthorityID NOT IN ['RA777777', 'RA888888', 'RA999999']

* lei:ValidationAuthority $PRESENT

**Condition**

* lei:ValidationAuthorityID NOT IN ['RA777777', 'RA888888', 'RA999999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationAuthority not included or if lei:RegistrationAuthorityID RA777777, RA888888 or RA999999 or if lei:ValidationAuthority not included

FAIL, if lei:RegistrationAuthority included and lei:RegistrationAuthorityID not RA777777, RA888888 or RA999999 and lei:ValidationAuthority included and lei:ValidationAuthorityID RA777777, RA888888 or RA999999

PASS, if lei:RegistrationAuthority included and lei:RegistrationAuthorityID not RA777777, RA888888 or RA999999 and lei:ValidationAuthority included and lei:ValidationAuthorityID not RA777777, RA888888 or RA999999

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000305 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 71 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID |
| Related checks | C000304 |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure consistent register information based on validation

**Precondition**

* lei:ValidationAuthority $PRESENT

* lei:ValidationAuthorityID NOT IN ['RA777777', 'RA888888', 'RA999999']

* lei:RegistrationAuthority $PRESENT

**Condition**

* lei:RegistrationAuthorityID NOT IN ['RA777777', 'RA888888', 'RA999999']

**Expected results**

NOT_APPLICABLE, if lei:ValidationAuthority not included or if lei:ValidationAuthorityID RA777777, RA888888 or RA999999 or if lei:RegistrationAuthority not included

FAIL, if lei:ValidationAuthority included and lei:ValidationAuthorityID not RA777777, RA888888 or RA999999 and lei:RegistrationAuthority included and lei:RegistrationAuthorityID RA777777, RA888888 or RA999999

PASS, if lei:ValidationAuthority included and lei:ValidationAuthorityID not RA777777, RA888888 or RA999999 and lei:RegistrationAuthority included and lei:RegistrationAuthorityID not RA777777, RA888888 or RA999999

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000306 3.8.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 72 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, code_lists |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID |
| Related checks | None supplied |
| Classification | Field-level validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure valid register code is used for validation

**Precondition**

Not supplied.

**Condition**

* lei:ValidationAuthority $PRESENT

* lei:ValidationAuthorityID IN $RA_CODE_LIST

**Expected results**

this Check is never NOT_APPLICABLE, that means it is applicable for all LEIs

FAIL, if lei:ValidationAuthority not included or lei:ValidationAuthorityID not a valid code from the current RA Code List

PASS, if lei:ValidationAuthority included and lei:ValidationAuthorityID is a valid code from the current RA Code List

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000307 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 73 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000145 (Deprecated) |
| Classification | Duplicate detection, Date validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure deprecated registration status is not used

**Precondition**

Not supplied.

**Condition**

* lei:RegistrationStatus NOT IN ['MERGED']

**Expected results**

FAIL, if lei:RegistrationStatus MERGED

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

**Rationale**

State Transition and Validation Rules for Common Date File formats Chapter '2.3.1. Registration Status Codes' (www.gleif.org)

## C000309 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 74 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | None supplied |
| Classification | Relationship validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure reasonable combination for parent exceptions

**Precondition**

* $COUNT(repex:Exception) >= 1 WITH:

    * repex:ExceptionReason IN ['NON_CONSOLIDATING', 'NATURAL_PERSONS', 'NO_KNOWN_PERSON']

* $COUNT(repex:Exception) <= 2

**Condition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

* FOR $REPORTED_EXCEPTIONS WITH: 

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT', 'DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']:

        * repex:ExceptionReason IN ['NON_CONSOLIDATING', 'NATURAL_PERSONS', 'NO_KNOWN_PERSON']

**Expected results**

NOT_APPLICABLE, if more than 2 repex:Exception are present or if no repex:Exception present with repex:ExceptionReason NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON

FAIL, if not more than 2 repex:Exception are present and at least one repex:Exception with repex:ExceptionReason NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON exists and either a relationship record with rr:RegistrationStatus PUBLISHED or LAPSED is present or a repex:Exception with repex:ExceptionReason NO_LEI or NON_PUBLIC is present or only one repex:Exception is present

PASS, if 2 repex:Exception are present with repex:ExceptionReason NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON and no relationship record with rr:RegistrationStatus PUBLISHED or LAPSED is present

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000310 3.6.12

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 75 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000348, C000349, C000350, C000375 |
| Classification | Date validation, Reference-list validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure local identifier are provided and plausible

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:RegistrationAuthorityID $PRESENT

* EITHER

    * lei:RegistrationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:RegistrationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:RegistrationAuthorityEntityID $PRESENT

**Condition**

* lei:RegistrationAuthorityEntityID $PRESENT

* lei:RegistrationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:RegistrationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:RegistrationAuthorityID is not present or if lei:RegistrationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:RegistrationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:RegistrationAuthorityEntityID and if lei:RegistrationAuthorityEntityID is missing, a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:RegistrationAuthorityEntityID and if lei:RegistrationAuthorityEntityID is present, not a placeholder value and consists not only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000310 3.8.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 76 |
| Tag | Consultation |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000348, C000349, C000350, C000375 |
| Classification | Date validation, Reference-list validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure local identifier are provided and plausible

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:RegistrationAuthorityID $PRESENT

* EITHER

    * lei:RegistrationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:RegistrationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:RegistrationAuthorityEntityID $PRESENT

**Condition**

* lei:RegistrationAuthorityEntityID $PRESENT

* lei:RegistrationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:RegistrationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:RegistrationAuthorityID is not present or if lei:RegistrationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:RegistrationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:RegistrationAuthorityEntityID and if lei:RegistrationAuthorityEntityID is missing, a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:RegistrationAuthorityEntityID and if lei:RegistrationAuthorityEntityID is present, not a placeholder value and consists not only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000312 3.6.4

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 77 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | corroboration, code_lists |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure appropriate combination of corroboration level and legal form is used

**Precondition**

* lei:EntityCategory NOT IN ['BRANCH']

* lei:RegistrationStatus $ISSUED

* lei:EntityLegalFormCode IN $ELF_CORROBORATION_LIST

**Condition**

* FOR $ELF_CORROBORATION_LIST/Corroboration IN ['PARTIALLY_CORROBORATED']:

    * lei:ValidationSources IN ['PARTIALLY_CORROBORATED', 'FULLY_CORROBORATED']

* FOR $ELF_CORROBORATION_LIST/Corroboration IN ['FULLY_CORROBORATED']:

    * lei:ValidationSources IN ['FULLY_CORROBORATED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not on the ELF Corroboration Compliance list or if lei:EntityCategory is BRANCH

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is on the ELF Corroboration Compliance list and lei:ValidationSources does not match the minimum expected level of corroboration for this lei:EntityLegalFormCode

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is on the ELF Corroboration Compliance list and lei:ValidationSources matches the minimum expected level of corroboration for this lei:EntityLegalFormCode

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.2. Validation' (www.gleif.org)

## C000313 3.4.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 78 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists, sole_proprietor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000314 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity category sole proprietor is assigned for the appropriate legal forms

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:EntityLegalFormCode IN $SOLE_PROPRIETOR_ELF_CODE_LIST WITH:

    * $SOLE_PROPRIETOR_ELF_CODE_LIST/is_sole_proprietorship == 'yes'

**Condition**

* lei:EntityCategory IN ['SOLE_PROPRIETOR']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not listed in Sole Proprietor Entity Legal Form Code List as only applicable for sole proprietors

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is listed in Sole Proprietor Entity Legal Form Code List as only applicable for sole proprietors and lei:EntityCategory is not SOLE_PROPRIETOR

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is listed in Sole Proprietor Entity Legal Form Code List as only applicable for sole proprietors and lei:EntityCategory is SOLE_PROPRIETOR

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.5. Issue New LEI – Sole proprietor' (www.gleif.org)

## C000314 3.3.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 79 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists, sole_proprietor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000313 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure that Entity Legal Form Code is applicable for sole proprietors

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:EntityCategory IN ['SOLE_PROPRIETOR']

* lei:EntityLegalFormCode $PRESENT

**Condition**

* lei:EntityLegalFormCode NOT IN $SOLE_PROPRIETOR_ELF_CODE_LIST WITH:

    * $SOLE_PROPRIETOR_ELF_CODE_LIST/is_sole_proprietorship == 'no'

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:EntityCategory is not SOLE_PROPRIETOR or if lei:EntityLegalFormCode is missing

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityCategory is SOLE_PROPRIETOR and lei:EntityLegalFormCode is listed in Sole Proprietor Entity Legal Form Code List as not applicable for sole proprietors

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityCategory is SOLE_PROPRIETOR and lei:EntityLegalFormCode is not listed in Sole Proprietor Entity Legal Form Code List as not applicable for sole proprietors

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.5. Issue New LEI – Sole proprietor' (www.gleif.org)

## C000315 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 80 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | dates, general |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus |
| Related checks | C000356, C000355 |
| Classification | Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure entity creation date is present

**Precondition**

* lei:EntityStatus NOT IN ['NULL']

* lei:RegistrationStatus NOT IN ['ANNULLED']

* EITHER

    * lei:InitialRegistrationDate >= $DATETIME('2022-04-01T00:00:00+00:00')

* OR

    * lei:NextRenewalDate >= $DATETIME('2023-06-01T00:00:00+00:00')

**Condition**

* lei:EntityCreationDate $PRESENT

**Expected results**

NOT_APPLICABLE, if the LEI record has lei:InitialRegistrationDate before 2022-04-01T00:00:00+00:00 and lei:NextRenewalDate is before 2023-06-01T00:00:00+00:00 or if lei:RegistrationStatus is ANNULLED or if lei:EntityStatus is NULL

FAIL, if LEI record has lei:InitialRegistrationDate after 2022-04-01T00:00:00+00:00 or if lei:NextRenewalDate is after 2023-06-01T00:00:00+00:00 and lei:RegistrationStatus is not ANNULLED and lei:EntityStatus is not NULL and lei:EntityCreationDate is missing

PASS, if LEI record has lei:InitialRegistrationDate after 2022-04-01T00:00:00+00:00 or if lei:NextRenewalDate is after 2023-06-01T00:00:00+00:00 and lei:RegistrationStatus is not ANNULLED and lei:EntityStatus is not NULL and lei:EntityCreationDate is present

Note:  The date used in the precondition was selected as the date, when LEI-CDF 3.1 becomes effective

## Related Checks
- C000356
- C000355

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.25. Entity Creation Date' (wwww.gleif.org)

## C000316 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 81 |
| Tag | Report |
| Criterion | TIMELINESS |
| Subject area | le_events, dates |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status |
| Related checks | None supplied |
| Classification | Date validation, Historical-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

For completed legal entity events, the effective date is present

**Precondition**

* lei:LegalEntityEvents $PRESENT

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH: 

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

**Condition**

FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:LegalEntityEventEffectiveDate $PRESENT

**Expected results**

NOT_APPLICABLE, if no lei:LegalEntityEvent is present or if no lei:LegalEntityEvent with lei:LegalEntityEvent/@event_status COMPLETED is present

FAIL, if there is at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@event_status is COMPLETED for which the lei:LegalEntityEventEffectiveDate is missing

PASS, if for all lei:LegalEntityEvent with lei:LegalEntityEvent/@event_status COMPLETED the lei:LegalEntityEventEffectiveDate is present

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.31. Legal Entity Event Effective Date' (www.gleif.org)

## C000317 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 82 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | le_events, dates |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_id, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_sequence_no |
| Related checks | None supplied |
| Classification | Date validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Records with complex reverse takeover events contain all required single event items

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@group_type IN ['REVERSE_TAKEOVER']

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

* $COUNT($LEGAL_ENTITY_EVENTS) == 0 WITH:

    * lei:LegalEntityEvent/@group_type IN ['REVERSE_TAKEOVER']

    * lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

**Condition**

FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * $COUNT($LEGAL_ENTITY_EVENTS) == 1 WITH:

        * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

        * lei:LegalEntityEventType IN ['MERGERS_AND_ACQUISITIONS']

        * lei:LegalEntityEvent/@group_sequence_no == 1

    * $COUNT($LEGAL_ENTITY_EVENTS) == 1 WITH:

        * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

        * lei:LegalEntityEventType IN ['ABSORPTION']

        * lei:LegalEntityEvent/@group_sequence_no == 2

    * $COUNT($LEGAL_ENTITY_EVENTS) == 1 WITH:

        * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

        * lei:LegalEntityEventType IN ['CHANGE_LEGAL_NAME']

        * lei:LegalEntityEvent/@group_sequence_no == 3

**Expected results**

NOT_APPLICABLE, if there is no legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status COMPLETED or if lei:RegistrationStatus is not ISSUED or if there is at least one legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED

FAIL, if there is at least one legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status COMPLETED and lei:RegistrationStatus is ISSUED and there is no legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED and there is not exactly one lei:LegalEntityEvent with lei:LegalEntityEventType MERGERS_AND_ACQUISITIONS that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 1 or there is not exactly one lei:LegalEntityEvent with lei:LegalEntityEventType ABSORPTION that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 2 or there is not exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_NAME that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 3

PASS, if there is at least one legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status COMPLETED and lei:RegistrationStatus is ISSUED and there is no legal entity event with lei:LegalEntityEvent/@group_type REVERSE_TAKEOVER and lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED and there is exactly one lei:LegalEntityEvent with lei:LegalEntityEventType MERGERS_AND_ACQUISITIONS that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 1 and exactly one lei:LegalEntityEvent with lei:LegalEntityEventType ABSORPTION that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 2 and exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_NAME that has a matching lei:LegalEntityEvent/@group_id and lei:LegalEntityEvent/@group_sequence_no 3

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.13.20 Legal Entity Event Reverse Takeover' (www.gleif.org)

## C000320 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 83 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | le_events, lifecycle |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Corresponding Legal Entity Events lead to retired registration status

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEventType IN ['DISSOLUTION', 'LIQUIDATION']

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

**Condition**

* EITHER

    * lei:RegistrationStatus IN ['RETIRED']

* OR

    * FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

        * $COUNT($REFERRED_EVENT) > 0 WITH:

            * $REFERRED_EVENT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

            * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

            * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

            * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or if no legal entity event of lei:LegalEntityEventType DISSOLUTION or LIQUIDATION with lei:LegalEntityEvent/@event_status COMPLETE present

FAIL, if lei:RegistrationStatus is not ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL and a legal entity event of lei:LegalEntityEventType DISSOLUTION or LIQUIDATION with lei:LegalEntityEvent/@event_status COMPLETE is present and lei:RegistrationStatus is not RETIRED and no corresponding event with /@event_status WITHDRAWN_CANCELLED is present

PASS, if lei:RegistrationStatus is not ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL and a legal entity event of lei:LegalEntityEventType DISSOLUTION or LIQUIDATION with lei:LegalEntityEvent/@event_status COMPLETE is present and lei:RegistrationStatus is RETIRED or there is a corresponding event with /@event_status WITHDRAWN_CANCELLED present

Note:  rare cases where a completed event in scope has been annulled via another legal entity event item with status for cancelling are out of scope and will return not applicable

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.3.2. Changes in Registration Status due to Legal Entity Events' (www.gleif.org)

## C000321 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 84 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | deprecated_fields |
| Workbook category | field_deprecation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:AssociatedEntity |
| Related checks | C000327 |
| Classification | CDF structural validation, Field-level validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure deprecated fields for associated entity are not present

**Precondition**

Not supplied.

**Condition**

* lei:AssociatedEntity NOT $PRESENT

**Expected results**

FAIL, if lei:AssociatedEntity $PRESENT

PASS, if lei:AssociatedEntity NOT $PRESENT

Note:  This check only verifies whether the lei:AssociatedEntity container is present. Based on the xml schema it is not possible to provide any attributes without providing the container.

## Related Checks
- C000327

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.67. Associated Entity – DEPRECATED' (www.gleif.org)

## C000322 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 85 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | None supplied |
| Classification | Relationship validation, Reference-list validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Records with legal form of a fund must be categorized as funds

**Precondition**

* lei:EntityLegalFormCode IN $ELF_FUND_LIST

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not $MUTABLE or lei:EntityLegalFormCode not in $ELF_FUND_LIST

FAIL, if lei:RegistrationStatus $MUTABLE and lei:EntityLegalFormCode in $ELF_FUND_LIST and lei:EntityCategory not FUND

PASS, if lei:RegistrationStatus $MUTABLE and lei:EntityLegalFormCode in $ELF_FUND_LIST and lei:EntityCategory FUND

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.3. Issue New LEI Fund' (wwww.gleif.org)

## C000323 3.8.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 86 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000324 |
| Classification | Relationship validation, Reference-list validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

The validation authority of a fund must be applicable for funds

**Precondition**

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID NOT IN ['RA888888', 'RA999999']

* lei:RegistrationStatus $MUTABLE

* lei:EntityCategory IN ['FUND']

* lei:LegalJurisdiction $COUNTRY_PART IN $RA_FUND_LIST/Country_Code WITH:

    * $RA_FUND_LIST/is_ValidationAuthority == 'yes'

**Condition**

* IF lei:LegalJurisdiction $COUNTRY_PART NOT $EQUALS 'US':

    * lei:ValidationAuthorityID IN $RA_FUND_LIST/Registration_Authority_Code WITH: 

        * $RA_FUND_LIST/is_ValidationAuthority == 'yes'

* IF lei:LegalJurisdiction $COUNTRY_PART $EQUALS 'US':

    * EITHER

        * lei:ValidationAuthorityID IN $RA_FUND_LIST/Registration_Authority_Code WITH: 

            * $RA_FUND_LIST/is_ValidationAuthority == 'yes'

    * OR

        * lei:OtherLegalForm IN ['Collective Investment Trust']

    * OR

        * lei:EntityLegalFormCode IN ['4FSX', 'HZEH', 'T91T']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not $MUTABLE or lei:EntityCategory not FUND or lei:LegalJurisdiction (country part) not in $RA_FUND_LIST/Country_Code with $RA_FUND_LIST/is_ValidationAuthority = 'yes' or lei:ValidationAuthorityID not present or lei:ValidationAuthorityID RA888888 or RA999999

FAIL, if lei:RegistrationStatus $MUTABLE and lei:EntityCategory FUND and lei:LegalJurisdiction (country part) in $RA_FUND_LIST/Country Code with at least one RA code has $RA_FUND_LIST/is_ValidationAuthority = 'yes' and if lei:LegalJurisdiction is not in the US lei:ValidationAuthorityID does not have $RA_FUND_LIST/is_ValidationAuthority 'yes' or if lei:LegalJurisdiction is in the US lei:ValidationAuthorityID does not have $RA_FUND_LIST/is_ValidationAuthority 'yes' and lei:OtherLegalForm is not 'Collective Investment Trust' and lei:EntityLegalFormCode is not '4FSX' or 'HZEH'

PASS, if lei:RegistrationStatus $MUTABLE, lei:EntityCategory FUND, lei:LegalJurisdiction (country part) in $RA_FUND_LIST/Country Code with at least one RA code has $RA_FUND_LIST/is_ValidationAuthority = 'yes' and if lei:LegalJurisdiction is not in the US lei:ValidationAuthorityID has $RA_FUND_LIST/is_ValidationAuthority 'yes' and if lei:LegalJurisdiction is in the US lei:ValidationAuthorityID has $RA_FUND_LIST/is_ValidationAuthority 'yes' or lei:OtherLegalForm is 'Collective Investment Trust' or lei:EntityLegalFormCode is '4FSX' or 'HZEH'

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.3. Issue New LEI Fund' (wwww.gleif.org)

## C000324 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 87 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | code_lists, funds |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000323 |
| Classification | Relationship validation, Reference-list validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure registration authority only applicable for funds use correct entity category

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationAuthorityID IN $RA_FUND_LIST/Registration_Authority_Code WITH:

    * $RA_FUND_LIST/Funds_Only_RA == 'yes'

**Condition**

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not $MUTABLE or lei:RegistrationAuthorityID not present or lei:RegistrationAuthorityID not in $RA_FUND_LIST/Registration_Authority_Code with $RA_FUND_LIST/Funds_Only_RA = 'yes'

FAIL, if lei:RegistrationStatus $MUTABLE and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is in $RA_FUND_LIST/Country Code with $RA_FUND_LIST/Funds_Only_RA = 'yes' and lei:EntityCategory is not FUND

PASS, if lei:RegistrationStatus $MUTABLE and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is in $RA_FUND_LIST/Country Code with $RA_FUND_LIST/Funds_Only_RA = 'yes' and lei:EntityCategory is FUND

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.3. Issue New LEI Fund' (wwww.gleif.org)

## C000324 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 88 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists, funds |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000323 |
| Classification | Relationship validation, Reference-list validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure registration authority only applicable for funds use correct entity category

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationAuthorityID IN $RA_FUND_LIST/Registration_Authority_Code WITH:

    * $RA_FUND_LIST/Funds_Only_RA == 'yes'

**Condition**

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not $MUTABLE or lei:RegistrationAuthorityID not present or lei:RegistrationAuthorityID not in $RA_FUND_LIST/Registration_Authority_Code with $RA_FUND_LIST/Funds_Only_RA = 'yes'

FAIL, if lei:RegistrationStatus $MUTABLE and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is in $RA_FUND_LIST/Country Code with $RA_FUND_LIST/Funds_Only_RA = 'yes' and lei:EntityCategory is not FUND

PASS, if lei:RegistrationStatus $MUTABLE and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is in $RA_FUND_LIST/Country Code with $RA_FUND_LIST/Funds_Only_RA = 'yes' and lei:EntityCategory is FUND

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.3. Issue New LEI Fund' (wwww.gleif.org)

## C000326 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 89 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000237, C000240 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure relationships with status NULL have an appropriate registration status

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['NULL']

    * rr:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* IF lei:EntityCategory IN ['FUND']:

    * rr:RegistrationStatus IN ['DUPLICATE', 'ANNULLED', 'PUBLISHED']

* IF lei:EntityCategory NOT IN ['FUND']:

    * rr:RegistrationStatus IN ['DUPLICATE', 'ANNULLED']

**Expected results**

NOT_APPLICABLE, if relationship has rr:RelationshipStatus ACTIVE or INACTIVE or if rr:RelationshipStatus is NULL and rr:RegistrationStatus is PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if any relationship record with rr:RelationshipStatus NULL has rr:RegistrationStatus LAPSED, RETIRED for a child record with lei:EntityCategory FUND, or if any relationship record with rr:RelationshipStatus NULL has rr:RegistrationStatus PUBLISHED, LAPSED, RETIRED for a child record with lei:EntityCategory not FUND

PASS, if all relationship records for a record with lei:EntityCategory FUND with rr:RelationshipStatus NULL have rr:RegistrationStatus PUBLISHED, DUPLICATE or ANNULLED, or if all relationship records for a record with lei:EntityCategory not FUND with rr:RelationshipStatus NULL have rr:RegistrationStatus DUPLICATE or ANNULLED

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.24. Entity Status (updated in LEI-CDF 3.0)' (www.gleif.org)

## C000327 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 90 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, deprecated_fields |
| Workbook category | field_deprecation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityExpirationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityExpirationReason |
| Related checks | C000321 |
| Classification | Date validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Entity's expiration date and expiration reason are not populated

**Precondition**

Not supplied.

**Condition**

* lei:EntityExpirationDate NOT $PRESENT

* lei:EntityExpirationReason NOT $PRESENT

**Expected results**

FAIL, if either lei:EntityExpirationDate or lei:EntityExpirationReason is populated

PASS, if neither lei:EntityExpirationDate nor lei:EntityExpirationReason is populated

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '3.68. Entity Expiration Date – DEPRECATED' and '3.69. Entity Expiration Reason – DEPRECATED' (www.gleif.org)

## C000330 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 91 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | lifecycle, le_events |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Retired record has corresponding legal entity event

**Precondition**

* lei:RegistrationStatus IN ['RETIRED']

**Condition**

* COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:legalEntityEventType IN ['LIQUIDATION', 'INSOLVENCY', 'DISSOLUTION', 'MERGERS_AND_ACQUISITIONS', 'BANKRUPTCY', 'ABSORPTION', 'ACQUISITION_BRANCH', 'BREAKUP', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'CHANGE_LEGAL_FORM']

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE

FAIL, if lei:RegistrationStatus is RETIRED and there are no reported lei:LegalEntityEvents with lei:legalEntityEventType LIQUIDATION, INSOLVENCY, DISSOLUTION, MERGERS_AND_ACQUISITIONS, BANKRUPTCY, ABSORPTION, ACQUISITION_BRANCH, BREAKUP, TRANSFORMATION_BRANCH_TO_SUBSIDIARY or CHANGE_LEGAL_FORM or lei:LegalEntityEvent/@event_status COMPLETED

PASS, if lei:RegistrationStatus is RETIRED and there is at least one reported lei:LegalEntityEvent with lei:legalEntityEventType LIQUIDATION, INSOLVENCY, DISSOLUTION, MERGERS_AND_ACQUISITIONS, BANKRUPTCY, ABSORPTION, ACQUISITION_BRANCH, BREAKUP, TRANSFORMATION_BRANCH_TO_SUBSIDIARY or CHANGE_LEGAL_FORM and lei:LegalEntityEvent/@event_status COMPLETED

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '2.3.2. Changes in Registration Status due to Legal Entity Events' (www.gleif.org)

## C000331 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 92 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Duplicate and annulled relationships have status null

**Precondition**

* rr:RegistrationStatus IN ['DUPLICATE', 'ANNULLED']

**Condition**

* rr:RelationshipStatus IN ['NULL']

**Expected results**

NOT_APPLICABLE, if rr:RegistrationStatus is PUBLISHED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL or RETIRED

FAIL, if rr:RegistrationStatus is DUPLICATE or ANNULLED and rr:RelationshipStatus is not NULL

PASS, if rr:RegistrationStatus is DUPLICATE or ANNULLED and rr:RelationshipStatus is NULL

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.24. Entity Status (updated in LEI-CDF 3.0)' (www.gleif.org)

## C000332 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 93 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | None supplied |
| Classification | Relationship validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Fund relationship types are only used for fund entities

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_SUBFUND_OF', 'IS_FUND-MANAGED_BY', 'IS_FEEDER_TO']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

**Condition**

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RelationshipType IS_SUBFUND_OF, IS_FUND-MANAGED_BY or IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED is included

FAIL, if at least one relationship record with rr:RelationshipType IS_SUBFUND_OF, IS_FUND-MANAGED_BY or IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED is included and lei:EntityCategory is not FUND

PASS, if at least one relationship record with rr:RelationshipType IS_SUBFUND_OF, IS_FUND-MANAGED_BY or IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED is included and lei:EntityCategory is specified as FUND

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.3. Issue New LEI Fund' (wwww.gleif.org)

## C000333 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 94 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Field-level validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

The category of the legal entity is always provided

**Precondition**

Not supplied.

**Condition**

* lei:EntityCategory $PRESENT

**Expected results**

FAIL, if lei:EntityCategory not included

PASS, if lei:EntityCategory is included

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.22. Entity Category' (www.gleif.org)

## C000334 3.4.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 95 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | language |
| Workbook category | optional_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Language information is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

**Condition**

* FOR FIELD IN [lei:LegalName, lei:LegalAddress, lei:OtherEntityName, lei:TransliteratedOtherEntityName, lei:SuccessorEntityName]:

    * /@xml:lang $PRESENT

    * FOR $ADMINISTRATIVE_LANGUAGES IN lei:LegalAddress/lei:Country:

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) == 0 AND $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) == 0:

            * /@xml:lang $PATTERN_MATCH('/^([a-z]{2})(-[A-Z]{1,8}|-[0-9]{1,3})?$/') 

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) > 0 OR $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) > 0:

            * /@xml:lang $PATTERN_MATCH('/^([a-z]){1,3}(-[A-Z]{1,8}|-[0-9]{1,3})?$/') 

* FOR FIELD IN [lei:HeadquartersAddress]:

    * /@xml:lang $PRESENT

    * FOR $ADMINISTRATIVE_LANGUAGES IN lei:HeadquartersAddress/lei:Country:

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) == 0 AND $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) == 0:

            * /@xml:lang $PATTERN_MATCH('/^([a-z]{2})(-[A-Z]{1,8}|-[0-9]{1,3})?$/') 

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) > 0 OR $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) > 0:

            * /@xml:lang $PATTERN_MATCH('/^([a-z]){1,3}(-[A-Z]{1,8}|-[0-9]{1,3})?$/') 

* FOR FIELD IN [lei:OtherAddress]:

    * /@xml:lang $PRESENT

    * FOR $ADMINISTRATIVE_LANGUAGES IN lei:OtherAddress/lei:Country:

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) == 0 AND $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) == 0:

            * /@xml:lang $PATTERN_MATCH '/^([a-z]{2})(-[A-Z]{1,8}|-[0-9]{1,3})?$/' 

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) > 0 OR $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) > 0:

            * /@xml:lang $PATTERN_MATCH '/^([a-z]){1,3}(-[A-Z]{1,8}|-[0-9]{1,3})?$/' 

* FOR FIELD IN [lei:TransliteratedOtherAddress]:

    * /@xml:lang $PRESENT

    * FOR $ADMINISTRATIVE_LANGUAGES IN lei:TransliteratedOtherAddress/lei:Country:

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) == 0 AND $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) == 0:

            * /@xml:lang $PATTERN_MATCH '/^([a-z]{2})(-[A-Z]{1,8}|-[0-9]{1,3})?$/' 

        * IF $COUNT($LANGUAGE_ISO_3166_1_ALPHA_2 NOT $PRESENT) > 0 OR $COUNT(REGIONAL_LANGUAGE_LIST/jurisdiction) > 0:

            * /@xml:lang $PATTERN_MATCH '/^([a-z]){1,3}(-[A-Z]{1,8}|-[0-9]{1,3})?$/'

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and language tag is not provided or not in accordance to the IETF BCP 47 format for any of provided lei:LegalName, lei:LegalAddress, lei:HeadquartersAddress, lei:OtherEntityName, lei:TransliteratedOtherEntityName, lei:OtherAddress, lei:TransliteraterOtherAddress and lei:SuccessorEntityName

PASS, if lei:RegistationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and language tag is provided in accordance to the IETF BCP 47 format for all provided lei:LegalName, lei:LegalAddress, lei:HeadquartersAddress, lei:OtherEntityName, lei:TransliteratedOtherEntityName, lei:OtherAddress, lei:TransliteraterOtherAddress and lei:SuccessorEntityName

Note:  An alpha_2 language code is expected for most countries. For countries where an official language has only an alpha_3 language code, that code is also accepted.

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.9 Language, translation and transliteration' (www.gleif.org)

ROC policy 'A Common Data Format for Pre-LOUs to Use for Sharing or Publication of Data, part 1' (https://www.leiroc.org/publications/gls/lou_20140224.pdf)

## C000335 3.5.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 96 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang |
| Related checks | C000378, C000419, C000475 |
| Classification | CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

At least one character in the legal and other entity names is provided in local alphabet

**Precondition**

* EITHER

    * lei:LegalName/@xml:lang $PRESENT

    * lei:LegalName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

    * lei:LegalName $ALPHABETICAL

* OR

    * COUNT(lei:OtherEntityNames) > 0 WITH:

        * lei:OtherEntityName/@xml:lang $PRESENT

        * lei:OtherEntityName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

        * lei:OtherEntityName/@xml:lang $ALPHABETICAL

**Condition**

* lei:LegalName $PATTERN_MATCH $LANGUAGE_CHARACTERS_LIST/language

* FOR ALL-APPLICABLE lei:OtherEntityNames:

    * lei:OtherEntityName $PATTERN_MATCH $LANGUAGE_CHARACTERS_LIST/language

**Expected results**

NOT_APPLICABLE, if lei:LegalName/@xml:lang is not present or lei:LegalName/@xml:lang is not in scope or if lei:LegalName consists only of numbers and punctuation characters or there are no lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or all lei:OtherEntityNames consist only of numbers and punctuation characters

FAIL, if lei:LegalName/@xml:lang is present and lei:LegalName/@xml:lang is in scope and lei:LegalName does not only consist of numbers and punctuation characters or there are lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or lei:OtherEntityName not only consisting of numbers and punctuation characters and none of the characters in lei:LegalName lie within the unicode range associated with lei:LegalName/@xml:lang or none of the characters in applicable lei:OtherEntityNames lie within the unicode range associated with lei:OtherEntityName/@xml:lang

PASS, if lei:LegalName/@xml:lang is present and lei:LegalName/@xml:lang is in scope and lei:LegalName does not only consist of numbers and punctuation characters or there are lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or lei:OtherEntityName not only consisting of numbers and punctuation characters and at least one of the characters in all in-scope names lie within the unicode range associated with the corresponding @xml:lang

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '3.10. Legal Name', '3.11 Other Entity Names' (www.gleif.org)

## C000337 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 97 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI |
| Related checks | C000173, C000182, C000298, C000395, C000502 |
| Classification | Relationship validation, Date validation, Published-record validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

No successor LEI code references the LEI code in the current LEI Record

**Precondition**

* lei:SuccessorLEI $PRESENT

**Condition**

* FOR lei:SuccessorLEI:

    * lei:SuccessorLEI NOT $EQUALS lei:LEI

**Expected results**

NOT_APPLICABLE, if lei:SuccessorLEI not present

FAIL, if any lei:SuccessorLEI is identical to the lei:LEI of the current record

PASS, if all lei:SuccessorLEI are not equal to the lei:LEI of the current record

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.27. Successor Entity (updated in LEI-CDF 3.1)' (www.gleif.org)

## C000339 3.5.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 98 |
| Tag | Consultation |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000340, C000341, C000342 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not yet listed validation authority is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationAuthorityID IN ['RA777777', 'RA888888']

**Condition**

* lei:OtherValidationAuthorityID $PRESENT

* lei:OtherValidationAuthorityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:OtherValidationAuthorityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:ValidationAuthorityID is not RA777777 or RA888888

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is either RA777777 or RA888888 and lei:OtherValidationAuthorityID is not present or a placeholder term

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is either RA777777 or RA888888 and lei:OtherValidationAuthorityID is present and not a placeholder term

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000339 3.3.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 99 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000340, C000341, C000342 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not yet listed validation authority is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationAuthorityID IN ['RA777777', 'RA888888']

**Condition**

* lei:OtherValidationAuthorityID $PRESENT

* lei:OtherValidationAuthorityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:OtherValidationAuthorityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:ValidationAuthorityID is not RA777777 or RA888888

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is either RA777777 or RA888888 and lei:OtherValidationAuthorityID is not present or a placeholder term

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is either RA777777 or RA888888 and lei:OtherValidationAuthorityID is present and not a placeholder term

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000340 3.9.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 100 |
| Tag | Consultation |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName |
| Related checks | C000339, C000341, C000342 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not yet listed registration authority is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID IN ['RA888888']

**Condition**

* lei:OtherRegistrationAuthorityID $PRESENT

* lei:OtherRegistrationAuthorityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:OtherRegistrationAuthorityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

* $NORMALIZED(lei:OtherRegistrationAuthorityID) NOT $PATTERN_MATCH('/^RA\d{6}$/')

* $NORMALIZED(lei:OtherRegistrationAuthorityID) NOT $PATTERN_MATCH('/^[0-9]+$/')

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED lei:LegalName

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not RA888888

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:OtherRegistrationAuthorityID is not present or a placeholder term or has the format of an RA Code or is only made of numbers or is equal to the normalized lei:LegalName

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:OtherRegistrationAuthorityID is present and not a placeholder term and does not have the format of an RA Code and is not only made of numbers and is not equal to the normalized lei:LegalName

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000340 3.6.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 101 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName |
| Related checks | C000339, C000341, C000342 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not yet listed registration authority is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID IN ['RA888888']

**Condition**

* lei:OtherRegistrationAuthorityID $PRESENT

* lei:OtherRegistrationAuthorityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:OtherRegistrationAuthorityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

* $NORMALIZED(lei:OtherRegistrationAuthorityID) NOT $PATTERN_MATCH('/^RA\d{6}$/') 

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED lei:LegalName

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not RA888888

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:OtherRegistrationAuthorityID is not present or a placeholder term or has the format of an RA Code or is equal to the normalized lei:LegalName

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:OtherRegistrationAuthorityID is present and not a placeholder term and does not have the format of an RA Code and is not equal to the normalized lei:LegalName

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000341 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 102 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID |
| Related checks | C000339, C000340, C000342 |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for validation authority is provided only when suited

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationAuthorityID $PRESENT

* lei:OtherValidationAuthorityID $PRESENT

**Condition**

* lei:ValidationAuthorityID IN ['RA777777', 'RA888888']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:ValidationAuthorityID is not present or if lei:OtherValidationAuthorityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is present and lei:OtherValidationAuthorityID is present and lei:ValidationAuthorityID is neither RA777777 nor RA888888

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is present and lei:OtherValidationAuthorityID is present and lei:ValidationAuthorityID is either RA777777 or RA888888

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000342 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 103 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID |
| Related checks | C000339, C000340, C000341 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for registration authority is provided only when suited

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID $PRESENT

* lei:OtherRegistrationAuthorityID $PRESENT

**Condition**

* lei:RegistrationAuthorityID IN ['RA888888']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not present or if lei:OtherRegistrationAuthorityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is present and lei:OtherRegistrationAuthorityID is present and lei:RegistrationAuthorityID is not RA888888

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is present and lei:OtherRegistrationAuthorityID is present and lei:RegistrationAuthorityID is RA888888

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List'

## C000343 3.5.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 104 |
| Tag | Consultation |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName |
| Related checks | C000344 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not listed entity legal form code is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:EntityLegalFormCode IN ['8888', '9999']

**Condition**

* lei:OtherLegalForm $PRESENT

* lei:OtherLegalForm NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

* lei:OtherLegalForm $ALPHABETICAL

* lei:OtherLegalForm NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST/Applicable_for_OtherLegalForm == yes)

* EITHER

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED lei:LegalName

* OR

    * lei:LegalName $EQUALS_NORMALIZED 'TRUST'

    * lei:OtherLegalForm $EQUALS_NORMALIZED 'TRUST'

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not 8888 or 9999

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is 8888 or 9999 and lei:OtherLegalForm is not present or a placeholder term or lei:OtherLegalForm only consists of punctuation characters or lei:OtherLegalForm only consists of numbers or lei:OtherLegalForm equals the normalized legal name and lei:OtherLegalForm is not 'TRUST' (normalized)

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is 8888 or 9999 and lei:OtherLegalForm is present and not a placeholder term and lei:OtherLegalForm not only consists of punctuation characters and lei:OtherLegalForm not only consists of numbers and lei:OtherLegalForm does not equal the normalized legal name or lei:OtherLegalForm is 'TRUST' (normalized)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000343 3.3.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 105 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName |
| Related checks | C000344 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Additional information for not listed entity legal form code is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:EntityLegalFormCode IN ['8888', '9999']

**Condition**

* lei:OtherLegalForm $PRESENT

* lei:OtherLegalForm NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

* lei:OtherLegalForm $ALPHABETICAL

* lei:OtherLegalForm NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST/Applicable_for_OtherLegalForm == yes)

* EITHER

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED lei:LegalName

* OR

    * lei:LegalName $EQUALS_NORMALIZED 'TRUST'

    * lei:OtherLegalForm $EQUALS_NORMALIZED 'TRUST'

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not 8888 or 9999

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is 8888 or 9999 and lei:OtherLegalForm is not present or a placeholder term or lei:OtherLegalForm only consists of punctuation characters or lei:OtherLegalForm only consists of numbers or lei:OtherLegalForm equals the normalized legal name and lei:OtherLegalForm is not 'TRUST' (normalized)

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is 8888 or 9999 and lei:OtherLegalForm is present and not a placeholder term and lei:OtherLegalForm not only consists of punctuation characters and lei:OtherLegalForm not only consists of numbers and lei:OtherLegalForm does not equal the normalized legal name or lei:OtherLegalForm is 'TRUST' (normalized)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000344 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 106 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | redundancy |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | C000343 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Reserved ELF code is used when Other Legal Form is provided

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:EntityLegalFormCode $PRESENT

* lei:OtherLegalForm $PRESENT

* IF lei:LegalJurisdiction $STARTS_WITH('US'):

    * lei:OtherLegalForm NOT IN ['Collective Investment Trust']

**Condition**

* lei:EntityLegalFormCode IN ['8888', '9999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not present or if lei:OtherLegalForm is not present or if lei:LegalJurisdiction is in the US and lei:OtherLegalForm is 'Collective Investment Trust'

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherLegalForm is present and if lei:OtherLegalForm is not 'Collective Investment Trust' for lei:LegalJurisdiction in the US and lei:EntityLegalFormCode is not in ['8888', '9999']

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherLegalForm is present and if lei:OtherLegalForm is not 'Collective Investment Trust' for lei:LegalJurisdiction in the US and lei:EntityLegalFormCode is in ['8888', '9999']

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000345 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 107 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, corroboration |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationSources |
| Related checks | C000279, C000280 |
| Classification | Duplicate detection, Reference-list validation, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify expected level of validation for entities with not yet verified and accepted registration authority

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthorityID IN ['RA888888']

**Condition**

* IF lei:ValidationAuthorityID IN ['RA777777']:

    * lei:ValidationSources IN ['PARTIALLY_CORROBORATED', 'FULLY_CORROBORATED']

* IF lei:ValidationAuthorityID NOT IN ['RA777777']:

    * lei:ValidationSources IN ['ENTITY_SUPPLIED_ONLY']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not RA888888

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:ValidationAuthorityID is RA777777 and lei:ValidationSources is not FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthorityID is not RA777777 and lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is RA888888 and lei:ValidationAuthorityID is RA777777 and lei:ValidationSources is FULLY_CORROBORATED or PARTIALLY_CORROBORATED or if lei:ValidationAuthorityID is not RA777777 and lei:ValidationSources is ENTITY_SUPPLIED_ONLY

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.5.8 ValidationSourcesEnum Code List' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

ROC document 'Principles to be Observed by Pre-LOUs that Wish to Integrate into the Interim Global Entity Identifier System (GLEIS)' (https://www.leiroc.org/publications/gls/lou_20150129.pdf)

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000346 3.6.17

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 108 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000276, C000347 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity's validation number has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:ValidationAuthorityID is not on Registration Authority Format List or if lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is included in Registration Authority Format List and lei:ValidationAuthorityEntityID is does not match with the pattern defined for this lei:ValidationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is included in Registration Authority Format List and lei:ValidationAuthorityEntityID matches with the pattern defined for this lei:ValidationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000346 3.9.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 109 |
| Tag | Consultation |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000276, C000347 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity's validation number has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:ValidationAuthorityID is not on Registration Authority Format List or if lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is included in Registration Authority Format List and lei:ValidationAuthorityEntityID is does not match with the pattern defined for this lei:ValidationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:ValidationAuthorityID is included in Registration Authority Format List and lei:ValidationAuthorityEntityID matches with the pattern defined for this lei:ValidationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000347 3.9.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 110 |
| Tag | Consultation |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000276, C000346 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity's validation number in additional validation authorities has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:OtherValidationAuthorities $PRESENT

* lei:OtherValidationAuthority/lei:ValidationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* FOR lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:OtherValidationAuthorities not present or if all lei:OtherValidationAuthority/lei:ValidationAuthorityID not on Registration Authority Format List or if no lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherValidationAuthorities is present and any lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in Registration Authority Format List and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is does not match with the pattern defined for this lei:OtherValidationAuthority/lei:ValidationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherValidationAuthorities is present and any lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in Registration Authority Format List and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined for this lei:OtherValidationAuthority/lei:ValidationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000347 3.6.17

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 111 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000276, C000346 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity's validation number in additional validation authorities has the expected local format

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:OtherValidationAuthorities $PRESENT

* lei:OtherValidationAuthority/lei:ValidationAuthorityID IN $RA_FORMAT_LIST/registration_authority

* lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* FOR lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, DUPLICATE or ANNULLED or if lei:OtherValidationAuthorities not present or if all lei:OtherValidationAuthority/lei:ValidationAuthorityID not on Registration Authority Format List or if no lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherValidationAuthorities is present and any lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in Registration Authority Format List and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is does not match with the pattern defined for this lei:OtherValidationAuthority/lei:ValidationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:OtherValidationAuthorities is present and any lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in Registration Authority Format List and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined for this lei:OtherValidationAuthority/lei:ValidationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000348 3.9.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 112 |
| Tag | Consultation |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000349, C000350 |
| Classification | Date validation, Reference-list validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Local identifier are provided and plausible for validation

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:ValidationAuthorityID $PRESENT

* EITHER

    * lei:ValidationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* lei:ValidationAuthorityEntityID $PRESENT

* lei:ValidationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:ValidationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED or if lei:ValidationAuthorityID is not present or if lei:ValidationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:ValidationAuthorityEntityID and if lei:ValidationAuthorityEntityID is missing, a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:ValidationAuthorityEntityID and if lei:ValidationAuthorityEntityID is present, not a placeholder value and consists not only of punctuation characters

Note:  Placeholder values are 'NOT AVAILABLE', 'N.A.', 'N.A', 'N/A', 'N A', 'N.V', 'N.V.', 'N V', 'EXENTO', 'EXENTA', 'NO SUJETO', '0' - case-insensitive

## Related Checks
- C000310
- C000349
- C000350

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000348 3.7.12

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 113 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000349, C000350 |
| Classification | Date validation, Reference-list validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Local identifier are provided and plausible for validation

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:ValidationAuthorityID $PRESENT

* EITHER

    * lei:ValidationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:ValidationAuthorityEntityID $PRESENT

**Condition**

* lei:ValidationAuthorityEntityID $PRESENT

* lei:ValidationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* lei:ValidationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED or if lei:ValidationAuthorityID is not present or if lei:ValidationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:ValidationAuthorityEntityID and if lei:ValidationAuthorityEntityID is missing, a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:ValidationAuthorityEntityID and if lei:ValidationAuthorityEntityID is present, not a placeholder value and consists not only of punctuation characters

Note:  Placeholder values are 'NOT AVAILABLE', 'N.A.', 'N.A', 'N/A', 'N A', 'N.V', 'N.V.', 'N V', 'EXENTO', 'EXENTA', 'NO SUJETO', '0' - case-insensitive

## Related Checks
- C000310
- C000349
- C000350

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000349 3.6.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 114 |
| Tag | Consultation |
| Criterion | ACCESSIBILITY |
| Subject area | general, corroboration |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000348, C000350, C000376 |
| Classification | Date validation, Reference-list validation, External-data validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Authoritative Source Check for OtherValidationAuthorities

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherValidationAuthority/lei:ValidationAuthorityID $PRESENT

* EITHER

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

**Condition**

FOR ALL-APPLICABLE lei:OtherValidationAuthority:

    * $NORMALIZED(lei:OtherValidationAuthority/lei:ValidationAuthorityID) NOT $PATTERN_MATCH('/^[0-9]+$/')

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED or lei:OtherValidationAuthority/lei:ValidationAuthorityID is not present or lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED and lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is only made of numbers or if lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is missing or a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED and lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is not only made of numbers and if lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is present and not a placeholder value and consists not only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000349 3.3.12

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 115 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, corroboration |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000348, C000350, C000376 |
| Classification | Date validation, Reference-list validation, External-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Authoritative Source Check for OtherValidationAuthorities

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherValidationAuthority/lei:ValidationAuthorityID $PRESENT

* EITHER

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID NOT IN $NO_ENTITY_ID_LIST

* OR

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST WITH:

        * $NO_ENTITY_ID_LIST/Entity_ID_available == 'sometimes'

        * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

**Condition**

FOR ALL-APPLICABLE lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PRESENT

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED or lei:OtherValidationAuthority/lei:ValidationAuthorityID is not present or lei:OtherValidationAuthority/lei:ValidationAuthorityID is included in the No Entity ID List among RA codes for which an entity ID is never available or sometimes available and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus is ISSUED and lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID and if lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is missing or a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus is ISSUED and lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is not included in the No Entity ID List or is among RA codes for which an entity ID is sometimes available with provided lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID and if lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is present and not a placeholder value and consists not only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.46. Validation Authority Entity ID' (www.gleif.org)

## C000350 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 116 |
| Tag | Consultation |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000310, C000348, C000349, C000375, C000376 |
| Classification | Reference-list validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No local identifier is provided when authoritative source does not provide any identifier

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationAuthorityID IN $NO_ENTITY_ID_LIST/RA_Code WITH:

    * $NO_ENTITY_ID_LIST/Entity_ID_available == 'never'

**Condition**

* lei:RegistrationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:RegistrationAuthorityID is not present or if lei:RegistrationAuthorityID is not included in the No Entity ID List among RA codes for which an entity ID is never available

FAIL, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:RegistrationAuthorityEntityID is present

PASS, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:RegistrationAuthorityEntityID is not present

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000350 3.1.4

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 117 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | C000310, C000348, C000349, C000375, C000376 |
| Classification | Reference-list validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No local identifier is provided when authoritative source does not provide any identifier

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationAuthorityID IN $NO_ENTITY_ID_LIST/RA_Code WITH:

    * $NO_ENTITY_ID_LIST/Entity_ID_available == 'never'

**Condition**

* lei:RegistrationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:RegistrationAuthorityID is not present or if lei:RegistrationAuthorityID is not included in the No Entity ID List among RA codes for which an entity ID is never available

FAIL, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:RegistrationAuthorityEntityID is present

PASS, if lei:RegistrationStatus is ISSUED, lei:RegistrationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:RegistrationAuthorityEntityID is not present

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000351 3.5.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 118 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, addresses, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000075, C000352, C000464 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Appropriate code in headquarters address region

**Precondition**

* lei:HeadquartersAddress/lei:Region $PRESENT

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:HeadquartersAddress/lei:Region IN $ISO_3166_2

**Expected results**

NOT_APPLICABLE, if lei:HeadquartersAddress/lei:Region is not present or lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:HeadquartersAddress/lei:Region included and not a sub-division code from the ISO 3166-2 code list

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:HeadquartersAddress/lei:Region included and a sub-division code from the ISO 3166-2 code list

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.12 RegionCode Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000352 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 119 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, addresses, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000076, C000351 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Appropriate code in headquarters address country

**Precondition**

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:HeadquartersAddress/lei:Country IN ['XK', $ISO_3166_1_ALPHA_2]

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:HeadquartersAddress/lei:Country is not 'XK' or an officially assigned country code from the ISO 3166-1 code list in alpha-2 format

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:HeadquartersAddress/lei:Country is on the ISO 3166-1 country code list alpha-2 format with status 'officially-assigned' (CSV file) or 'XK'

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.12 RegionCode Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000353 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 120 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | level2, redundancy |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

There is only one single instance of type relationship period per relationship

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT(rr:RelationshipPeriod) == 1 WITH:

        * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

**Expected results**

NOT_APPLICABLE, if no relationship with rr:PeriodType RELATIONSHIP_PERIOD is present

FAIL, if at least one relationship with more than one rr:PeriodType with RELATIONSHIP_PERIOD is present

PASS, if all applicable relationships have exactly one rr:PeriodType with RELATIONSHIP_PERIOD is present

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.51. Relationship Periods' (www.gleif.org)

## C000355 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 121 |
| Tag | Report |
| Criterion | TIMELINESS |
| Subject area | general, dates |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate |
| Related checks | C000315, C000356 |
| Classification | Relationship validation, Date validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Entity creation date is plausible

**Precondition**

* lei:EntityCategory NOT IN ['FUND']

* lei:EntityCreationDate $PRESENT

**Condition**

* lei:LEIHeader/lei:ContentDate + $TIME_INTERVAL('30 D') >= lei:EntityCreationDate

**Expected results**

NOT_APPLICABLE, if lei:EntityCreationDate is missing or if lei:EntityCategory is FUND

FAIL, if lei:EntityCreationDate is populated and if lei:EntityCategory is not FUND and the lei:EntityCreationDate is larger than lei:LEIHeader/lei:ContentDate plus 30 days

PASS, if lei:EntityCreationDate is populated and if lei:EntityCategory is not FUND and the lei:EntityCreationDate is smaller than lei:LEIHeader/lei:ContentDate plus 30 days

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.26 Entity Creation Date' (wwww.gleif.org)"

## C000355 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 122 |
| Tag | Consultation |
| Criterion | TIMELINESS |
| Subject area | general, dates |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate |
| Related checks | C000315, C000356 |
| Classification | Date validation, CDF structural validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Entity creation date is plausible

**Precondition**

* lei:EntityCreationDate $PRESENT

**Condition**

* lei:LEIHeader/lei:ContentDate + $TIME_INTERVAL('30 D') >= lei:EntityCreationDate

**Expected results**

NOT_APPLICABLE, if lei:EntityCreationDate is missing

FAIL, if lei:EntityCreationDate is populated and the lei:EntityCreationDate is larger than lei:LEIHeader/lei:ContentDate plus 30 days

PASS, if lei:EntityCreationDate is populated and the lei:EntityCreationDate is smaller than lei:LEIHeader/lei:ContentDate plus 30 days

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.26 Entity Creation Date' (wwww.gleif.org)"

## C000356 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 123 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | general, dates |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000315, C000355 |
| Classification | Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Plausible entity creation date for funds in formation

**Precondition**

* lei:EntityCreationDate NOT $PRESENT

* EITHER

    * lei:NextRenewalDate >= $DATETIME('2023-06-01T00:00:00+00:00')

* OR 

    * lei:InitialRegistrationDate >= $DATETIME('2022-04-01T00:00:00+00:00')

**Condition**

* lei:EntityStatus IN ['NULL']

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if the LEI record has lei:InitialRegistrationDate before 2022-04-01T00:00:00+00:00 and if lei:NextRenewalDate is before 2023-06-01T00:00:00+00:00 or if lei:EntityCreationDate is included

FAIL, if LEI record has lei:InitialRegistrationDate after 2022-04-01T00:00:00+00:00 or if lei:NextRenewalDate is after 2023-06-01T00:00:00+00:00 and lei:EntityCreationDate is missing and lei:EntityStatus is not NULL and lei:Entitycategory is not FUND

PASS, if LEI record has lei:InitialRegistrationDate after 2022-04-01T00:00:00+00:00 or if lei:NextRenewalDate is after 2023-06-01T00:00:00+00:00 and lei:EntityCreationDate is missing and lei:EntityStatus is NULL and lei:Entitycategory is FUND

Note:  The date used in the precondition was selected as the date, when LEI-CDF 3.1 becomes effective

## Related Checks
- C000315
- C000355

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '3.25. Entity Creation Date' and '4.4. Issue New LEI – Fund in formation' (wwww.gleif.org)

## C000359 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 124 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntitySubCategory |
| Related checks | None supplied |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure plausible usage of entity subcategories values for government entities

**Precondition**

* lei:EntitySubCategory $PRESENT

* lei:EntitySubCategory IN ['CENTRAL_GOVERNMENT', 'STATE_GOVERNMENT', 'LOCAL_GOVERNMENT', 'SOCIAL_SECURITY']

**Condition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY']

**Expected results**

NOT_APPLICABLE, if lei:EntitySubCategory is not provided or if the lei:EntitySubCategory value is different from CENTRAL_GOVERNMENT, STATE_GOVERNMENT, LOCAL_GOVERNMENT or SOCIAL_SECURITY

FAIL, if lei:EntitySubCategory is provided and if the lei:EntitySubCategory value is CENTRAL_GOVERNMENT, STATE_GOVERNMENT, LOCAL_GOVERNMENT or SOCIAL_SECURITY and lei:EntityCategory is not RESIDENT_GOVERNMENT_ENTITY

PASS, if lei:EntitySubCategory is provided and if the lei:EntitySubCategory value is CENTRAL_GOVERNMENT, STATE_GOVERNMENT, LOCAL_GOVERNMENT or SOCIAL_SECURITY and lei:EntityCategory is RESIDENT_GOVERNMENT_ENTITY

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.23. EntitySubCategory' (www.gleif.org)

## C000360 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 125 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipQualifiers/rr:RelationshipQualifier/rr:QualifierCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | None supplied |
| Classification | Relationship validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Appropriate usage of government accounting standard

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

    * rr:QualifierCategory IN ['GOVERNMENT_ACCOUNTING_STANDARD']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED', 'RETIRED']

**Condition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY', 'INTERNATIONAL_ORGANIZATION']

**Expected results**

NOT_APPLICABLE, if there are no parent relationships with rr:QualifierCategory GOVERNMENT_ACCOUNTING_STANDARD

FAIL, if record has at least one parent relationship with rr:QualifierCategory GOVERNMENT_ACCOUNTING_STANDARD and the lei:EntityCategory is neither RESIDENT_GOVERNMENT_ENTITY nor INTERNATIONAL_ORGANIZATION

PASS, if record has at least one parent relationship with rr:QualifierCategory GOVERNMENT_ACCOUNTING_STANDARD and the lei:EntityCategory is either RESIDENT_GOVERNMENT_ENTITY or INTERNATIONAL_ORGANIZATION

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.53. Relationship Qualifiers' (www.gleif.org)

## C000361 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 126 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, gov_entities |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | None supplied |
| Classification | Relationship validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

The parent entity of a government entity is also a government entity

**Precondition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * lei:LEI $EQUALS rr:EndNode/rr:NodeID

    * $END_NODE_RECORD $VALID

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS:

    * $END_NODE_RECORD lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not RESIDENT_GOVERNMENT_ENTITY or no PUBLISHED or LAPSED relationship records reported with valid end node being part of the LEI pool

FAIL, if lei:EntityCategory is RESIDENT_GOVERNMENT_ENTITY any end node of reported PUBLISHED or LAPSED relationships has a valid LEI, but not lei:EntityCategory RESIDENT_GOVERNMENT_ENTITY

PASS, if lei:EntityCategory and the end nodes for all reported PUBLISHED and LAPSED relationship records with valid LEI have lei:EntityCategory RESIDENT_GOVERNMENT_ENTITY

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000362 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 127 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Relationship validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Start and end node in a relationship fit the entity category for international organizations

**Precondition**

* lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * $END_NODE_RECORD $VALID

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $END_NODE_RECORD lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not INTERNATIONAL_ORGANIZATION or no relationships present with rr:RegistrationStatus PUBLISHED or LAPSED or rr:EndNode/rr:NodeID is not present in LEI pool

FAIL, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and relationship is present with rr:RegistrationStatus PUBLISHED or LAPSED and rr:EndNode/rr:NodeID is present in LEI pool and at least one applicable LEI Records with lei:LEI == rr:EndNode/rr:NodeID does not have lei:EntityCategory INTERNATIONAL_ORGANIZATION

PASS, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and relationship is present with rr:RegistrationStatus PUBLISHED or LAPSED and rr:EndNode/rr:NodeID is present in LEI pool and all applicable LEI Records with lei:LEI == rr:EndNode/rr:NodeID have lei:EntityCategory INTERNATIONAL_ORGANIZATION

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000363 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 128 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | level2, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Relationship validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Government entities use appropriate relationship exception reasons

**Precondition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY']

* $COUNT($REPORTED_EXCEPTIONS) > 0

**Condition**

* FOR ALL-APPLICABLE $REPORTED_EXCEPTIONS:

    * repex:ExceptionReason IN ['NO_KNOWN_PERSON', 'NO_LEI']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not RESIDENT_GOVERNMENT_ENTITY or the there are no declared relationship exceptions

FAIL, if lei:EntityCategory is RESIDENT_GOVERNMENT_ENTITY and at least one declared relationship exception has a repex:ExceptionReason different from NO_KNOWN_PERSON and NO_LEI

PASS, if lei:EntityCategory is RESIDENT_GOVERNMENT_ENTITY and all declared relationship exceptions have a repex:ExceptionReason NO_KNOWN_PERSON or NO_LEI

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.6. Issue New LEI – Government entity' (www.gleif.org)

## C000365 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 129 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType |
| Related checks | None supplied |
| Classification | Relationship validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

No accounting periods are present for funds

**Precondition**

* lei:EntityCategory IN ['FUND']

* $COUNT($REPORTED_FUND_RELATIONSHIPS) > 0

**Condition**

* FOR ALL-APPLICABLE $REPORTED_FUND_RELATIONSHIPS:

    * $COUNT(rr:RelationshipPeriod) == 0 WITH:

        * rr:PeriodType IN ['ACCOUNTING_PERIOD']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not FUND or no $REPORTED_FUND_RELATIONSHIPS present

FAIL, if lei:EntityCategory is FUND and $REPORTED_FUND_RELATIONSHIPS present and RelationshipPeriod with rr:PeriodType ACCOUNTING_PERIOD present

PASS, if lei:EntityCategory is FUND and $REPORTED_FUND_RELATIONSHIPS present and RelationshipPeriod with rr:PeriodType ACCOUNTING_PERIOD not present

**Rationale**

State Transition and Validation Rules for Common Data File formats chapter '3.51. Relationship Periods' (www.gleif.org)

## C000366 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 130 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate |
| Related checks | None supplied |
| Classification | Relationship validation, Date validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Ensure plausible start date for relationship periods

**Precondition**

* lei:EntityCreationDate $PRESENT

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['ANNULLED', 'PENDING_ARCHIVAL', 'PENDING_TRANSFER']

    * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

    * rr:StartDate $PRESENT

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:StartDate >= lei:EntityCreationDate

**Expected results**

NOT_APPLICABLE, if lei:EntityCreationDate is not populated or no relationship with rr:StartDate for rr:PeriodType RELATIONSHIP_PERIOD is provided or rr:RegistrationStatus is ANNULLED, PENDING_ARCHIVAL or PENDING_TRANSFER

FAIL, if lei:EntityCreationDate is populated and at least one relationship with rr:StartDate for rr:PeriodType RELATIONSHIP_PERIOD is provided and rr:RegistrationStatus is not ANNULLED, PENDING_ARCHIVAL or PENDING_TRANSFER and at least one rr:StartDate is earlier than lei:EntityCreationDate

PASS, if lei:EntityCreationDate is populated and at least one relationship with rr:StartDate for rr:PeriodType RELATIONSHIP_PERIOD is provided and rr:RegistrationStatus is not ANNULLED, PENDING_ARCHIVAL or PENDING_TRANSFER and all rr:StartDate are equal to or later than lei:EntityCreationDate

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000369 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 131 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | gov_entities, code_lists |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID |
| Related checks | None supplied |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Appropriate usage of reserved codes for public legal documents

**Precondition**

* EITHER

    * lei:RegistrationAuthorityID $PRESENT

    * lei:ValidationAuthorityID IN ['RA777777']

* OR

    * lei:RegistrationAuthorityID $PRESENT

    * lei:OtherValidationAuthority $PRESENT

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA777777']

**Condition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY', 'INTERNATIONAL_ORGANIZATION']

* lei:RegistrationAuthorityID IN ['RA888888', 'RA999999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationAuthorityID is not present or lei:ValidationAuthorityID is not RA777777 or if lei:OtherValidationAuthority is provided and lei:OtherValidationAuthority/lei:ValidationAuthorityID is not RA777777

FAIL, if lei:ValidationAuthorityID or any lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA777777 and lei:EntityCategory is not RESIDENT_GOVERNMENT_ENTITY or INTERNATIONAL_ORGANIZATION or lei:RegistrationAuthorityID is not RA888888 or RA999999

PASS, if lei:ValidationAuthorityID or any lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA777777 and lei:EntityCategory is RESIDENT_GOVERNMENT_ENTITY or INTERNATIONAL_ORGANIZATION and lei:RegistrationAuthorityID is either RA888888 or RA999999

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '2.2.3. Application of GLEIF Registration Authorities List' (www.gleif.org)

## C000370 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 132 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | general, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | None supplied |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Appropriate usage of special codes for legal jurisdiction

**Precondition**

* lei:LegalJurisdiction IN ['EU','UN','XX']

**Condition**

* lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

**Expected results**

NOT_APPLICABLE, if lei:LegalJurisdiction is not EU, UN or XX

FAIL, if lei:LegalJurisdiction is EU, UN or XX and lei:EntityCategory is not INTERNATIONAL_ORGANIZATION

PASS, if lei:LegalJurisdiction is EU, UN or XX and lei:EntityCategory is INTERNATIONAL_ORGANIZATION

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.7. Issue New LEI – International organization' (www.gleif.org)

## C000371 3.0.6

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 133 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI |
| Related checks | C000372 |
| Classification | Relationship validation, Date validation, Historical-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All successors of all completed legal entity events are listed

**Precondition**

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * lei:AffectedField WITH:

        * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName', '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI']

**Condition**

* EITHER

    * FOR ALL-APPLICABLE lei:AffectedField:

        * lei:AffectedField WITH:

            * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI'] == lei:SuccessorEntity/lei:SuccessorLEI

        * lei:AffectedField WITH:

            * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName'] == lei:SuccessorEntity/lei:SuccessorEntityName

* OR

    * FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

        * $COUNT($REFERRED_EVENT) > 0 WITH:

            * $REFERRED_EVENT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

            * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

            * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

            * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

            * lei:AffectedField/@field_xpath == $REFERRED_EVENT $FIELD_XPATH

            * lei:field_xpath == $REFERRED_EVENT $lei:field_xpath

**Expected results**

NOT_APPLICABLE, if no lei:LegalEntityEvent with /@event_status COMPLETED and lei:AffectedField with field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity is present

FAIL, if at least one lei:LegalEntityEvent with /@event_status COMPLETED and lei:AffectedField with field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName is present but not listed in the lei:SuccessorEntity container and not listed in any event with /@event_status WITHDRAWN_CANCELLED or at least one lei:LegalEntityEvent with /@event_status COMPLETED and lei:AffectedField with field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI is present but not listed in in the lei:SuccessorEntity container and not listed in any event with /@event_status WITHDRAWN_CANCELLED

PASS, if for all lei:LegalEntityEvent with /@event_status COMPLETED and lei:AffectedField with field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName all lei:SuccessorEntityName are listed in the lei:SuccessorEntity container or listed in an event with /@event_status WITHDRAWN_CANCELLED and for all lei:LegalEntityEvent with /@event_status COMPLETED and lei:AffectedField with field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI all lei:SuccessorLEI are listed in the lei:SuccessorEntity container or listed in an event with /@event_status WITHDRAWN_CANCELLED

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000372 3.0.5

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 134 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000371 |
| Classification | Duplicate detection, Relationship validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All successor LEIs of non-duplicate records are mentioned in a legal entity event

**Precondition**

* lei:RegistrationStatus NOT IN ['DUPLICATE', 'ANNULLED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

* lei:SuccessorEntity $PRESENT

**Condition**

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * EITHER

        * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

        * lei:AffectedField WITH:

            * lei:SuccessorEntityName IN lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName')

    * OR

        * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

        * lei:AffectedField WITH:

            * lei:SuccessorLEI IN lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI')

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus DUPLICATE, ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL or lei:SuccessorEntity not present

FAIL, if lei:RegistrationStatus not DUPLICATE, ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:SuccessorEntity present and lei:SuccessorEntityName not present in lei:AffectedField with lei:AffectedField/@field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName or lei:SuccessorLEI not present in lei:AffectedField with lei:AffectedField/@field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI

PASS, if lei:RegistrationStatus not DUPLICATE, ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:SuccessorEntity present and all lei:SuccessorEntityName present in lei:AffectedField with lei:AffectedField/@field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName and all lei:SuccessorLEI present in lei:AffectedField with lei:AffectedField/@field_xpath /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000373 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 135 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | deprecated_fields |
| Workbook category | field_deprecation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Relationship validation, Field-level validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Deprecated exception reasons are not used

**Precondition**

* $COUNT($REPORTED_EXCEPTIONS) > 0

**Condition**

* repex:ExceptionReason NOT IN ['LEGAL_OBSTACLES', 'CONSENT_NOT_OBTAINED', 'BINDING_LEGAL_COMMITMENTS', 'DETRIMENT_NOT_EXCLUDED', 'DISCLOSURE_DETRIMENTAL']

**Expected results**

NOT_APPLICABLE, if repex:Exception not present

FAIL, if repex:ExceptionReason is LEGAL_OBSTACLES, CONSENT_NOT_OBTAINED, BINDING_LEGAL_COMMITMENTS, DETRIMENT_NOT_EXCLUDED or DISCLOSURE_DETRIMENTAL

PASS, if repex:ExceptionReason is not LEGAL_OBSTACLES, CONSENT_NOT_OBTAINED, BINDING_LEGAL_COMMITMENTS, DETRIMENT_NOT_EXCLUDED or DISCLOSURE_DETRIMENTAL

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '3.65. Exception Reason' and '4.1.4. Accounting consolidation parent relationship not reported due to legal obstacles (opt-out)' (wwww.gleif.org)

## C000374 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 136 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath |
| Related checks | None supplied |
| Classification | Relationship validation, Reference-list validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Xpath in affected fields is valid

**Precondition**

* lei:LegalEntityEvent/lei:AffectedField $PRESENT

**Condition**

* FOR lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField:

    * lei:AffectedField/@field_xpath IN [

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName', 

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName@type',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName@type',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1]',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2]',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3]',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumber',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumberWithinBuilding',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress@lang',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/*',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/*',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses@lang',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses@type',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/*',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses@lang',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses@type',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI',

        * '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName',

        * '/rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID',

        * '/rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeType',

        * '/rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType',

        * '/repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory',

        * '/repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason'

        ]

**Expected results**

NOT_APPLICABLE, if lei:LegalEntityEvent/lei:AffectedField not present

FAIL, if lei:LegalEntityEvent/lei:AffectedField is present and not one of the valid enumerations

PASS, if lei:LegalEntityEvent/lei:AffectedField is present and one of the valid enumerations

Note:  For the containers HeadquartersAddress, OtherAddresses and TransliteratedOtherAddresses, the asterisk (*) is a placeholder to be substituted with the corresponding data items (listed explicitly in the LegalAddress container)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.36. Affected Field (added in LEI-CDF 3.1)' (www.gleif.org)

## C000375 3.1.4

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 137 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000350, C000376 |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

No local identifier is provided for validation when authoritative source does not provide any identifier

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST/RA_Code WITH:

    * $NO_ENTITY_ID_LIST/Entity_ID_available == 'never'

**Condition**

* lei:ValidationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:ValidationAuthorityID is not present or if lei:ValidationAuthorityID is not included in the No Entity ID List among RA codes for which an entity ID is never available

FAIL, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:ValidationAuthorityEntityID is present

PASS, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:ValidationAuthorityEntityID is not present

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000375 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 138 |
| Tag | Consultation |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000310, C000350, C000376 |
| Classification | Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

No local identifier is provided for validation when authoritative source does not provide any identifier

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID IN $NO_ENTITY_ID_LIST/RA_Code WITH:

    * $NO_ENTITY_ID_LIST/Entity_ID_available == 'never'

**Condition**

* lei:ValidationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:ValidationAuthorityID is not present or if lei:ValidationAuthorityID is not included in the No Entity ID List among RA codes for which an entity ID is never available

FAIL, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:ValidationAuthorityEntityID is present

PASS, if lei:RegistrationStatus is ISSUED, lei:ValidationAuthorityID is present and included in the No Entity ID List among RA codes for which an entity ID is never available and lei:ValidationAuthorityEntityID is not present

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000376 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 139 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | general, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID |
| Related checks | C000349, C000350, C000375 |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

No local identifier is provided for additional validation sources when authoritative source does not provide any identifier

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherValidationAuthority/lei:ValidationAuthorityID $PRESENT

* lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA000397', 'RA000704', 'RA000712', 'RA000722', 'RA000723', 'RA000725', 'RA000727', 'RA000733', 'RA000736', 'RA000737', 'RA000738', 'RA000739', 'RA000740', 'RA000741', 'RA000742', 'RA000743', 'RA000768', 'RA000769', 'RA000770', 'RA000771', 'RA000772', 'RA000773', 'RA000774', 'RA000775']

**Condition**

* FOR ALL-APPLICABLE lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, lei:OtherValidationAuthority/lei:ValidationAuthorityID is not present or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is not one of the RA codes mentioned in the precondition

FAIL, if lei:RegistrationStatus is ISSUED, lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and for any lei:OtherValidationAuthority lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is present

PASS, if lei:RegistrationStatus is ISSUED, lei:OtherValidationAuthority/lei:ValidationAuthorityID is present and lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and for all lei:OtherValidationAuthority lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID is not present

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000377 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 140 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events, dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventRecordedDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate |
| Related checks | None supplied |
| Classification | Date validation, Historical-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure RecordedDate is plausible for completed legal entity events

**Precondition**

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

	* lei:LegalEntityEvent/@event_status IN [‘COMPLETED’]

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

	* lei:LegalEntityEventRecordedDate >= lei:LegalEntityEventEffectiveDate

**Expected results**

NOT_APPLICABLE, if there are no legal entity events with lei:LegalEntityEvent/@event_status COMPLETED

FAIL, if there is at least one legal entity event with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventRecordedDate is smaller than lei:LegalEntityEventEffectiveDate

PASS, if there is at least one legal entity event with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventRecordedDate is larger or equals lei:LegalEntityEventEffectiveDate

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

GLEIF State Transition and Validation Rules for Common Data File formats, chapters 3.31 and 3.32 (www.gleif.org)

## C000378 3.1.5

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 141 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang |
| Related checks | C000335, C000419, C000475 |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Language tag of all names shall be appropriate to the characters used

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalName/@xml:lang $PRESENT

    * lei:LegalName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

    * lei:LegalName $ALPHABETICAL

* OR

    * COUNT(lei:OtherEntityName) > 0 WITH:

        * lei:OtherEntityName/@xml:lang $PRESENT

        * lei:OtherEntityName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

        * lei:OtherEntityName $ALPHABETICAL

**Condition**

* IF lei:LegalName $PATTERN_MATCH($LANGUAGE_CHARACTERS_LIST/unicode_range):

    * lei:LegalName/@xml:lang $EQUALS $LANGUAGE_CHARACTERS_LIST/lang_code

* FOR ALL-APPLICABLE lei:OtherEntityName:

    * IF lei:OtherEntityName $PATTERN_MATCH($LANGUAGE_CHARACTERS_LIST/unicode_range): 

        * lei:OtherEntityName/@xml:lang $EQUALS $LANGUAGE_CHARACTERS_LIST/lang_code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE, ANNULLED or RETIRED or if no language information for lei:LegalName or any OtherEntityName is present, if the language is not in scope or if lei:LegalName and all lei:OtherEntityNames consist only of numbers and punctuation characters

FAIL, if lei:RegistrationStatus ISSUED and if language information for lei:LegalName or at least one lei:OtherEntityName is present and in scope and lei:LegalName or any lei:OtherEntityName does not consist only of numbers and punctuation characters and the language information for lei:LegalName or any lei:OtherEntityName does not match one of the expected language tags based on the characters in lei:LegalName or the respective lei:OtherEntityName

PASS, if lei:RegistrationStatus ISSUED and if language information for lei:LegalName or at least one lei:OtherEntityName is present and in scope and lei:LegalName or any lei:OtherEntityName does not consist only of numbers and punctuation characters and the language information for lei:LegalName and all lei:OtherEntityNames matches one of the expected language tags based on the characters in lei:LegalName or the respective lei:OtherEntityName

Note:  2 characters (3 for 'lv', 'ja', 'sk' and 'nl', 4 for 'ar' and 'it') are allowed to mismatch between the legal name and the unicode range, if their use is plausible for the given language (e.g., umlauts due to a German surname in a French legal entity) 

## Related Checks
- C000335
- C000419
- C000475

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.10. Legal Name' (www.gleif.org)

## C000379 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 142 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, External-data validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify that care of address is provided for funds with external fund manager

**Precondition**

* lei:RegistrationStatus IN ['ISSUED','LAPSED']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED','LAPSED']

    * lei:LEI NOT $EQUALS rr:EndNode/rr:NodeID

**Condition**

* EITHER

    * $NORMALIZED(lei:HeadquartersAddress/lei:FirstAddressLine) $STARTS_WITH('c/o') 

* OR

    * $NORMALIZED(lei:HeadquartersAddress/lei:AdditionalAddressLine[1]) $STARTS_WITH('c/o')

* OR 

    * $NORMALIZED(lei:HeadquartersAddress/lei:AdditionalAddressLine[2]) $STARTS_WITH('c/o')

* OR 

    * $NORMALIZED(lei:HeadquartersAddress/lei:AdditionalAddressLine[3]) $STARTS_WITH('c/o')

* OR

    * $NORMALIZED(lei:HeadquartersAddress/lei:MailRouting) $STARTS_WITH('c/o')

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if no relationship with rr:RelationshipType IS_FUND-MANAGED_BY and rr:RegistrationStatus PUBLISHED or LAPSED is reported or if for such a relationship rr:EndNode/rr:NodeID equals lei:LEI

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and there is at least one reported relationship with rr:RelationshipType IS_FUND-MANAGED_BY and rr:RegistrationStatus PUBLISHED or LAPSED and rr:EndNode/rr:NodeID not equal to lei:LEI and none of lei:HeadquartersAddress/lei:FirstAddressLine, lei:HeadquartersAddress/lei:AdditionalAddressLine[1], lei:HeadquartersAddress/lei:AdditionalAddressLine[2], lei:HeadquartersAddress/lei:AdditionalAddressLine[3] or lei:HeadquartersAddress/lei:MailRouting starts with a 'care of' element (normalized)

PASS, if lei:RegistrationStatus ISSUED or LAPSED and there is at least one reported relationship with rr:RelationshipType IS_FUND-MANAGED_BY and rr:RegistrationStatus PUBLISHED or LAPSED and rr:EndNode/rr:NodeID not equal to lei:LEI and at least one of lei:HeadquartersAddress/lei:FirstAddressLine, lei:HeadquartersAddress/lei:AdditionalAddressLine[1], lei:HeadquartersAddress/lei:AdditionalAddressLine[2], lei:HeadquartersAddress/lei:AdditionalAddressLine[3] or lei:HeadquartersAddress/lei:MailRouting starts with a 'care of' element (normalized)

Note:  Accepted 'care of' elements are 'c/o', 'co', 'c o', 'c / o', 'c.o.', 'c./o.', 'c. o.', 'c. / o.' (case-insensitive). A name of the recipient must follow, separated by a space.

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats, Chapter '3.14 Headquarters Address' (www.gleif.org)

## C000380 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 143 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | names, language |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Transliterated name is provided for non-Latin legal names

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:LegalName NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

**Condition**

* lei:TransliteratedOtherEntityNames $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, ANNULLED or DUPLICATE or if lei:LegalName only contains Latin characters, and numbers

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if lei:LegalName contains at least one non-Latin or non-numeric or non-punctuation character and no lei:TransliteratedOtherEntityName is provided

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if lei:LegalName contains at least one non-Latin or non-numeric or non-punctuation character and at least one lei:TransliteratedOtherEntityName is provided

Note:  The check will not fail if the only characters outside of the pattern are punctuation characters
### Note: A suggestion for transliteration MAY be provided for the following languages: ab, af, am, ar, az, be, bg, bn, bs, ca, ce, co, cs, cy, da, de, dv, el, en, es, et, eu, fa, fi, fo, fr, fy, ga, gl, gu, he, hi, hr, hu, hy, id, is, it, ja, ka, kk, kl, kn, ko, ky, lb, lt, lv, mk, mn, ms, mt, nl, no, pl, pt, qu, rm, ro, ru, rw, si, sk, sl, so, sq, sr, ss, st, sv, sw, ta, te, tg, th, tk, tl, tr, uk, uz, vi, za, zh
### Note: The transliteration suggestion is based on © Unicode (https://home.unicode.org/) data and GLEIF internal research

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.12 Transliterated Other Entity Names' (www.gleif.org)

This check uses the JMdict/EDICT (https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) and KANJIDIC (https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) dictionary files. These files are the property of the Electronic Dictionary Research and Development Group (https://www.edrdg.org/), and are used in conformance with the Group's licence (https://www.edrdg.org/edrdg/licence.html).

## C000380 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 144 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | names, language |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Transliterated name is provided for non-Latin legal names

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:LegalName NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

**Condition**

* lei:TransliteratedOtherEntityNames $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, ANNULLED or DUPLICATE or if lei:LegalName only contains Latin characters, and numbers

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if lei:LegalName contains at least one non-Latin or non-numeric or non-punctuation character and no lei:TransliteratedOtherEntityName is provided

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if lei:LegalName contains at least one non-Latin or non-numeric or non-punctuation character and at least one lei:TransliteratedOtherEntityName is provided

Note:  The check will not fail if the only characters outside of the pattern are punctuation characters
### Note: A suggestion for transliteration MAY be provided for the following languages: ab, af, am, ar, az, be, bg, bn, bs, ca, ce, co, cs, cy, da, de, dv, el, en, es, et, eu, fa, fi, fo, fr, fy, ga, gl, gu, he, hi, hr, hu, hy, id, is, it, ja, ka, kk, kl, kn, ko, ky, lb, lt, lv, mk, mn, ms, mt, nl, no, pl, pt, qu, rm, ro, ru, rw, si, sk, sl, so, sq, sr, ss, st, sv, sw, ta, te, tg, th, tk, tl, tr, uk, uz, vi, za, zh
### Note: The transliteration suggestion is based on © Unicode (https://home.unicode.org/) data and GLEIF internal research

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.12 Transliterated Other Entity Names' (www.gleif.org)

## C000381 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 145 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | general, funds |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000343 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Funds are categorized correctly based on Other Legal Form

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherLegalForm $PRESENT

* lei:OtherLegalForm IN $CASE_INSENSITIVE($FUND_PLACEHOLDER_LIST/Applicable_for_OtherLegalForm == yes)

**Condition**

* lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_ARCHIVAL, PENDING_TRANSFER, RETIRED, DUPLICATE or ANNULLED or if lei:OtherLegalForm is not present or if lei:OtherLegalForm is not a fund placeholder

FAIL, if lei:RegistrationStatus is ISSUED and lei:OtherLegalForm is present and if lei:OtherLegalForm is fund placeholder and lei:EntityCategory is not FUND

PASS, if lei:RegistrationStatus is ISSUED and lei:OtherLegalForm is present and if lei:OtherLegalForm is fund placeholder and lei:EntityCategory is FUND

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000382 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 146 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000383 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure fund relationships have appropriate parent

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_FEEDER_TO']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * $END_NODE_RECORD $VALID

    * $END_NODE_RECORD lei:LegalJurisdiction NOT IN ['JP']

**Condition**

* FOR ALL-APPLICABLE END_NODE_RECORD:

    * $END_NODE_RECORD lei:EntityCategory IN ['FUND']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED, or if no relationships with rr:RelationshipType IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED are included, or if the end node of such relationships has no record present in the global LEI repository, or if lei:LegalJurisdiction of that record is 'JP'

FAIL, lei:RegistrationStatus is ISSUED or LAPSED and at least one relationship with rr:RelationshipType IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED is included and the end node's LEI record exists and has lei:LegalJurisdiction not 'JP' and the end node's record has lei:EntityCategory different than 'FUND'

PASS, lei:RegistrationStatus is ISSUED or LAPSED and at least one relationship with rr:RelationshipType IS_FEEDER_TO and rr:RegistrationStatus PUBLISHED or LAPSED is included and the end node's LEI record exists and has lei:LegalJurisdiction not 'JP' and the end node's record has lei:EntityCategory as 'FUND'

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.22 Entity Category (updated in LEI-CDF 3.1)' (www.gleif.org)

## C000383 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 147 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | general, level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000382 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure fund entities use correct entity category

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* lei:LegalJurisdiction NOT IN ['JP']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 with:

    * rr:RelationshipType IN ['IS_FEEDER_TO']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

**Condition**

* EITHER

    * lei:EntityCategory 'FUND'

* OR

    * lei:EntityLegalFormCode IN ['MP7S']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, ANNULLED, PENDING_TRANSFER, PENDING_ARCHIVAL or DUPLICATE or if lei:LegalJurisdiction is JP or if there is no child relationships with rr:RelationshipType IS_FEEDER_TO with rr:RegistrationStatus PUBLISHED or LAPSED

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and lei:LegalJurisdiction is not JP and record has reported child relationships with rr:RelationshipType IS_FEEDER_TO with rr:RegistrationStatus PUBLISHED or LAPSED and lei:EntityCategory is not FUND or lei:EntityLegalFormCode is not MP7S

PASS, if lei:RegistrationStatus ISSUED or LAPSED and lei:LegalJurisdiction is not JP and record has reported child relationships with rr:RelationshipType IS_FEEDER_TO with rr:RegistrationStatus PUBLISHED or LAPSED and lei:EntityCategory is FUND or lei:EntityLegalFormCode is MP7S

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.22 Entity Category (updated in LEI-CDF 3.1)' (www.gleif.org)

## C000384 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 148 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Relationship validation, Date validation, Published-record validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Funds are managed by appropriate entities

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID NOT $EQUALS lei:LEI

**Condition**

* EITHER

    * FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

        * $END_NODE_RECORD lei:EntityCategory NOT IN ['FUND']

* OR 

    * FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

        * $END_NODE_RECORD lei:EntityCategory IN ['FUND']

    * $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

        * rr:RelationshipType IN ['IS_SUBFUND_OF']

        * rr:RegistrationStatus IN ['PUBLISHED']

        * rr:EndNode/rr:NodeID $EQUALS $REFERRED_RECORD lei:LEI

**Expected results**

NOT_APPLICABLE, if no relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_FUND-MANAGED_BY present or if rr:EndNode/rr:NodeID of such a relationship is equal to lei:LEI (self-managed fund).

FAIL, if at least one relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_FUND-MANAGED_BY present and rr:EndNode/rr:NodeID is not equal to lei:LEI and lei:EntityCategory or the reported fund manager has lei:EntityCategory FUND and there is no relationship with rr:RegistrationStatus PUBLISHED with rr:RelationshipType IS_SUBFUND_OF using the fund manager as rr:EndNode/rr:NodeID

PASS, if at least one relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_FUND-MANAGED_BY present and rr:EndNode/rr:NodeID is not equal to lei:LEI and lei:EntityCategory or the reported fund manager has not lei:EntityCategory FUND or if the reported fund manager has lei:EntityCategory FUND and there is a relationship with rr:RegistrationStatus PUBLISHED with rr:RelationshipType IS_SUBFUND_OF using the fund manager as rr:EndNode/rr:NodeID

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '2.1.2 Legal Entity relationship information (Level 2 data 'Who owns whom')' and '3.50 Relationship Type (updated in RR-CDF 2.1)' (www.gleif.org)

## C000385 3.0.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 149 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | None supplied |
| Classification | Relationship validation, Date validation, Published-record validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure fund managers have appropriate entity category

**Precondition**

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

    * rr:StartNode/rr:NodeID NOT $EQUALS lei:LEI

**Condition**

* EITHER

    * lei:EntityCategory NOT IN ['FUND']

* OR

    * $COUNT($REPORTED_RELATIONSHIPS) == 1 WITH:

        * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

        * rr:RegistrationStatus $MUTABLE

        * rr:EndNode/rr:NodeID $EQUALS lei:LEI

    * FOR ALL-APPLICABLE rr:StartNode/rr:NodeID:

        * $COUNT($REPORTED_CHILD_RELATIONSHIPS) == 1 WITH:

            * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']:

            * rr:RegistrationStatus IN ['PUBLISHED']

            * rr:EndNode/rr:NodeID $EQUALS lei:LEI

        * $COUNT($REPORTED_CHILD_RELATIONSHIPS) == 1 WITH:

            * rr:RelationshipType IN ['IS_SUBFUND_OF']

            * rr:RegistrationStatus IN ['PUBLISHED']

            * rr:EndNode/rr:NodeID $EQUALS lei:LEI

**Expected results**

NOT_APPLICABLE, if no child relationship with rr:RegistrationStatus PUBLISHED, rr:RelationshipType IS_FUND-MANAGED_BY and rr:StartNode/rr:NodeID not equal to the record under test lei:LEI.

FAIL, if there is at least one child relationship with rr:RegistrationStatus PUBLISHED, rr:RelationshipType IS_FUND-MANAGED_BY and rr:StartNode/rr:NodeID not equal to the record under test lei:LEI and lei:EntityCategory is FUND and the record is not a self-managed fund and there is at least one of these child relationships for which there is no another relationship with rr:RegistrationStatus PUBLISHED, rr:RelationshipType IS_SUBFUND_OF, and rr:EndNode/rr:NodeID equal to the record under test lei:LEI

PASS, if there is at least one child relationship with rr:RegistrationStatus PUBLISHED, rr:RelationshipType IS_FUND-MANAGED_BY and rr:StartNode/rr:NodeID not equal to the record under test lei:LEI and lei:EntityCategory is not FUND or if the record is a self-managed fund and for all these child relationships there is also a relationship with rr:RegistrationStatus PUBLISHED, rr:RelationshipType IS_SUBFUND_OF, and rr:EndNode/rr:NodeID equal to the record under test lei:LEI

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '2.1.2 Legal Entity relationship information (Level 2 data 'Who owns whom')' and '3.50 Relationship Type (updated in RR-CDF 2.1)' (www.gleif.org)

## C000386 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 150 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | level2, unique |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Fund entities declare only one active fund manager relationship

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * $COUNT($REPORTED_RELATIONSHIPS) <= 1 WITH:

        * rr:RelationshipStatus IN ['ACTIVE']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED or if no relationship with rr:RelationshipType IS_FUND-MANAGED_BY is included

FAIL, if lei:RegistrationStatus is ISSUED or LAPSED and there is more than one relationship with rr:RelationshipType IS_FUND-MANAGED_BY and rr:RelationshipStatus ACTIVE included

PASS, if lei:RegistrationStatus is ISSUED or LAPSED and there are relationships with rr:RelationshipType IS_FUND-MANAGED_BY included and not more than one of them has rr:RelationshipStatus ACTIVE

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '3.50 Relationship Type (updated in RR-CDF 2.1)' (www.gleif.org)

## C000387 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 151 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_id |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure that standalone and complex change legal form events do not belong to any group

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@group_type IN ['STANDALONE', 'COMPLEX_CHANGE_LEGAL_FORM']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:LegalEntityEvent/@group_id NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or if no lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or COMPLEX_CHANGE_LEGAL_FORM is present

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or COMPLEX_CHANGE_LEGAL_FORM is present that has lei:LegalEntityEvent/@group_id populated

PASS, if lei:RegistrationStatus ISSUED or LAPSED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or COMPLEX_CHANGE_LEGAL_FORM is present and none of them has lei:LegalEntityEvent/@group_id populated

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.29 Legal Entity Events (added in LEI-CDF 3.1)' (www.gleif.org)

## C000389 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 152 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | le_events, dates |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate |
| Related checks | None supplied |
| Classification | Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure that withdrawn events have a corresponding event

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

**Condition**

* FOR ALL-APPLICABLE lei:LegalEntityEventType:

    * $COUNT($LEGAL_ENTITY_EVENTS) WITH lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED'] <= $COUNT($LEGAL_ENTITY_EVENTS) WITH lei:LegalEntityEvent/@event_status IN ['IN_PROGRESS', 'COMPLETED']

    * IF $COUNT($LEGAL_ENTITY_EVENTS) WITH lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED'] > $COUNT($LEGAL_ENTITY_EVENTS) WITH lei:LegalEntityEvent/@event_status IN ['IN_PROGRESS']

        * $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

            * lei:LegalEntityEventEffectiveDate $DATE_PART WITH lei:LegalEntityEvent/@event_status IN ['COMPLETED'] == lei:LegalEntityEventEffectiveDate $DATE_PART WITH lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED or if there are no legal entity events with lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and there is at least one legal entity event with lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED that cannot be matched with an event of the same lei:LegalEntityEventType with lei:LegalEntityEvent/@event_status IN_PROGRESS or an event of the same lei:LegalEntityEventType with lei:LegalEntityEvent/@event_status COMPLETED and the same lei:LegalEntityEventEffectiveDate (date part) as the WITHDRAWN_CANCELLED event

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and there is at least one legal entity event with lei:LegalEntityEvent/@event_status WITHDRAWN_CANCELLED and all withdrawn/cancelled events can be matched with an event of the same lei:LegalEntityEventType with lei:LegalEntityEvent/@event_status IN_PROGRESS or an event of the same lei:LegalEntityEventType with lei:LegalEntityEvent/@event_status COMPLETED and the same lei:LegalEntityEventEffectiveDate (date part) as the WITHDRAWN_CANCELLED event

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

GLEIF State Transition and Validation Rules for Common Data File formats, chapters 3.29 and 3.32 (www.gleif.org)

## C000390 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 153 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000372 |
| Classification | Duplicate detection, Relationship validation, Date validation, Historical-data validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Guarantee plausibility of successor information for duplicate records

**Precondition**

* lei:RegistrationStatus IN ['DUPLICATE']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * lei:AffectedField WITH:

        * lei:SuccessorLEI IN lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI')

**Condition**

* $COUNT($UNIQUE(lei:SuccessorLEI)) - 1 == ($COUNT($UNIQUE $REFERRED_EVENT lei:SuccessorLEI) - $COUNT($UNIQUE lei:SuccessorLEI) WITH:

    * lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED'])

    * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

    * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

    * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus not DUPLICATE or no Legal Entity Events with lei:LegalEntityEvent/@event_status COMPLETED and lei:AffectedField with lei:SuccessorLEI in lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI') are reported

FAIL, if lei:RegistrationStatus DUPLICATE and at least one Legal Entity Event with lei:LegalEntityEvent/@event_status COMPLETED and lei:AffectedField with lei:SuccessorLEI in lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI') is reported and there are as many or more unique lei:SuccessorLEI reported as listed in the referred legal entity events

PASS, if lei:RegistrationStatus DUPLICATE and at least one Legal Entity Events with lei:LegalEntityEvent/@event_status COMPLETED and lei:AffectedField with lei:SuccessorLEI in lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI') is reported and all lei:SuccessorLEI but one are listed in the referred legal entity events

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000391 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 154 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_sequence_no |
| Related checks | C000392 |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Verify that group sequence is not provided for events that do not have any sequence information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@group_type IN ['STANDALONE', 'CHANGE_LEGAL_FORM_AND_NAME']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:LegalEntityEvent/@group_sequence_no NOT $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or if no lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or CHANGE_LEGAL_FORM_AND_NAME present

FAIL, if lei:RegistrationStatus ISSUED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or CHANGE_LEGAL_FORM_AND_NAME is present that has lei:LegalEntityEvent/@group_sequence_no populated

PASS, if lei:RegistrationStatus ISSUED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type STANDALONE or CHANGE_LEGAL_FORM_AND_NAME is present and none of them has lei:LegalEntityEvent/@group_sequence_no populated

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.29 Legal Entity Event (added in LEI-CDF 3.1)' (www.gleif.org)

## C000394 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 155 |
| Tag | Consultation |
| Criterion | VALIDITY |
| Subject area | dates |
| Workbook category | format |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:LastUpdateDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:StartDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:EndDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, CDF structural validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure dates are plausible

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* lei:LEIHeader/lei:ContentDate NOT $STARTS_WITH('0')

* lei:InitialRegistrationDate NOT $STARTS_WITH('0')

* lei:LastUpdateDate NOT $STARTS_WITH('0')

* lei:NextRenewalDate NOT $STARTS_WITH('0')

* EITHER

    * lei:EntityCreationDate NOT $PRESENT

* OR

    * lei:EntityCreationDate NOT $STARTS_WITH('0')

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:LegalEntityEventEffectiveDate NOT $STARTS_WITH('0')

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS WITH rr:RegistrationStatus NOT IN ['ANNULLED']:

    * $COUNT(rr:RelationshipPeriod) == 0 WITH:

        * rr:StartDate $STARTS_WITH('0')

        * rr:EndDate $STARTS_WITH('0')

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED

FAIL, lei:RegistrationStatus ISSUED, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL or DUPLICATE and lei:InitialRegistrationDate, lei:LastUpdateDate, lei:NextRenewalDate, lei:ContentDate, lei:EntityCreationDate (if present), any lei:LegalEntityEventEffectiveDate (if present), any rr:RelationshipPeriod/rr:StartDate (if present for rr:RelationshipRecords with rr:RegistrationStatus different than ANNULLED), any rr:RelationshipPeriod/rr:EndDate (if present for rr:RelationshipRecords with rr:RegistrationStatus different than ANNULLED) starts with '0'

PASS, lei:RegistrationStatus ISSUED, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL or DUPLICATE and lei:InitialRegistrationDate, lei:LastUpdateDate, lei:NextRenewalDate, lei:ContentDate, lei:EntityCreationDate (if present), no lei:LegalEntityEventEffectiveDate (if present), no rr:RelationshipPeriod/rr:StartDate (if present for rr:RelationshipRecords with rr:RegistrationStatus different than ANNULLED), no rr:RelationshipPeriod/rr:EndDate (if present for rr:RelationshipRecords with rr:RegistrationStatus different than ANNULLED) start with '0'

**Rationale**

State Transition and Validation Rules for Common Data File formats (wwww.gleif.org)

## C000395 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 156 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | successor, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000173, C000182, C000298, C000337 |
| Classification | Duplicate detection, Relationship validation, Historical-data validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Successor information is not repeated outside of legal entity events

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED']

* lei:SuccessorEntityName $PRESENT

* lei:SuccessorLEI $PRESENT

**Condition**

* FOR lei:SuccessorEntityName:

    * FOR lei:SuccessorLEI:

        * RUT lei:SuccessorEntityName NOT $EQUALS lei:LegalName WITH lei:LEI $EQUALS RUT lei:SuccessorLEI

        * RUT lei:SuccessorEntityName NOT $EQUALS lei:OtherEntityName WITH lei:OtherEntityNameType IN ['TRADING_OR_OPERATING_NAME', 'PREVIOUS_LEGAL_NAME'] WITH lei:LEI $EQUALS RUT lei:SuccessorLEI

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED or lei:SuccessorLEI or lei:SuccessorEntityName are not present

FAIL, if lei:RegistrationStatus is ISSUED, DUPLICATE, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL and one of lei:SuccessorEntityName matches the lei:LegalName or lei:OtherEntityName with lei:OtherEntityNameType 'TRADING_OR_OPERATING_NAME' or 'PREVIOUS_LEGAL_NAME' of any record listed as lei:SuccessorLEI

PASS, if lei:RegistrationStatus is ISSUED, DUPLICATE, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL and no lei:SuccessorEntityName matches the lei:LegalName or lei:OtherEntityName with lei:OtherEntityNameType 'TRADING_OR_OPERATING_NAME' or 'PREVIOUS_LEGAL_NAME' of any record listed as lei:SuccessorLEI

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.27. Successor Entity' (www.gleif.org)

## C000401 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 157 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | branch, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country |
| Related checks | C000287, C000446, C000457 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Verify that branch entities use correct address information

**Precondition**

* lei:EntityCategory IN ['BRANCH']

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

**Condition**

* lei:LegalJurisdiction $COUNTRY_PART NOT $EQUALS lei:LegalAddress/lei:Country

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory GENERAL, FUND, SOLE_PROPRIETOR, RESIDENT_GOVERNMENT_ENTITY or INTERNATIONAL_ORGANIZATION or if lei:RegistrationStatus DUPLICATE, PENDING_ARCHIVAL, PENDING_TRANSFER, RETIRED or ANNULLED

FAIL, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and lei:LegalJurisdiction (country part) is equal to lei:LegalAddress/lei:Country

PASS, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and lei:LegalJurisdiction (country part) is not equal to lei:LegalAddress/lei:Country

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.2 Issue New LEI Branch' (www.gleif.org)

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

## C000402 3.2.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 158 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code matches the country's prescribed format

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country $PRESENT

    * lei:LegalAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

    * lei:LegalAddress/lei:PostalCode $PRESENT

* OR

    * lei:HeadquartersAddress/lei:Country $PRESENT

    * lei:HeadquartersAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

    * lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Condition**

* lei:LegalAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

* lei:HeadquartersAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if lei:LegalAddress/lei:Country is not present or lei:LegalAddress/lei:Country is not in scope for the check or lei:LegalAddress/lei:PostalCode is not present or if lei:HeadquartersAddress/lei:Country is not present or lei:HeadquartersAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:PostalCode is not present

FAIL, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode does not match the corresponding regex pattern or lei:HeadquartersAddress/lei:PostalCode does not match the corresponding regex pattern

PASS, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode and lei:HeadquartersAddress/lei:PostalCode match their corresponding regex patterns

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000402 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 159 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code matches the country's prescribed format

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country $PRESENT

    * lei:LegalAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

    * lei:LegalAddress/lei:PostalCode $PRESENT

* OR

    * lei:HeadquartersAddress/lei:Country $PRESENT

    * lei:HeadquartersAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

    * lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Condition**

* lei:LegalAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

* lei:HeadquartersAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if lei:LegalAddress/lei:Country is not present or lei:LegalAddress/lei:Country is not in scope for the check or lei:LegalAddress/lei:PostalCode is not present or if lei:HeadquartersAddress/lei:Country is not present or lei:HeadquartersAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:PostalCode is not present

FAIL, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode does not match the corresponding regex pattern or lei:HeadquartersAddress/lei:PostalCode does not match the corresponding regex pattern

PASS, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode and lei:HeadquartersAddress/lei:PostalCode match their corresponding regex patterns

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000403 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 160 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Historical-data validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Successor information is present for relevant retired records

**Precondition**

* lei:RegistrationStatus IN ['RETIRED']

* $COUNT($LEGAL_ENTITY_EVENTS) == 0 WITH:

    * lei:LegalEntityEventType IN ['ABSORPTION', 'BANKRUPTCY', 'CHANGE_LEGAL_FORM', 'DISSOLUTION', 'LIQUIDATION', 'MERGERS_AND_ACQUISITIONS']

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * lei:LegalEntityEventEffectiveDate $PRESENT

    * lei:LegalEntityEventEffectiveDate > $REFERRED_EVENT lei:LegalEntityEventEffectiveDate WITH lei:LegalEntityEventType IN ['ABSORPTION', 'ACQUISITION_BRANCH', 'BREAKUP', 'DEMERGER', 'MERGERS_AND_ACQUISITIONS', 'SPINOFF', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'TRANSFORMATION_UMBRELLA_TO_STANDALONE']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * lei:LegalEntityEventEffectiveDate $PRESENT

    * lei:LegalEntityEventType IN ['ABSORPTION', 'ACQUISITION_BRANCH', 'BREAKUP', 'DEMERGER', 'MERGERS_AND_ACQUISITIONS', 'SPINOFF', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'TRANSFORMATION_UMBRELLA_TO_STANDALONE']

    * lei:LegalEntityEventEffectiveDate < $REFERRED_EVENT lei:LegalEntityEventEffectiveDate WITH: 

        * $COUNT($REFERRED_EVENT) == 0 WITH:

            * $REFERRED_EVENT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

            * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

            * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

            * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

            * lei:AffectedField == $REFERRED_EVENT lei:AffectedField

**Condition**

* EITHER

    * lei:SuccessorLEI $PRESENT

* OR

    * lei:SuccessorEntityName $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, LAPSED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or there are no Legal Entity Events with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType ABSORPTION, ACQUISITION_BRANCH, BREAKUP, DEMERGER, MERGERS_AND_ACQUISITIONS, SPINOFF, TRANSFORMATION_BRANCH_TO_SUBSIDIARY or TRANSFORMATION_UMBRELLA_TO_STANDALONE present or they have a corresponding event with /@event_status WITHDRAWN_CANCELLED or if there is at least one Legal Entity Event with lei:LegalEntityEventType DISSOLUTION, LIQUIDATION, BANKRUPTCY, MERGERS_AND_ACQUISITIONS, ABSORPTION, or CHANGE_LEGAL_FORM and lei:LegalEntityEvent/@event_status COMPLETED with lei:LegalEntityEventEffectiveDate later than the lei:LegalEntityEventEffectiveDate of all referred Legal Entity Events present or lei:LegalEntityEventEffectiveDate is missing

FAIL, if lei:RegistrationStatus RETIRED and there are Legal Entity Events with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType ABSORPTION, ACQUISITION_BRANCH, BREAKUP, DEMERGER, MERGERS_AND_ACQUISITIONS, SPINOFF, TRANSFORMATION_BRANCH_TO_SUBSIDIARY or TRANSFORMATION_UMBRELLA_TO_STANDALONE is present and no corresponding event with /@event_status WITHDRAWN_CANCELLED is present and if there is no Legal Entity Event with lei:LegalEntityEventType DISSOLUTION, LIQUIDATION, BANKRUPTCY, MERGERS_AND_ACQUISITIONS, ABSORPTION, or CHANGE_LEGAL_FORM and lei:LegalEntityEvent/@event_status COMPLETED present with lei:LegalEntityEventEffectiveDate later than the lei:LegalEntityEventEffectiveDate of all referred Legal Entity Events and neither lei:SuccessorLEI nor lei:SuccessorEntityName is present

PASS, if lei:RegistrationStatus RETIRED and there are Legal Entity Events with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType ABSORPTION, ACQUISITION_BRANCH, BREAKUP, DEMERGER, MERGERS_AND_ACQUISITIONS, SPINOFF, TRANSFORMATION_BRANCH_TO_SUBSIDIARY or TRANSFORMATION_UMBRELLA_TO_STANDALONE is present and no corresponding event with /@event_status WITHDRAWN_CANCELLED is present and if there is no Legal Entity Event with lei:LegalEntityEventType DISSOLUTION, LIQUIDATION, BANKRUPTCY, MERGERS_AND_ACQUISITIONS, ABSORPTION, or CHANGE_LEGAL_FORM and lei:LegalEntityEvent/@event_status COMPLETED present with lei:LegalEntityEventEffectiveDate later than the lei:LegalEntityEventEffectiveDate of all referred Legal Entity Events and either lei:SuccessorLEI or lei:SuccessorEntityName is present

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '3.27 Successor Entity (updated in LEI-CDF 3.1)' and '3.29 Legal Entity Event (added in LEI-CDF 3.1)' (www.gleif.org)

## C000406 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 161 |
| Tag | Report |
| Criterion | UNIQUENESS |
| Subject area | le_events, unique |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_id, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Historical-data validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No duplicate legal entity events are present

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'RETIRED']

* EITHER

    * COUNT($LEGAL_ENTITY_EVENTS) > 1 WITH:

        * lei:LegalEntityEventType NOT IN ['ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS', 'ABSORPTION']

* OR

    * COUNT($LEGAL_ENTITY_EVENTS) > 1 WITH:

        * lei:LegalEntityEventType IN ['ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS', 'ABSORPTION']

        * lei:AffectedField WITH:

            * EITHER

                * lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI') $PRESENT

            * OR

                * lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName') $PRESENT

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS WITH lei:LegalEntityEventType NOT IN ['ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS', 'ABSORPTION']:

    * EITHER

        * lei:LegalEntityEventType NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEventType

    * OR

        * lei:LegalEntityEvent/@event_status NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEvent/@event_status

    * OR

        * lei:LegalEntityEventEffectiveDate $DATE_PART NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

    * OR

        * lei:LegalEntityEvent/@group_id NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEvent/@group_id

    * OR

        * lei:ValidationDocuments NOT $EQUALS $REFERRED_EVENT lei:ValidationDocuments

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS WITH lei:LegalEntityEventType IN ['ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS', 'ABSORPTION']:

    * EITHER

        * lei:LegalEntityEventType NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEventType

    * OR

        * lei:LegalEntityEvent/@event_status NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEvent/@event_status

    * OR

        * lei:LegalEntityEventEffectiveDate $DATE_PART NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

    * OR

        * lei:LegalEntityEvent/@group_id NOT $EQUALS $REFERRED_EVENT lei:LegalEntityEvent/@group_id

    * OR

        * lei:ValidationDocuments NOT $EQUALS $REFERRED_EVENT lei:ValidationDocuments

    * OR

        * lei:SuccessorLEI IN lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI') NOT $EQUALS $REFERRED_EVENT lei:SuccessorLEI IN lei:field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI')

    * OR

        * lei:SuccessorEntityName IN lei:AffectedField/@field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName') NOT $EQUALS $REFERRED_EVENT lei:SuccessorEntityName IN lei:field_xpath('/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName')

**Expected results**

NOT_APPLICABLE, if less than two lei:LegalEntityEvents are present or if all lei:LegalEntityEvents that occur more than once have lei:LegalEntityEventType 'ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS' or 'ABSORPTION' and no successor information or if lei:RegistrationStatus is ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED or RETIRED and at least two lei:LegalEntityEvents are present that do not have lei:LegalEntityEventType 'ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS' or 'ABSORPTION' and all of lei:LegalEntityEventType, lei:LegalEntityEvent/@event_status, lei:LegalEntityEventEffectiveDate (date part), lei:LegalEntityEvent/@group_id and lei:ValidationDocuments are identical among at least two Legal Entity Events or if the lei:LegalEntityEvents have lei:LegalEntityEventType 'ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS' or 'ABSORPTION', the successor information is included in these events and at least one pair of lei:SuccessorLEI or lei:SuccessorEntityName in these events is identical

PASS, if lei:RegistrationStatus is ISSUED, LAPSED or RETIRED and at least two lei:LegalEntityEvents are present that do not have lei:LegalEntityEventType 'ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS' or 'ABSORPTION' and at least one of lei:LegalEntityEventType, lei:LegalEntityEvent/@event_status, lei:LegalEntityEventEffectiveDate (date part), lei:LegalEntityEvent/@group_id and lei:ValidationDocuments is not identical among any pair of Legal Entity Events or if the lei:LegalEntityEvents have lei:LegalEntityEventType 'ACQUISITION_BRANCH', 'TRANSFORMATION_BRANCH_TO_SUBSIDIARY', 'MERGERS_AND_ACQUISITIONS' or 'ABSORPTION', the successor information is included in these events and the pairs of lei:SuccessorLEI and lei:SuccessorEntityName in these events are not identical

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000407 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 162 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | lifecycle, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ManagingLOU, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:ManagingLOU, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000254 |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure that child relationships use correct registration status when record is inactive

**Precondition**

* lei:RegistrationStatus IN ['RETIRED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH:

    * lei:ManagingLOU $EQUALS rr:ManagingLOU

    * rr:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL', 'LAPSED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_CHILD_RELATIONSHIPS:

    * rr:RegistrationStatus IN ['RETIRED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not RETIRED or there is no child relationship where rr:ManagingLOU and lei:ManagingLOU are the same and rr:RegistrationStatus is PUBLISHED or RETIRED

FAIL, if lei:RegistrationStatus RETIRED and there is at least one applicable child relationship where rr:ManagingLOU and lei:ManagingLOU are the same and rr:RegistrationStatus is PUBLISHED

PASS, if lei:RegistrationStatus RETIRED and there is at least one applicable child relationship where rr:ManagingLOU and lei:ManagingLOU are the same and rr:RegistrationStatus is RETIRED

**Rationale**

State Transition Rules for Common Data File formats chapter '3.57. Registration Status (context: RR-CDF)' (www.gleif.org)

## C000408 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 163 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | state_transition |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Historical-data validation, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Detect illegal state transitions from erroneous registrations

**Precondition**

* lei:LEI $VALID

* $PREVIOUS_VERSION(RUT lei:RegistrationStatus) IN ['ANNULLED', 'DUPLICATE']

**Condition**

* lei:RegistrationStatus IN ['ANNULLED', 'DUPLICATE', 'PENDING_TRANSFER']

**Expected results**

NOT_APPLICABLE, if the lei:LEI does not exist in the global repository or if the version of this record in the global repository has lei:RegistrationStatus ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus DUPLICATE or ANNULLED and the lei:RegistrationStatus of the record under test is ISSUED, LAPSED, RETIRED or PENDING_ARCHIVAL

PASS, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus DUPLICATE or ANNULLED and the lei:RegistrationStatus of the record under test is DUPLICATE, ANNULLED or PENDING_TRANSFER

Note:  This check will be available only in the Data Governance Pre-Check facility and will be used as a warning for the LEI issuers by notifying them about an illegal state transitions.

## Related Checks

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000414 3.1.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 164 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | addresses |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, CDF structural validation |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Detect implausible city names

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* EITHER

    * $COUNT(CITY_NAMES_LIST/ID) > 0 WITH:

        * CITY_NAMES_LIST/COUNTRY_CODE == lei:LegalAddress/lei:Country

        * CITY_NAMES_LIST/PCODE == lei:LegalAddress/lei:PostalCode 

        * CITY_NAMES_LIST/LOC_LANGUAGE == lei:LegalAddress/@xml:lang

* OR

    * $COUNT(CITY_NAMES_LIST/ID) > 0 WITH:

        * CITY_NAMES_LIST/COUNTRY_CODE == lei:HeadquartersAddress/lei:Country

        * CITY_NAMES_LIST/PCODE == lei:HeadquartersAddress/lei:PostalCode 

        * CITY_NAMES_LIST/LOC_LANGUAGE == lei:HeadquartersAddress/@xml:lang

**Condition**

* $COUNT(CITY_NAMES_LIST/ID) == 1 WITH:

    * CITY_NAMES_LIST/CITY_NAME == lei:LegalAddress/lei:City

* $COUNT(CITY_NAMES_LIST/ID) == 1 WITH:

    * CITY_NAMES_LIST/CITY_NAME == lei:HeadquartersAddress/lei:City

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, ANNULLED, PENDING_TRANSFER, PENDING_ARCHIVAL or DUPLICATE or if there is no entry in the City Names List with matching lei:LegalAddress/lei:Country, lei:LegalAddress/@xml:lang and lei:LegalAddress/lei:PostalCode or if there is no entry in the City Names List with matching lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/@xml:lang and lei:HeadquartersAddress/lei:PostalCode

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and if there is at least one entry in the City Names List with matching lei:LegalAddress/lei:Country, lei:LegalAddress/@xml:lang and lei:LegalAddress/lei:PostalCode or if there is at least one entry in the City Names List with matching lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/@xml:lang and lei:HeadquartersAddress/lei:PostalCode and for none of the entries the city name matches with lei:LegalAddress/lei:City or for none of the entries the city name matches with lei:HeadquartersAddress/lei:City

PASS, if lei:RegistrationStatus ISSUED or LAPSED and if there is at least one entry in the City Names List with matching lei:LegalAddress/lei:Country, lei:LegalAddress/@xml:lang and lei:LegalAddress/lei:PostalCode or if there is at least one entry in the City Names List with matching lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/@xml:lang and lei:HeadquartersAddress/lei:PostalCode and for one of the entries the city name matches with lei:LegalAddress/lei:City and for one of the entries the city name matches with lei:HeadquartersAddress/lei:City

Note:  Countries covered by the check: DE, IT, GB. Data for GB currently includes England, Scotland and Wales. 
### Note: For addresses in GB, it is recommended to use the POST TOWN as the city

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.7 Address Reporting' (www.gleif.org)

## C000416 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 165 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000438, C000473, C000476, C000477 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Direct parents do not describe a circular relationship

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS IN $RELATIONSHIP_CHAIN:

    * rr:EndNode/rr:NodeID NOT $EQUALS lei:LEI

**Expected results**

NOT_APPLICABLE, if rr:RegistrationStatus LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE or no relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY is present

FAIL, if rr:RegistrationStatus PUBLISHED and at least one relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY is present and one rr:EndNode/rr:NodeID within the direct parent relationship chain is equal to lei:LEI

PASS, if rr:RegistrationStatus PUBLISHED and at least one relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY is present and no rr:EndNode/rr:NodeID within the direct parent relationship chain is equal to lei:LEI

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000417 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 166 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | state_transition |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ManagingLOU |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Detect violations of transfer protocol

**Precondition**

* lei:LEI $VALID

* $COUNT($PREVIOUS_VERSION) == 1

* $PREVIOUS_VERSION(RUT lei:RegistrationStatus) IN ['PENDING_ARCHIVAL']

* lei:ManagingLOU NOT $EQUALS $PREVIOUS_VERSION(lei:ManagingLOU)

**Condition**

* lei:RegistrationStatus NOT IN ['LAPSED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Expected results**

NOT_APPLICABLE, if the lei:LEI does not exist in the global repository or if there is more than one version of this record in the global repository or lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER, ANNULLED or DUPLICATE or lei:ManagingLOU is the same as the lei:ManagingLOU of the version in the repository

FAIL, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus PENDING_ARCHIVAL and lei:ManagingLOU is not the same as the lei:ManagingLOU of the version in the repository and the lei:RegistrationStatus of the record under test is LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL

PASS, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus PENDING_ARCHIVAL and lei:ManagingLOU is not the same as the lei:ManagingLOU of the version in the repository and the lei:RegistrationStatus of the record under test is ISSUED, RETIRED, ANNULLED or DUPLICATE

Note:  This check will be available only in the Data Governance Pre-Check facility and will be used as a warning for the LEI issuers by notifying them about an illegal state transitions.

## Related Checks

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.19 Record Set update – Transfer' (www.gleif.org)

## C000419 3.3.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 167 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang |
| Related checks | C000335, C000378, C000475 |
| Classification | CDF structural validation |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

All characters in the legal and other entity names match corresponding language unicode range

**Precondition**

* EITHER

    * lei:LegalName/@xml:lang $PRESENT

    * lei:LegalName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

    * lei:LegalName $ALPHABETICAL

* OR

    * COUNT(lei:OtherEntityNames) > 0 WITH:

        * lei:OtherEntityName/@xml:lang $PRESENT

        * lei:OtherEntityName/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

        * lei:OtherEntityName/@xml:lang $ALPHABETICAL

**Condition**

* lei:LegalName $STRICT_PATTERN_MATCH $LANGUAGE_CHARACTERS_LIST/language

* FOR ALL-APPLICABLE lei:OtherEntityNames:

    * lei:OtherEntityName $STRICT_PATTERN_MATCH $LANGUAGE_CHARACTERS_LIST/language

**Expected results**

NOT_APPLICABLE, if lei:LegalName/@xml:lang is not present or lei:LegalName/@xml:lang is not in scope or if lei:LegalName consists only of numbers and punctuation characters or there are no lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or all lei:OtherEntityNames consist only of numbers and punctuation characters

FAIL, if lei:LegalName/@xml:lang is present and lei:LegalName/@xml:lang is in scope and lei:LegalName does not only consist of numbers and punctuation characters or there are lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or lei:OtherEntityName not only consisting of numbers and punctuation characters not all characters in lei:LegalName lie within the unicode range associated with lei:LegalName/@xml:lang or not all characters in applicable lei:OtherEntityNames lie within the unicode range associated with lei:OtherEntityName/@xml:lang

PASS, if lei:LegalName/@xml:lang is present and lei:LegalName/@xml:lang is in scope and lei:LegalName does not only consist of numbers and punctuation characters or there are lei:OtherEntityNames with available or in scope lei:OtherEntityName/@xml:lang or lei:OtherEntityName not only consisting of numbers and punctuation characters and all characters in all in-scope names lie within the unicode range associated with the corresponding @xml:lang

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '3.10 Legal Name', '3.11 Other Entity Names' (www.gleif.org)

## C000420 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 168 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Entity status NULL must correspond to registration status

**Precondition**

* lei:EntityStatus IN ['NULL']

* lei:EntityCategory NOT IN ['FUND']

* lei:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* lei:RegistrationStatus IN ['ANNULLED', 'DUPLICATE']

**Expected results**

NOT_APPLICABLE, if lei:EntityStatus is ACTIVE or INACTIVE or if lei:EntityCategory is FUND or if lei:RegistrationStatus is PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if lei:EntityStatus is NULL and lei:EntityCategory is not FUND and lei:RegistrationStatus is not PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED

PASS, if lei:EntityStatus is NULL and lei:EntityCategory is not FUND and lei:RegistrationStatus is DUPLICATE or ANNULLED

**Rationale**

State Transition Rules for Common Data File formats chapter '3.25. Entity Status (updated in LEI-CDF 3.0)' (www.gleif.org)

## C000427 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 169 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_id, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Change legal form and name group contains plausible event types

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@group_id $PRESENT

    * lei:LegalEntityEvent/@group_type IN ['CHANGE_LEGAL_FORM_AND_NAME']

    * lei:LegalEntityEvent/@event_status NOT IN ['WITHDRAWN_CANCELLED']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * $COUNT($LEGAL_ENTITY_EVENTS) == 1 WITH:

        * EITHER

            * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

            * lei:LegalEntityEvent IN ['CHANGE_LEGAL_NAME']

            * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

        * OR 

            * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

            * lei:LegalEntityEvent IN ['CHANGE_LEGAL_NAME']

            * lei:LegalEntityEvent/@event_status IN ['IN_PROGRESS']

    * $COUNT($LEGAL_ENTITY_EVENTS) == 1 WITH:

        * EITHER

            * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

            * lei:LegalEntityEventType IN ['CHANGE_LEGAL_FORM']

            * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

        * OR 

            * lei:LegalEntityEvent/@group_id == $REFERRED_EVENT lei:LegalEntityEvent/@group_id

            * lei:LegalEntityEventType IN ['CHANGE_LEGAL_FORM']

            * lei:LegalEntityEvent/@event_status IN ['IN_PROGRESS']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or if no lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME or the lei:LegalEntityEvent/@event_status is WITHDRAWN_CANCELLED or lei:LegalEntityEvent/@group_id is not present

FAIL, if lei:RegistrationStatus ISSUED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME and the lei:LegalEntityEvent/@event_status is IN_PROGRESS or COMPLETED and lei:LegalEntityEvent/@group_id is present and if there are not exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_FORM and not exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_NAME and lei:LegalEntityEvent/@event_status COMPLETED or IN_PROGRESS with matching lei:LegalEntityEvent/@group_id

PASS, if lei:RegistrationStatus ISSUED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME and the lei:LegalEntityEvent/@event_status is IN_PROGRESS or COMPLETED and lei:LegalEntityEvent/@group_id is present and if there are exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_FORM and exactly one lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_NAME and lei:LegalEntityEvent/@event_status COMPLETED or IN_PROGRESS with matching lei:LegalEntityEvent/@group_id

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.29 Legal Entity Event (added in LEI-CDF 3.1)', '4.13.5 Legal Entity Event – Legal form changes' (www.gleif.org)'

## C000429 3.3.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 170 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000475 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

The address information is provided in local language that matches the legal and headquarters address country

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory NOT IN ['BRANCH']

* EITHER

    * lei:LegalAddress WITH:

        * lei:LegalAddress/@xml:lang $PRESENT

        * lei:LegalAddress/lei:Country IN ['BG', 'BY', 'CN', 'EE', 'FR', 'GE', 'JP', 'KH', 'KR', 'MD', 'MK', 'PL', 'RU', 'TH', 'UA', 'VN']

* OR

    * lei:HeadquartersAddress WITH:

        * lei:HeadquartersAddress/@xml:lang $PRESENT

        * lei:HeadquartersAddress/lei:Country IN ['BG', 'BY', 'CN', 'EE', 'FR', 'GE', 'JP', 'KH', 'KR', 'MD', 'MK', 'PL', 'RU', 'TH', 'UA', 'VN']

**Condition**

* lei:LegalAddress/@xml:lang $EQUALS $COUNTRY_LANGUAGE_LIST/country

* EITHER 

    * lei:HeadquartersAddress/@xml:lang $EQUALS $COUNTRY_LANGUAGE_LIST/country

* OR

    * lei:HeadquartersAddress/@xml:lang $EQUALS lei:LegalAddress/lei:Country $COUNTRY_LANGUAGE_LIST/country

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE, RETIRED, ANNULLED or if lei:EntityCategory is BRANCH or if lei:LegalAddress has no available language information or country is out of scope or if lei:HeadquartersAddress has no available language information or country is out of scope

FAIL, if lei:RegistrationStatus ISSUED and if lei:EntityCategory is not BRANCH and if lei:LegalAddress has available language information and country is in scope and lei:LegalAddress/@xml:lang does not match the expected language for the given lei:LegalAddress/lei:Country or if lei:HeadquartersAddress has available language information and country is in scope and lei:HeadquartersAddress/@xml:lang does not match the expected language for the given lei:HeadquartersAddress/lei:Country or lei:LegalAddress/lei:Country

PASS, if lei:RegistrationStatus ISSUED and if lei:EntityCategory is not BRANCH and if lei:LegalAddress has available language information and country is in scope and lei:LegalAddress/@xml:lang matches the expected language for the given lei:LegalAddress/lei:Country and if lei:HeadquartersAddress has available language information and country is in scope and lei:HeadquartersAddress/@xml:lang matches the expected language for the given lei:HeadquartersAddress/lei:Country or lei:LegalAddress/lei:Country

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.9. Language, translation and transliteration' (www.gleif.org)

## C000430 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 171 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@group_id |
| Related checks | C000387 |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Group id is provided for relevant event group types

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'RETIRED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@group_type IN ['CHANGE_LEGAL_FORM_AND_NAME', 'REVERSE_TAKEOVER']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:LegalEntityEvent/@group_id $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or if no lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME or REVERSE_TAKEOVER is present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME or REVERSE_TAKEOVER does not include lei:LegalEntityEvent/@group_id

PASS, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and all lei:LegalEntityEvents with lei:LegalEntityEvent/@group_type CHANGE_LEGAL_FORM_AND_NAME or REVERSE_TAKEOVER include lei:LegalEntityEvent/@group_id

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.29 Legal Entity Events (added in LEI-CDF 3.1)' (www.gleif.org)

## C000431 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 172 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Successor name does not contain an LEI Code

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'RETIRED', 'DUPLICATE']

* lei:SuccessorEntityName $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:SuccessorEntityName:

    * lei:SuccessorEntityName NOT $PATTERN_MATCH ^[0-9A-Z]{18}[0-9]{2}$

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED, PENDING_TRANSFER or PENDING_ARCHIVAL or if lei:SuccessorEntityName is not present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED or DUPLICATE and lei:SuccessorEntityName is present and at least one lei:SuccessorEntityName matches ^[0-9A-Z]{18}[0-9]{2}$

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED or DUPLICATE and lei:SuccessorEntityName is present and no lei:SuccessorEntityName matches ^[0-9A-Z]{18}[0-9]{2}$

**Rationale**

GLEIF State Transition and Validation Rules for Common Data File formats Chapter '4.19. Registration errors Exclusivity Violation (duplication)' (www.gleif.org)

State Transition and Validation Rules for Common Data File formats Chapters '3.27 Successor Entity (updated in LEI-CDF 3.1)' and '3.29 Legal Entity Event (added in LEI-CDF 3.1)' (www.gleif.org)

## C000433 3.0.4

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 173 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | C000402 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code shall be included for countries in scope of postal code pattern matching

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country NOT IN ['HK', 'JM', 'LB']

    * lei:LegalAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

* OR

    * lei:HeadquartersAddress/lei:Country NOT IN ['HK', 'JM', 'LB']

    * lei:HeadquartersAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

**Condition**

* lei:LegalAddress/lei:PostalCode $PRESENT

* lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or lei:LegalAddress/lei:Country is HK, JM or LB or lei:LegalAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:Country is HK, JM or LB or lei:HeadquartersAddress/lei:Country is not in scope for the check

FAIL, if lei:RegistrationStatus ISSUED and lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is not HK, JM or LB and lei:LegalAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:Country is not HK, JM or LB and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is not present or lei:HeadquartersAddress/lei:PostalCode is not present

PASS, if lei:RegistrationStatus ISSUED and lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is not HK, JM or LB and lei:LegalAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:Country is not HK, JM or LB and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode and lei:HeadquartersAddress/lei:PostalCode are present

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000433 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 174 |
| Tag | Consultation |
| Criterion | COMPLETENESS |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | C000402 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code shall be included for countries in scope of postal code pattern matching

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country NOT IN ['HK', 'JM', 'LB']

    * lei:LegalAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

* OR

    * lei:HeadquartersAddress/lei:Country NOT IN ['HK', 'JM', 'LB']

    * lei:HeadquartersAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

**Condition**

* FOR ALL-APPLICABLE $REPORTED_ADDRESSES:

    * lei:LegalAddress/lei:PostalCode $PRESENT

    * lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or lei:LegalAddress/lei:Country is HK, JM or LB or lei:LegalAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:Country is HK, JM or LB or lei:HeadquartersAddress/lei:Country is not in scope for the check

FAIL, if lei:RegistrationStatus ISSUED and lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is not HK, JM or LB and lei:LegalAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:Country is not HK, JM or LB and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is not present or lei:HeadquartersAddress/lei:PostalCode is not present

PASS, if lei:RegistrationStatus ISSUED and lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is not HK, JM or LB and lei:LegalAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:Country is not HK, JM or LB and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode and lei:HeadquartersAddress/lei:PostalCode are present

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000435 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 175 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | le_events, successor |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No affected fields shall be present for completed events reporting no successor entities

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE]

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * EITHER

        * lei:AffectedFields NOT $PRESENT

    * OR

        * $COUNT(lei:AffectedField) > 0 WITH:

                * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI', '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED or DUPLICATE and no lei:LegalEntityEvent is available or all available legal entity events have /@event_status IN_PROGESS or WITHDRAWN_CANCELLED

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and there is at least one applicable lei:LegalEntityEvent with /@event_status COMPLETED reporting lei:AffectedFields while lei:AffectedField/@field_xpath not referencing any successor entity

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL for all applicable lei:LegalEntityEvents with /@event_status COMPLETED lei:AffectedFields is not present or lei:AffectedField/@field_xpath references a successor entity

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats, chapter '3.36 Affected Field' (www.gleif.org)

## C000436 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 176 |
| Tag | Report |
| Criterion | CURRENCY |
| Subject area | lifecycle, dates |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000146 |
| Classification | Duplicate detection, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Plausible next renewal date for lapsed records is used

**Precondition**

* lei:RegistrationStatus IN ['LAPSED']

**Condition**

* lei:NextRenewalDate $DATE_PART <= leiFileHeader:ContentDate $DATE_PART

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ISSUED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, ANNULLED or DUPLICATE

FAIL, if lei:RegistrationStatus LAPSED and lei:NextRenewalDate (date part) is later than leiFileHeader:ContentDate (date part)

PASS, if lei:RegistrationStatus LAPSED and lei:NextRenewalDate (date part) is earlier or equal to leiFileHeader:ContentDate (date part)

Note:  All dates and times are converted to UTC prior to comparison

## Related Checks
- C000146

**Rationale**

ROC Policy 'LEI Data File Format 1.0' Chapter '3.3.2 Registration Section of LEI Data Record' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.39 Registration Status (context: LEI-CDF)' (www.gleif.org)

## C000438 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 177 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000416, C000473, C000476, C000477 |
| Classification | Relationship validation, Date validation, Published-record validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct parents use the same ultimate parent

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID $VALID

    * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID $VALID

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH $COUNT(REPORTED_ULTIMATE_PARENT_INFO == 1) AND rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * EITHER

        * $REFERRED_RECORD rr:EndNode/rr:NodeID $EQUALS RUT rr:EndNode/rr:NodeID WITH:

            * RUT rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

            * RUT rr:RegistrationStatus IN ['PUBLISHED']

    * OR

        * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

            * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

            * repex:ExceptionReason IN ['NON_PUBLIC']

**Expected results**

NOT_APPLICABLE, if there is not exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present or if there is not exaclty one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository present

FAIL, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exaclty one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing and one of the parent entities of the direct parent relationship chain does not use the same rr:EndNode/rr:NodeID with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY as the record under test and does not use repex:ExceptionReason NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and there is only one ultimate parent information reported

PASS, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exaclty one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository present and all of the parent entities of the direct parent relationship chain use the same rr:EndNode/rr:NodeID with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY as the record under test or use repex:ExceptionReason NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000439 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 178 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2 |
| Workbook category | record_relation |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID |
| Related checks | None supplied |
| Classification | Relationship validation, Cross-field validation |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

Relationship information belongs to level 1 record

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:StartNode/rr:NodeID $EQUALS lei:LEI

**Expected results**

NOT_APPLICABLE, if the Pre-Check request includes no Relationship Records

FAIL, if the Pre-Check request includes Relationship Records and for at least one of them rr:StartNode/rr:NodeID is different than lei:LEI

PASS, if the Pre-Check request includes Relationship Records and for all of them rr:StartNode/rr:NodeID equals lei:LEI

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.48 Start Node' (www.gleif.org)

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000440 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 179 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | general, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No placeholders shall be used in address information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

**Condition**

* FOR FIELD IN [lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress, lei:TransliteratedOtherAddress]:

    * lei:AdditionalAddressLine[1] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:AdditionalAddressLine[2] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:AdditionalAddressLine[3] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:City NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:PostalCode NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:MailRouting NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:FirstAddressLine NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[1] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[2] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[3] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:City NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:PostalCode NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:MailRouting NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED

FAIL, if lei:RegistationStatus is ISSUED and lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:City, lei:PostalCode or lei:MailRouting in lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress or lei:TransliteratedOtherAddress uses a placeholder value (excluding lei:FirstAddressLine) or consists only of punctuation characters

PASS, if lei:RegistationStatus is ISSUED and lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:City, lei:PostalCode and lei:MailRouting in lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress and lei:TransliteratedOtherAddress do not use a placeholder value (excluding lei:FirstAddressLine) and do not consist only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000440 3.3.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 180 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | general, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

No placeholders shall be used in address information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

**Condition**

* FOR FIELD IN [lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress, lei:TransliteratedOtherAddress]:

    * lei:AdditionalAddressLine[1] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:AdditionalAddressLine[2] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:AdditionalAddressLine[3] NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * EITHER

        * lei:City NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * OR

        * FIELD IN ['lei:TransliteratedOtherAddress']

        * lei:TransliteratedOtherAddress/lei:City IN $CASE_INSENSITIVE(['NA'])

        * lei:TransliteratedOtherAddress/lei:Country IN ['NO']

    * lei:PostalCode NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:MailRouting NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

    * lei:FirstAddressLine NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[1] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[2] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:AdditionalAddressLine[3] NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:City NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:PostalCode NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:MailRouting NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED

FAIL, if lei:RegistationStatus is ISSUED and lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:City, lei:PostalCode or lei:MailRouting in lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress or lei:TransliteratedOtherAddress uses a placeholder value (excluding lei:FirstAddressLine and NA for lei:TransliteratedOtherAddress/lei:City in Norway) or consists only of punctuation characters

PASS, if lei:RegistationStatus is ISSUED and lei:FirstAddressLine, lei:AdditionalAddressLine[1], lei:AdditionalAddressLine[2], lei:AdditionalAddressLine[3], lei:City, lei:PostalCode and lei:MailRouting in lei:LegalAddress, lei:HeadquartersAddress, lei:OtherAddress and lei:TransliteratedOtherAddress do not use a placeholder value (excluding lei:FirstAddressLine and NA for lei:TransliteratedOtherAddress/lei:City in Norway) and do not consist only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000441 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 181 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | general, code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

RA999999 is not used as OtherValidationAuthority

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherValidationAuthorities $PRESENT

**Condition**

* FOR lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID NOT IN ['RA999999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or lei:OtherValidationAuthorities is not included

FAIL, if lei:RegistrationStatus ISSUED and lei:OtherValidationAuthorities is included and any lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA999999

PASS, if lei:RegistrationStatus ISSUED and lei:OtherValidationAuthorities is included and no lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA999999

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.2.3 Application of GLEIF Registration Authorities List' and '3.47 Other Validation Authorities' (www.gleif.org)

## C000443 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 182 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | language, names, addresses |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Transliterated language information shall be correct

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE']

* EITHER

    * $COUNT(lei:TransliteratedOtherEntityName) > 0 WITH:

        * lei:TransliteratedOtherEntityName/@xml:lang $PRESENT

    * EITHER

        * lei:LegalName/@xml:lang $PRESENT

    * OR

        * lei:OtherEntityName/@xml:lang $PRESENT

* OR

    * $COUNT(lei:TransliteratedOtherAddress) > 0 WITH:

        * lei:TransliteratedOtherAddress/@xml:lang $PRESENT

    * EITHER

        * lei:LegalAddress/@xml:lang $PRESENT

    * OR

        * lei:HeadquartersAddress/@xml:lang $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:TransliteratedOtherEntityName:

    * EITHER

        * lei:TransliteratedOtherEntityName/@xml:lang $EQUALS lei:LegalName/@xml:lang

    * OR

        * lei:TransliteratedOtherEntityName/@xml:lang $EQUALS lei:OtherEntityName/@xml:lang

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddress WITH:

    * lei:TransliteratedOtherAddress/@type IN ['AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS', 'PREFERRED_ASCII_TRANSLITERATED_LEGAL_ADDRESS']:

        * lei:TransliteratedOtherAddress/@xml:lang $UNIQUE

        * lei:TransliteratedOtherAddress/@xml:lang $EQUALS lei:LegalAddress/@xml:lang

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddress WITH:

    * lei:TransliteratedOtherAddress/@type IN ['AUTO_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS', 'PREFERRED_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS']:

        * lei:TransliteratedOtherAddress/@xml:lang $UNIQUE

        * lei:TransliteratedOtherAddress/@xml:lang $EQUALS lei:HeadquartersAddress/@xml:lang

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is ANNULLED or DUPLICATE or there are no lei:TransliteratedOtherEntityName with language tag present and there is no lei:LegalName or lei:OtherEntityName with language tag present or there is no lei:TransliteratedOtherAddress with language tag and there is no lei:LegalAddress or lei:HeadquartersAddress with language tag present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL and there is at least one lei:TransliteratedOtherEntityName with language tag present and for any of the applicable lei:TransliteratedOtherEntityNames the language tag is not the same as the one for lei:LegalName or lei:OtherEntityName or there is at least one lei:TransliteratedOtherAddress with language tag present and for any of the applicable lei:TransliteratedOtherAddress with type 'LegalAddress' the language tag is not the same as the one for lei:LegalAddress or the language tag for any applicable lei:TransliteratedOtherAddress with type 'LegalAddress' is not unique or for any of the applicable lei:TransliteratedOtherAddress with type 'HeadquartersAddress' the language tag is not the same as the one for lei:HeadquartersAddress or the language tag for any applicable lei:TransliteratedOtherAddress with type 'HeadquartersAddress' is not unique

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL and there is at least one lei:TransliteratedOtherEntityName with language tag present and for all of the applicable lei:TransliteratedOtherEntityName the language tag is the same as the one for lei:LegalName or lei:OtherEntityName or there is at least one lei:TransliteratedOtherAddress with language tag present and for all of the applicable lei:TransliteratedOtherAddress with type 'LegalAddress' the language tag is the same as the one for lei:LegalAddress and the language tag for all applicable lei:TransliteratedOtherAddress with type 'LegalAddress' is unique and for all of the applicable lei:TransliteratedOtherAddress with type 'HeadquartersAddress' the language tag is the same as the one for lei:HeadquartersAddress and the language tag for all applicable lei:TransliteratedOtherAddress with type 'HeadquartersAddress' is unique

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.9 Language, translation and transliteration' (www.gleif.org)

## C000445 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 183 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | names |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000271, C000466, C000467 |
| Classification | Duplicate detection, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure previous legal names are unique and not repetitive

**Precondition**

* COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityNameType IN ['PREVIOUS_LEGAL_NAME']

* lei:RegistrationStatus NOT IN ['ANNULLED']

**Condition**

* FOR ALL-APPLICABLE lei:OtherEntityName:

    * lei:OtherEntityName $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:OtherEntityName with lei:OtherEntityNameType PREVIOUS_LEGAL_NAME is present or if lei:RegistrationStatus ANNULLED

FAIL, if any lei:OtherEntityName with lei:OtherEntityNameType PREVIOUS_LEGAL_NAME is not unique (exact string match, no normalization) and lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL

PASS, if all lei:OtherEntityName with lei:OtherEntityNameType PREVIOUS_LEGAL_NAME are unique (exact string match, no normalization) and lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000446 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 184 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | code_lists, branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | C000287, C000401, C000457 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Correct legal form is provided for branch entities

**Precondition**

* lei:EntityCategory IN ['BRANCH']

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED']

    * rr:EndNode/rr:NodeID $VALID 

    * rr:StartNode/rr:NodeID NOT $EQUALS rr:EndNode/rr:NodeID

**Condition**

* lei:EntityLegalFormCode $EQUALS $END_NODE_RECORD lei:EntityLegalFormCode

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory not BRANCH or lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or there is not exactly one relationship record with rr:EndNode/rr:NodeID present in the Global LEI Repository and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED or LAPSED and rr:StartNode is not the same as rr:EndNode

FAIL, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and there is exactly one relationship record with rr:EndNode/rr:NodeID present in the Global LEI Repository and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED or LAPSED and rr:StartNode is not the same as rr:EndNode and lei:EntityLegalFormCode differs from the one used for the head office

PASS, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED or LAPSED and there is exactly one relationship record with rr:EndNode/rr:NodeID present in the Global LEI Repository and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED or LAPSED and rr:StartNode is not the same as rr:EndNode and lei:EntityLegalFormCode is the same as the one used for the head office

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

State Transition and Validation Rules for Common Data File formats Chapter '4.2 Issue New LEI – Branch' (www.gleif.org)

## C000448 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 185 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | general |
| Workbook category | field_relation |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Other Validation Authorities is present where applicable

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:ValidationAuthorityID $PRESENT

* lei:ValidationAuthorityID IN ['RA000091', 'RA000412', 'RA000533', 'RA000754']

**Condition**

* lei:OtherValidationAuthorities $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or lei:ValidationAuthorityID is not present or lei:ValidationAuthorityID is not RA000091, RA000412, RA000533 or RA000754

FAIL, if lei:RegistrationStatus ISSUED and lei:ValidationAuthorityID is RA000091, RA000412, RA000533 or RA000754 and lei:OtherValidationAuthorities is not available

PASS, if lei:RegistrationStatus ISSUED and lei:ValidationAuthorityID is RA000091, RA000412, RA000533 or RA000754 and lei:OtherValidationAuthorities is available

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.2.3 Application of GLEIF Registration Authorities List' and '3.47 Other Validation Authorities' (www.gleif.org)

## C000453 3.2.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 186 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language, names |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Historical-data validation, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid redundancy in legal name and alternative language legal name languages

**Precondition**

* lei:LegalName/@xml:lang $PRESENT

* lei:OtherEntityNames $PRESENT

* $COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityName/@xml:lang $PRESENT

    * lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']

* lei:RegistrationStatus NOT IN ['ANNULLED']

* IF lei:LegalJurisdiction IN ['CH']:

    * lei:EntityCreationDate >= $DATETIME('2016-07-01T00:00:00+00:00')

**Condition**

* EITHER

    * FOR ALL-APPLICABLE lei:OtherEntityName:

        * lei:OtherEntityName/@xml:lang NOT $EQUALS lei:LegalName/@xml:lang

    * $COUNT(ALL-APPLICABLE NOT $UNIQUE lei:OtherEntityName/@xml:lang) <= $COUNT(lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['TRADING_OR_OPERATING_NAME', 'PREVIOUS_LEGAL_NAME']) + 1

* OR

    * lei:LegalJurisdiction IN ['CH']

**Expected results**

NOT_APPLICABLE, if lei:LegalName/@xml:lang not present or no lei:OtherEntityName/@xml:lang with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present or lei:RegistrationStatus ANNULLED or if lei:LegalJurisdiction is CH and lei:EntityCreationDate is before 1 July 2016

FAIL, if lei:LegalName/@xml:lang is present and at least one lei:OtherEntityName/@xml:lang with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present and lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER and if lei:LegalJurisdiction is CH with lei:EntityCreationDate after 1 July 2016 and at least one applicable lei:OtherEntityName/@xml:lang is the same as lei:LegalName/@xml:lang or the count of lei:OtherEntityName/@xml:lang with the same language tag is larger than the count of lei:OtherEntityName with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME or PREVIOUS_LEGAL_NAME plus one and the lei:LegalJurisdiction is not CH

PASS, if lei:LegalName/@xml:lang is present and at least one lei:OtherEntityName/@xml:lang with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present and lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER and if lei:LegalJurisdiction is CH with lei:EntityCreationDate after 1 July 2016 and none of the applicable lei:OtherEntityName/@xml:lang is the same as lei:LegalName/@xml:lang and the count of lei:OtherEntityName/@xml:lang with the same language tag is smaller than or equal to the count of lei:OtherEntityName with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME or PREVIOUS_LEGAL_NAME plus one or the lei:LegalJurisdiction is CH

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.11 Other Entity Names' (www.gleif.org)

## C000454 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 187 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events, dates |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventRecordedDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:LastUpdateDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Last update date and recorded date are plausible

**Precondition**

* $COUNT($LEGAL_ENTITY_EVENTS) > 1

* lei:RegistrationStatus NOT IN ['ANNULLED','DUPLICATE']

**Condition**

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

	* lei:LegalEntityEventRecordedDate <= lei:LastUpdateDate

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is DUPLICATE or ANNULLED or if no legal entity events are present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and at least one legal entity event is included with lei:LegalEntityEventRecordedDate larger than lei:LastUpdateDate

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and for all legal entity events lei:LegalEntityEventRecordedDate is smaller than or equal to lei:LastUpdateDate

**Rationale**

ROC policy on Legal Entity Events and Data History in the Global LEI System (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

GLEIF State Transition and Validation Rules for Common Data File formats, chapters 3.38 and 3.32 (www.gleif.org)

## C000456 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 188 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | sole_proprietor, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Report no parent entities for sole proprietors

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory IN ['SOLE_PROPRIETOR']

**Condition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

    * rr:RegistrationStatus $MUTABLE

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionReason IN ['NON_CONSOLIDATING', 'NATURAL_PERSONS']

    * repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionReason IN ['NON_CONSOLIDATING', 'NATURAL_PERSONS']

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED or if lei:EntityCategory is not SOLE_PROPRIETOR

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is SOLE_PROPRIETOR and there is at least one Parent Relationship Record reported with rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL or not exactly one Relationship Exception with repex:ExceptionReason NON_CONSOLIDATING or NATURAL_PERSONS for repex:ExceptionCategory DIRECT_ACCOUNTING_CONSOLIDATION_PARENT or not exactly one Relationship Exception with repex:ExceptionReason NON_CONSOLIDATING or NATURAL_PERSONS for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is SOLE_PROPRIETOR and there is no Parent Relationship Record reported with rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and there are exactly one Relationship Exception with repex:ExceptionReason NON_CONSOLIDATING or NATURAL_PERSONS for repex:ExceptionCategory DIRECT_ACCOUNTING_CONSOLIDATION_PARENT and exactly one Relationship Exception with repex:ExceptionReason NON_CONSOLIDATING or NATURAL_PERSONS for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

**Rationale**

ROC statement on individuals acting in a business capacity (https://www.leiroc.org/publications/gls/lou_20150930-1.pdf)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000457 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 189 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | branch, corroboration |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000287, C000401, C000446 |
| Classification | Duplicate detection, Relationship validation, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Branch entity must be registered

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE']

* lei:EntityCategory IN ['BRANCH']

* EITHER

    * lei:RegistrationAuthority $PRESENT

    * lei:RegistrationAuthorityID $PRESENT

* OR

    * lei:ValidationAuthority $PRESENT

    * lei:ValidationAuthorityID $PRESENT

**Condition**

* lei:RegistrationAuthorityID NOT IN ['RA999999']

* lei:ValidationAuthorityID NOT IN ['RA999999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus ANNULLED or DUPLICATE or lei:EntityCategory is not BRANCH or lei:RegistrationAuthority not present or lei:RegistrationAuthorityID not present or lei:ValidationAuthority not present or lei:ValidationAuthorityID not present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityCategory is BRANCH and lei:RegistrationAuthorityID is RA999999 or lei:ValidationAuthorityID is RA999999

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, RETIRED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityCategory is BRANCH and lei:RegistrationAuthorityID is not RA999999 and lei:ValidationAuthorityID is not RA999999

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.2. Issue New LEI – Branch' (www.gleif.org)

## C000458 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 190 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | level2 |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Unsupported or unclear |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Frontend, Backend |
| Feasibility | Feasible after rule review and tests |
| Status | PENDING |
| Reason | Candidate for a reviewed TypeScript rule; no rule is implemented in Phase 1. |

**Intention**

International organizations use correct reporting exception reason

**Precondition**

* lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

* $COUNT($REPORTED_EXCEPTIONS) > 0

**Condition**

* FOR ALL-APPLICABLE $REPORTED_EXCEPTIONS:

    * repex:ExceptionReason IN ['NO_KNOWN_PERSON', 'NO_LEI']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not INTERNATIONAL_ORGANIZATION or there are no reported exceptions

FAIL, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and there are one or more reported exceptions and for at least one of them repex:ExceptionReason is different from NO_KNOWN_PERSON or NO_LEI

PASS, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and there are one or more reported exceptions and for all of them repex:ExceptionReason corresponds to NO_KNOWN_PERSON or NO_LEI

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.7. Issue New LEI – International organization' (www.gleif.org)

## C000459 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 191 |
| Tag | Report |
| Criterion | PROVENANCE |
| Subject area | state_transition |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Historical-data validation, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Detect inactive entities that become active

**Precondition**

* lei:LEI $VALID

* $PREVIOUS_VERSION(RUT lei:RegistrationStatus) IN ['RETIRED']

**Condition**

* lei:RegistrationStatus IN ['RETIRED','ANNULLED','DUPLICATE','PENDING_TRANSFER']

**Expected results**

NOT_APPLICABLE, if the lei:LEI does not exist in the global repository or if the version of this record in the global repository has lei:RegistrationStatus ISSUED, LAPSED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL

FAIL, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus RETIRED and the lei:RegistrationStatus of the record under test is ISSUED, LAPSED or PENDING_ARCHIVAL

PASS, if the lei:LEI exists in the global repository and if the version of this record in the global repository has lei:RegistrationStatus RETIRED and the lei:RegistrationStatus of the record under test is RETIRED, DUPLICATE, ANNULLED or PENDING_TRANSFER

Note:  This check will be available only in the Data Governance Pre-Check facility and will be used as a warning for the LEI issuers by notifying them about an illegal state transition.

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.3. Life cycle' (www.gleif.org)

## C000460 3.0.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 192 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | addresses |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Region |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure address region matches with country information

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* EITHER

    * lei:LegalAddress/lei:Region $PRESENT

    * lei:LegalAddress/lei:Region IN $ISO_3166_2 

* OR

    * lei:HeadquartersAddress/lei:Region $PRESENT

    * lei:HeadquartersAddress/lei:Region IN $ISO_3166_2

* OR

    * COUNT(lei:OtherAddresses) > 0 WITH:

        * lei:OtherAddress/lei:Region $PRESENT

        * lei:OtherAddress/lei:Region IN $ISO_3166_2

* OR

    * COUNT(lei:TransliteratedOtherAddresses) > 0 WITH:

        * lei:TransliteratedOtherAddress/lei:Region $PRESENT

        * lei:TransliteratedOtherAddress/lei:Region IN $ISO_3166_2

**Condition**

* lei:LegalAddress/lei:Country $EQUALS lei:LegalAddress/lei:Region $ISO_3166_1_ALPHA_2

* lei:HeadquartersAddress/lei:Country $EQUALS lei:HeadquartersAddress/lei:Region $ISO_3166_1_ALPHA_2

* FOR ALL-APPLICABLE lei:OtherAddress:

    * lei:OtherAddress/lei:Country $EQUALS lei:OtherAddress/lei:Region $ISO_3166_1_ALPHA_2

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddress:

    * lei:TransliteratedOtherAddress/lei:Country $EQUALS lei:TransliteratedOtherAddress/lei:Region $ISO_3166_1_ALPHA_2

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if no lei:LegalAddress/lei:Region, no lei:HeadquartersAddress/lei:Region and no lei:OtherAddresses with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddresses with lei:TransliteratedOtherAddress/lei:Region present

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and there is lei:LegalAddress/lei:Region or lei:HeadquartersAddress/lei:Region present or at least one lei:OtherAddresses with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddresses with lei:TransliteratedOtherAddress/lei:Region present and for at least one applicable lei:Region element the ISO_3166_1 alpha-2 country code belonging to the ISO 3166 subdivision code does not match the respective lei:Country element

PASS, if lei:RegistrationStatus ISSUED or LAPSED and there is lei:LegalAddress/lei:Region or lei:HeadquartersAddress/lei:Region present or at least one lei:OtherAddresses with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddresses with lei:TransliteratedOtherAddress/lei:Region present and for all applicable lei:Region elements the ISO_3166_1 alpha-2 country code belonging to the ISO 3166 subdivision code match(es) the respective lei:Country element(s)

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000462 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 193 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | successor, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Successor information does not contain any placeholder values

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'RETIRED']

* EITHER

    * lei:SuccessorEntityName $PRESENT

* OR

    * COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

        * lei:AffectedField WITH:

            * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName']

**Condition**

* FOR ALL-APPLICABLE lei:SuccessorEntityName:

    * lei:SuccessorEntityName NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:SuccessorEntityName NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:SuccessorEntityName NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:SuccessorEntityName NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE and lei:SuccessorEntityName is not present and no legal entity event is present with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName'

FAIL, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and lei:SuccessorEntityName is a placeholder value or consists only of punctuation characters or there is at least one legal entity event with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName' that has a lei:SuccessorEntityName which is a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and lei:SuccessorEntityName is not a placeholder value and not only consists of punctuation characters and there is no legal entity event with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName' that has a lei:SuccessorEntityName which is a placeholder value or consists only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.27. Successor Entity' (www.gleif.org)

## C000462 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 194 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | successor, patterns |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:AffectedFields/lei:AffectedField/@field_xpath |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Successor information does not contain any placeholder values

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'RETIRED']

* EITHER

    * lei:SuccessorEntityName $PRESENT

* OR

    * COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

        * lei:AffectedField WITH:

            * lei:AffectedField/@field_xpath IN ['/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName']

**Condition**

* FOR ALL-APPLICABLE lei:SuccessorEntityName:

    * lei:SuccessorEntityName NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:SuccessorEntityName NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * lei:SuccessorEntityName NOT CONSISTING-ONLY-OF $PUNCTUATION_CHARACTER

    * lei:SuccessorEntityName NOT IN $CASE_INSENSITIVE($PLACEHOLDER_LIST)

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE and lei:SuccessorEntityName is not present and no legal entity event is present with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName'

FAIL, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and lei:SuccessorEntityName is a placeholder value or consists only of punctuation characters or there is at least one legal entity event with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName' that has a lei:SuccessorEntityName which is a placeholder value or consists only of punctuation characters

PASS, if lei:RegistrationStatus ISSUED, LAPSED or RETIRED and lei:SuccessorEntityName is not a placeholder value and not only consists of punctuation characters and there is no legal entity event with lei:AffectedField/@field_xpath '/lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorEntityName' that has a lei:SuccessorEntityName which is a placeholder value or consists only of punctuation characters

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.27. Successor Entity' (www.gleif.org)

## C000464 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 195 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | addresses, code_lists |
| Workbook category | value_ranges |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Region |
| Related checks | C000075, C000351 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Appropriate code in other addresses region and transliterated other addresses region

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* EITHER

    * COUNT(lei:OtherAddress) > 0 WITH:

        * lei:OtherAddress/lei:Region $PRESENT

* OR

    * COUNT(lei:TransliteratedOtherAddress) > 0 WITH:

        * lei:TransliteratedOtherAddress/lei:Region $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddresses:

    * lei:OtherAddress/lei:Region IN $ISO_3166_2

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddresses:

    * lei:TransliteratedOtherAddress/lei:Region IN $ISO_3166_2

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if no lei:OtherAddress with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddress with lei:TransliteratedOtherAddress/lei:Region is present

FAIL, if lei:RegistrationStatus ISSUED or LAPSED and there is at least one lei:OtherAddress with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddress with lei:TransliteratedOtherAddress/lei:Region present and at least one applicable lei:Region element is not a sub-division code from the ISO 3166-2 code list

PASS, if lei:RegistrationStatus ISSUED or LAPSED and there is at least one lei:OtherAddress with lei:OtherAddress/lei:Region or lei:TransliteratedOtherAddress with lei:TransliteratedOtherAddress/lei:Region present and all applicable lei:Region elements are a sub-division code from the ISO 3166-2 code list

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

ROC policy 'LEI Data File Format 1.0' Chapter '3.4.12 RegionCode Data Type' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000465 3.4.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 196 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | general, dates |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Workflow-specific validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Initial registration date is plausible

**Precondition**

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE']

**Condition**

* IF lei:LEI $STARTS_WITH $LEI_ISSUER_PREFIXES/PREFIX:

    * lei:InitialRegistrationDate $DATE_PART >= $LEI_ISSUER_LIST/START_DATE $DATE_PART

* IF lei:LEI NOT $STARTS_WITH $LEI_ISSUER_PREFIXES/PREFIX:

    * lei:InitialRegistrationDate $DATE_PART >= $DATETIME('2012-06-05T00:00:00+00:00') $DATE_PART

**Expected results**

NOT_APPLICABLE, if the lei:RegistrationStatus is ANNULLED, DUPLICATE

FAIL, if the lei:RegistrationStatus is ISSUED, LAPSED, PENDING_ARCHIVAL, PENDING_TRANSFER or RETIRED and if lei:LEI starts with an lei issuer's prefix and the date part of lei:InitialRegistrationDate is before the lei issuer's operational start date (date part) minus one buffer day or if lei:LEI does not start with an lei issuer's prefix and the date part of lei:InitialRegistrationDate is before the '2012-06-05'

PASS, if the lei:RegistrationStatus is ISSUED, LAPSED, PENDING_ARCHIVAL, PENDING_TRANSFER or RETIRED and if lei:LEI starts with an lei issuer's prefix and the date part of lei:InitialRegistrationDate is equal to or after the lei issuer's operational start date (date part) minus one buffer day or if lei:LEI does not start with an lei issuer's prefix and the date part of lei:InitialRegistrationDate is equal to or after the '2012-06-05'

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.37 Initial Registration Date (context: LEI-CDF)' (www.gleif.org)

## C000466 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 197 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | names |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | C000271, C000445, C000467 |
| Classification | Duplicate detection, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure translated legal names are unique

**Precondition**

* COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']

* lei:LegalJurisdiction NOT IN ['CH']

**Condition**

* FOR ALL-APPLICABLE lei:OtherEntityName:

    * lei:OtherEntityName NOT $EQUALS lei:LegalName

    * lei:OtherEntityName $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present or if lei:LegalJurisdiction is in CH

FAIL, if any lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME matches the lei:LegalName or is not unique (exact string match, no normalization)

PASS, if all lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME do not match the lei:LegalName and are unique (exact string match, no normalization)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.11. Other Entity Names' (www.gleif.org)

## C000467 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 198 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | names |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | C000271, C000445, C000466 |
| Classification | Duplicate detection, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure transliterated legal names are unique

**Precondition**

* lei:TransliteratedOtherEntityNames $PRESENT

* lei:LegalJurisdiction NOT IN ['CH']

**Condition**

* FOR lei:TransliteratedOtherEntityName:

    * lei:TransliteratedOtherEntityName NOT $EQUALS lei:LegalName

    * lei:TransliteratedOtherEntityName $UNIQUE

**Expected results**

NOT_APPLICABLE, if no lei:TransliteratedOtherEntityName is present or lei:LegalJurisdiction is CH

FAIL, if lei:LegalJurisdiction is not CH and any lei:TransliteratedOtherEntityName matches the lei:LegalName or is not unique (exact string match, no normalization)

PASS, if lei:LegalJurisdiction is not CH and all lei:TransliteratedOtherEntityNames do not match the lei:LegalName and are unique (exact string match, no normalization)

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000468 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 199 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | names, unique |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherEntityNames/lei:TransliteratedOtherEntityName |
| Related checks | None supplied |
| Classification | Duplicate detection, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Translated names shall be different than transliterated names

**Precondition**

* lei:TransliteratedOtherEntityNames $PRESENT

* COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityNameType IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']

**Condition**

* FOR ALL-APPLICABLE lei:OtherEntityName:

    * FOR lei:TransliteratedOtherEntityName:

        * lei:OtherEntityName NOT $EQUALS lei:TransliteratedOtherEntityName

**Expected results**

NOT_APPLICABLE, if no lei:TransliteratedOtherEntityNames are present or no lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is available

FAIL, if at least one lei:TransliteratedOtherEntityName is present and any of the available lei:OtherEntityNames with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME matches any of the lei:TransliteratedOtherEntityNames (exact string match, no normalization)

PASS, if at least one lei:TransliteratedOtherEntityName is present and all of the available lei:OtherEntityNames with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME do not match any of the lei:TransliteratedOtherEntityNames (exact string match, no normalization)

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000469 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 200 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | lifecycle, branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Branches shall be inactive if their head office is inactive

**Precondition**

* lei:EntityCategory IN ['BRANCH']

* lei:RegistrationStatus NOT IN ['ANNULLED', 'DUPLICATE']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * rr:EndNode/rr:NodeID $VALID

    * $END_NODE_RECORD lei:RegistrationStatus IN ['RETIRED']

    * rr:StartNode/rr:NodeID NOT $EQUALS rr:EndNode/rr:NodeID

**Condition**

* EITHER

    * lei:RegistrationStatus IN ['RETIRED']

* OR

    * $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH:

        * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

        * rr:EndNode/rr:NodeID $VALID

        * rr:RegistrationStatus IN ['PUBLISHED', 'LAPSED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

        * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED', 'LAPSED', 'PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory not BRANCH or lei:RegistrationStatus DUPLICATE or ANNULLED or there is no relationship record of rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:StartNode not the same as rr:EndNode with rr:EndNode/rr:NodeID present in the Global LEI Repository that has lei:RegistrationStatus RETIRED

FAIL, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL or RETIRED and there is at least one relationship record of rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:StartNode not the same as rr:EndNode with rr:EndNode/rr:NodeID present in the Global LEI Repository that has lei:RegistrationStatus RETIRED and the record under test has lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and there is no additional relationship record of rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL with rr:EndNode/rr:NodeID present in the Global LEI Repository that has lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL

PASS, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL or RETIRED and there is at least one relationship record of rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:StartNode not the same as rr:EndNode with rr:EndNode/rr:NodeID present in the Global LEI Repository that has lei:RegistrationStatus RETIRED and the record under test has lei:RegistrationStatus RETIRED or there is at least one additional relationship record of rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL with rr:EndNode/rr:NodeID present in the Global LEI Repository that has lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

## C000470 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 201 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000245, C000471 |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Provide complete, distinct parent information for RETIRED non-branches

**Precondition**

* lei:EntityCategory NOT IN ['BRANCH']

* lei:InitialRegistrationDate >= $DATETIME('2024-04-11T00:00:00+00:00')

* lei:RegistrationStatus IN ['RETIRED']

**Condition**

* FOR $REPORTED_DIRECT_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1 

    * OR 

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) >= 1 WITH: 

            * rr:RegistrationStatus IN ['RETIRED']

* FOR $REPORTED_ULTIMATE_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1

    * OR 

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) >= 1 WITH: 

            * rr:RegistrationStatus IN ['RETIRED']

**Expected results**

NOT_APPLICABLE, if lei:InitialRegistrationDate is earlier than 11 April 2024 midnight UTC or lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE or lei:EntityCategory is BRANCH

FAIL, if lei:InitialRegistrationDate is equals to or later than 11 April 2024 midnight UTC and lei:EntityCategory not BRANCH and lei:RegistrationStatus RETIRED and no direct/ultimate parent information is reported (either Reporting Exceptions or relationship record with rr:RegistrationStatus RETIRED) or if more than one such reporting exception is provided

PASS, if lei:InitialRegistrationDate is equals to or later than 11 April 2024 midnight UTC and lei:EntityCategory not BRANCH and lei:RegistrationStatus RETIRED and exactly one direct and one ultimate parent exception is reported or at least one relationship record with rr:RegistrationStatus RETIRED is reported for direct and ultimate parent

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000471 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 202 |
| Tag | Report |
| Criterion | COMPLETENESS |
| Subject area | general, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000245, C000470 |
| Classification | Duplicate detection, Relationship validation, Date validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Provide complete, distinct parent information for LAPSED non-branches

**Precondition**

* lei:EntityCategory NOT IN ['BRANCH']

* lei:InitialRegistrationDate >= $DATETIME('2018-01-01T00:00:00+00:00')

* lei:RegistrationStatus IN ['LAPSED']

**Condition**

* FOR $REPORTED_DIRECT_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1 

    * OR 

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

            * rr:RegistrationStatus IN ['LAPSED']

* FOR $REPORTED_ULTIMATE_PARENT_INFO:

    * EITHER

        * $COUNT($REPORTED_EXCEPTIONS) == 1

    * OR 

        * $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

            * rr:RegistrationStatus IN ['LAPSED']

**Expected results**

NOT_APPLICABLE, if lei:InitialRegistrationDate earlier than 1 January 2018 midnight UTC or lei:RegistrationStatus ISSUED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE or lei:EntityCategory is BRANCH

FAIL, if lei:InitialRegistrationDate equals to or later than 1 January 2018 midnight UTC and lei:EntityCategory not BRANCH and lei:RegistrationStatus LAPSED and no direct/ultimate parent information is reported (either Reporting Exceptions or relationship record with rr:RegistrationStatus LAPSED) or if more than one such reporting occurs

PASS, if lei:InitialRegistrationDate equals to or later than 1 January 2018 midnight UTC and lei:EntityCategory not BRANCH and lei:RegistrationStatus LAPSED and exactly one direct and one ultimate parent information is reported (either Reporting Exception or relationship record with rr:RegistrationStatus LAPSED)

**Rationale**

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000472 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 203 |
| Tag | Report |
| Criterion | COMPREHENSIVENESS |
| Subject area | funds, level2 |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipStatus |
| Related checks | None supplied |
| Classification | Relationship validation, Date validation, Published-record validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Relationships for funds in formation are applied correctly

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipStatus IN ['NULL']

    * rr:RegistrationStatus IN ['PUBLISHED']

**Condition**

* lei:EntityCategory IN ['FUND']

* lei:EntityCreationDate NOT $PRESENT

* lei:EntityStatus IN ['NULL']

**Expected results**

NOT_APPLICABLE, if no relationships are present that have rr:RelationshipStatus NULL and rr:RegistrationStatus PUBLISHED

FAIL, if at least one relationship is present that has rr:RelationshipStatus NULL and rr:RegistrationStatus PUBLISHED and lei:EntityCategory is not FUND or lei:EntityCreationDate is present or lei:EntityStatus is ACTIVE or INACTIVE

PASS, if at least one relationship is present that has rr:RelationshipStatus NULL and rr:RegistrationStatus PUBLISHED and lei:EntityCategory is FUND and lei:EntityCreationDate is not present and lei:EntityStatus is NULL

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.4 Issue New LEI Fund in formation' (wwww.gleif.org)

## C000473 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 204 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000416, C000438, C000476, C000477 |
| Classification | Relationship validation, Date validation, Published-record validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct children use the same ultimate parent

**Precondition**

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH: 

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID $VALID

**Condition**

* FOR ALL-APPLICABLE $REPORTED_CHILD_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH $COUNT(REPORTED_ULTIMATE_PARENT_INFO) == 1 AND rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * EITHER

        * $REFERRED_RECORD rr:EndNode/rr:NodeID $EQUALS RUT rr:EndNode/rr:NodeID WITH:

            * RUT rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

            * RUT rr:RegistrationStatus IN ['PUBLISHED']

    * OR

        * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

            * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

            * repex:ExceptionReason IN ['NON_PUBLIC']

**Expected results**

NOT_APPLICABLE, if there is no child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if there is not exactly one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository present

FAIL, if there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository present and one of the parent entities of the direct child relationship chain reporting only one ultimate parent information does not use the same rr:EndNode/rr:NodeID with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY as the record under test and does not use repex:ExceptionReason NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

PASS, if there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY, rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository present and all of the parent entities of the direct child relationship chain reporting only one ultimate parent information use the same rr:EndNode/rr:NodeID with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY as the record under test or use repex:ExceptionReason NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000474 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 205 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | patterns |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Ensure other validation authority is used correctly

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* lei:OtherValidationAuthorityID $PRESENT

**Condition**

* $NORMALIZED(lei:OtherValidationAuthorityID) NOT $PATTERN_MATCH('/^RA\d{6}$/')

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED lei:LegalName

**Expected results**

NOT_APPLICABLE, if the lei:RegistrationStatus is RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE or if lei:OtherValidationAuthorityID is not present

FAIL, if the lei:RegistrationStatus is ISSUED or LAPSED and lei:OtherValidationAuthorityID (normalized) has the format of an RA Code or lei:OtherValidationAuthorityID (normalized) is the same as lei:LegalName (normalized)

PASS, if the lei:RegistrationStatus is ISSUED or LAPSED and lei:OtherValidationAuthorityID (normalized) does not have the format of an RA Code and lei:OtherValidationAuthorityID (normalized) is not the same as lei:LegalName (normalized)

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.45 Other Validation Authority ID (context: LEI-CDF)' (www.gleif.org)

## C000475 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 206 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000335, C000378, C000419, C000429 |
| Classification | Relationship validation, Reference-list validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

The legal name information is provided in local language that matches the jurisdiction

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalJurisdiction IN ['BG', 'GE', 'KH', 'KR', 'MK', 'RU', 'TH', 'UA', 'VN']

* lei:EntityCategory NOT IN ['BRANCH']

* lei:LegalName/@xml:lang $PRESENT

**Condition**

* EITHER

    * lei:LegalName/@xml:lang $EQUALS $COUNTRY_LANGUAGE_LIST/country

* OR

    * lei:LegalName/@xml:lang $EQUALS $REGIONAL_LANGUAGE_LIST/jurisdiction

**Expected results**

NOT_APPLICABLE, if language information for lei:LegalName is not present or if lei:RegistrationStatus is not ISSUED or if lei:LegalJurisdiction is not in scope or if lei:EntityCategory is BRANCH

FAIL, if language information for lei:LegalName is present and lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is in scope and lei:EntityCategory is not BRANCH and if lei:LegalName/@xml:lang does not match the expected administrative or regional language for the given lei:LegalJurisdiction

PASS, if language information for lei:LegalName is present and lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is in scope and lei:EntityCategory is not BRANCH and if lei:LegalName/@xml:lang matches the expected administrative or regional language for the given lei:LegalJurisdiction

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.10. Legal Name' (www.gleif.org)

State Transition and Validation Rules for Common Data File formats Chapter '2.9. Language, translation and transliteration' (www.gleif.org)

## C000476 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 207 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000416, C000438, C000473, C000477, C000482 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct children use the same reporting exception

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH: 

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) == 0 WITH: 

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

    * repex:ExceptionReason IN ['NO_LEI', 'NON_CONSOLIDATING', 'NATURAL_PERSONS', 'NO_KNOWN_PERSON']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_CHILD_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH $COUNT(REPORTED_ULTIMATE_PARENT_INFO) == 1 AND WITH rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

        * EITHER

            * repex:ExceptionReason $EQUALS RUT repex:ExceptionReason

            * $REFERRED_RECORD $COUNT($REPORTED_RELATIONSHIPS) == 0 WITH:

                * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

                * rr:RegistrationStatus IN ['PUBLISHED']

        * OR

            * repex:ExceptionReason IN ['NON_PUBLIC']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or if there is no child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if there is at least one child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if there is not exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present

FAIL, if lei:RegistrationStatus ISSUED and there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is no child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present and one of the parent entities of the direct child relationship chain with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT reporting only one ultimate parent information does not use the same repex:ExceptionReason as the record under test and does not use repex:ExceptionReason NON_PUBLIC or reports a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

PASS, if lei:RegistrationStatus ISSUED and there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is no child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present and all of the parent entities of the direct child relationship chain with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT reporting only one ultimate parent information use the same repex:ExceptionReason as the record under test or use repex:ExceptionReason NON_PUBLIC and do not report a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000477 3.1.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 208 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000416, C000438, C000473, C000476, C000483 |
| Classification | Relationship validation, Date validation, Published-record validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct parents use the same reporting exception

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID $VALID

    * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

    * repex:ExceptionReason IN ['NO_LEI', 'NON_CONSOLIDATING', 'NATURAL_PERSONS', 'NO_KNOWN_PERSON']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH $COUNT(REPORTED_ULTIMATE_PARENT_INFO == 1) AND WITH rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

        * EITHER

            * repex:ExceptionReason $EQUALS RUT repex:ExceptionReason

            * $REFERRED_RECORD $COUNT($REPORTED_RELATIONSHIPS) == 0 WITH:

                * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

                * rr:RegistrationStatus IN ['PUBLISHED']

        * OR

            * repex:ExceptionReason IN ['NON_PUBLIC']

**Expected results**

NOT_APPLICABLE, if there is not exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present or if there is not exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present

FAIL, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present and one of the direct parent entities in the chain does not report an exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT with the same repex:ExceptionReason as the record under test and does not use repex:ExceptionReason NON_PUBLIC and no additional/concurrent published relationship record for ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT is present or reports a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY with rr:RegistrationStatus PUBLISHED

PASS, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NO_LEI, NON_CONSOLIDATING, NATURAL_PERSONS or NO_KNOWN_PERSON present and all of the direct parent entities in the chain report an exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT with the same repex:ExceptionReason as the record under test or use repex:ExceptionReason NON_PUBLIC with additional/concurrent published relationship record for ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT is present and do not report a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000478 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 209 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events, names |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Previous legal names are listed after legal name change

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($LEGAL_ENTITY_EVENTS) > 0 WITH:

    * lei:LegalEntityEventType IN ['CHANGE_LEGAL_NAME']

    * lei:LegalEntityEventEffectiveDate >= $DATETIME('2022-04-01T00:00:00+00:00')

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * $COUNT($REFERRED_EVENT) == 0 WITH:

        * $REFERRED_EVENT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

        * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

        * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

        * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

**Condition**

* $COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityNameType IN ['PREVIOUS_LEGAL_NAME']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PRENDING_ARCHIVAL, DUPLICATE or ANNULLED or there is no lei:LegalEntityEvent with lei:LegalEntityEventType CHANGE_LEGAL_NAME and lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventEffectiveDate on or later than 1 April 2022 midnight UTC or this has been WITHDRAWN_CANCELLED

FAIL, if lei:RegistrationStatus is ISSUED and there is at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType CHANGE_LEGAL_NAME and lei:LegalEntityEventEffectiveDate on or later than 1 April 2022 midnight UTC with no corresponding event with /@event_status WITHDRAWN_CANCELLED and there is no lei:OtherEntityName with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME present

PASS, if lei:RegistrationStatus is ISSUED and there is at least one lei:LegalEntityEvent with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType CHANGE_LEGAL_NAME and lei:LegalEntityEventEffectiveDate on or later than 1 April 2022 midnight UTC with no corresponding event with /@event_status WITHDRAWN_CANCELLED and there is at least one lei:OtherEntityName with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME present

**Rationale**

ROC Policy on Legal Entity Events (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.11 Other Entity Names' (www.gleif.org)

## C000479 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 210 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | le_events, names |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/@event_status, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Historical-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All previous name changes have corresponding legal entity events

**Precondition**

* lei:EntityCreationDate >= $DATETIME('2022-04-01T00:00:00+00:00')

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT(lei:OtherEntityName) > 0 WITH:

    * lei:OtherEntityNameType IN ['PREVIOUS_LEGAL_NAME']

**Condition**

* $COUNT($LEGAL_ENTITY_EVENTS) >= $COUNT(ALL-APPLICABLE lei:OtherEntityName) WITH:

    * lei:LegalEntityEvent/@event_status IN ['COMPLETED']

    * lei:LegalEntityEventType IN ['CHANGE_LEGAL_NAME']

    * $COUNT($REFERRED_EVENT) == 0 WITH:

        * $REFERRED_EVENT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

        * lei:LegalEntityEventEffectiveDate $DATE_PART == $REFERRED_EVENT lei:LegalEntityEventEffectiveDate $DATE_PART

        * lei:LegalEntityEventType == $REFERRED_EVENT lei:LegalEntityEventType

        * lei:ValidationDocuments == $REFERRED_EVENT lei:ValidationDocuments

**Expected results**

NOT_APPLICABLE, if lei:EntityCreationDate is earlier than 1 April 2022 midnight UTC or lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or there is no lei:OtherEntityName with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME present

FAIL, if lei:EntityCreationDate is equals to or later than 1 April 2022 midnight UTC and lei:RegistrationStatus is ISSUED and the count of lei:OtherEntityNames with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME is larger than the count of lei:LegalEntityEvents with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType CHANGE_LEGAL_NAME that do not have any corresponding event with /@event_status WITHDRAWN_CANCELLED

PASS, if lei:EntityCreationDate is equals to or later than 1 April 2022 midnight UTC and lei:RegistrationStatus is ISSUED and the count of lei:OtherEntityNames with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME is smaller than or equal to the count of lei:LegalEntityEvents with lei:LegalEntityEvent/@event_status COMPLETED and lei:LegalEntityEventType CHANGE_LEGAL_NAME that do not have any corresponding event with /@event_status WITHDRAWN_CANCELLED

**Rationale**

ROC Policy on Legal Entity Events (https://www.leiroc.org/publications/gls/roc_20181030-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.11 Other Entity Names' (www.gleif.org)

## C000482 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 211 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | PRE_CHECK |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000476, C000483 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | PRE_CHECK |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct children confirm that the ultimate parent is not public

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH: 

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) == 0 WITH: 

    * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH: 

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

    * repex:ExceptionReason IN ['NON_PUBLIC']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_CHILD_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

        * repex:ExceptionReason $EQUALS RUT repex:ExceptionReason

    * $REFERRED_RECORD $COUNT($REPORTED_RELATIONSHIPS) == 0 WITH:

        * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

        * rr:RegistrationStatus IN ['PUBLISHED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or if there is no child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if there is at least one child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if there is not exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NON_PUBLIC present

FAIL, if lei:RegistrationStatus ISSUED and there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is no child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NON_PUBLIC present and one of the parent entities of the direct child relationship chain with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT does not use the same repex:ExceptionReason as the record under test or reports a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

PASS, if lei:RegistrationStatus ISSUED and there is at least one child relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is no child relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and if there is exactly one reporting exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NON_PUBLIC present and all of the parent entities of the direct child relationship chain with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT use the same repex:ExceptionReason as the record under test and do not report a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

ROC policy 'Collecting Data on Direct and Ultimate Parents of Legal Entities in the Global LEI System' (https://www.leiroc.org/publications/gls/lou_20161003-1.pdf)

## C000483 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 212 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | level2, redundancy |
| Workbook category | record_relation |
| Context | PRE_CHECK |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | C000477, C000482 |
| Classification | Relationship validation, Date validation, Published-record validation, Cross-field validation |
| Applicability | PRE_CHECK |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

All direct parents confirm that the ultimate parent is not public

**Precondition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:EndNode/rr:NodeID $VALID

    * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_EXCEPTIONS) == 1 WITH:

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

    * repex:ExceptionReason IN ['NON_PUBLIC']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS IN $RELATIONSHIP_CHAIN WITH rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY']:

    * $REFERRED_RECORD $COUNT($REPORTED_EXCEPTIONS) > 0 WITH:

        * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

        * repex:ExceptionReason $EQUALS RUT repex:ExceptionReason

    * $REFERRED_RECORD $COUNT($REPORTED_RELATIONSHIPS) == 0 WITH:

        * rr:RelationshipType IN ['IS_ULTIMATELY_CONSOLIDATED_BY']

        * rr:RegistrationStatus IN ['PUBLISHED']

**Expected results**

NOT_APPLICABLE, if there is not exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present or if there is not exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and repex:ExceptionReason NON_PUBLIC present present

FAIL, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and one of the parent entities of the direct parent relationship chain does not report an exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT with the same repex:ExceptionReason as the record under test or reports a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

PASS, if there is exactly one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID existing in the repository and lei:RegistrationStatus ISSUED present and if there is exactly one reported exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT and all of the parent entities of the direct parent relationship chain report an exception with repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT with the same repex:ExceptionReason as the record under test and do not report a relationship with rr:RelationshipType IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000484 3.2.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 213 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | branch, addresses |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region |
| Related checks | C000485 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Headquarters address of branch matches with its head office legal address

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory IN ['BRANCH']

* $COUNT($REPORTED_RELATIONSHIPS) == 1 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * $COUNT($END_NODE_RECORD) == 1 WITH:

        * $END_NODE_RECORD $VALID

        * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

**Condition**

* EITHER

    * lei:HeadquartersAddress/lei:Country $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:Country

    * lei:HeadquartersAddress/lei:City $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:City

    * IF lei:HeadquartersAddress/lei:Region $PRESENT:

        * IF $END_NODE_RECORD lei:LegalAddress/lei:Region $PRESENT:

            * lei:HeadquartersAddress/lei:Region $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:Region

    * IF lei:HeadquartersAddress/lei:PostalCode $PRESENT:

        * IF $END_NODE_RECORD lei:LegalAddress/lei:PostalCode $PRESENT:

            * lei:HeadquartersAddress/lei:PostalCode $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:PostalCode

* OR

    * IF $END_NODE_RECORD lei:OtherAddresses $PRESENT:

        * COUNT($END_NODE_RECORD lei:OtherAddress/@type IN ["ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS"]) > 0 WITH:

            * lei:HeadquartersAddress/lei:Country $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:Country

            * lei:HeadquartersAddress/lei:City $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:City

            * IF lei:HeadquartersAddress/lei:Region $PRESENT:

                * IF $END_NODE_RECORD lei:OtherAddress/lei:Region $PRESENT:

                    * lei:HeadquartersAddress/lei:Region $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:Region

            * IF lei:HeadquartersAddress/lei:PostalCode $PRESENT:

                * IF $END_NODE_RECORD lei:OtherAddress/lei:PostalCode $PRESENT:

                    * lei:HeadquartersAddress/lei:PostalCode $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:PostalCode

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or lei:EntityCategory is not BRANCH or if none or more than one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED and a single valid EndNode record with lei:RegistrationStatus ISSUED is included

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is BRANCH with exactly one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED and a single valid EndNode record with lei:RegistrationStatus ISSUED and at least one of the fields lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City or lei:HeadquartersAddress/lei:PostalCode (if present) of the branch is not the same as the head office lei:LegalAddress/lei:Country, lei:LegalAddress/lei:Region (if present), lei:LegalAddress/lei:City or lei:LegalAddress/lei:PostalCode (if present) respectively or the EndNode has one or more lei:OtherAddresses with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS and for all lei:OtherAddresses at least one of the fields lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City or lei:HeadquartersAddress/lei:PostalCode (if present) of the branch is not the same as the head office lei:OtherAddress/lei:Country, lei:OtherAddress/lei:Region (if present), lei:OtherAddress/lei:City or lei:OtherAddress/lei:PostalCode (if present) respectively

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is BRANCH with exactly one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED and a single valid EndNode record with lei:RegistrationStatus ISSUED and all the fields lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City and lei:HeadquartersAddress/lei:PostalCode (if present) of the branch are the same as the head office lei:LegalAddress/lei:Country, lei:LegalAddress/lei:Region (if present), lei:LegalAddress/lei:City and lei:LegalAddress/lei:PostalCode (if present) respectively or the EndNode has one or more lei:OtherAddresses with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS and for at least one lei:OtherAddresses all the fields lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City and lei:HeadquartersAddress/lei:PostalCode (if present) of the branch are the same as the head office lei:OtherAddress/lei:Country, lei:OtherAddress/lei:Region (if present), lei:OtherAddress/lei:City and lei:OtherAddress/lei:PostalCode (if present) respectively

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.2 Issue New LEI – Branch' (www.gleif.org)

## C000485 3.3.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 214 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | branch, addresses |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region |
| Related checks | C000484 |
| Classification | Relationship validation, Reference-list validation, Published-record validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Legal address of a head office matches the headquarters address of branch

**Precondition**

* $COUNT(lei:LEI) == 1 WITH:

    * lei:RegistrationStatus IN ['ISSUED'] 

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * $START_NODE_RECORD $VALID

    * $START_NODE_RECORD lei:EntityCategory IN ['BRANCH']

    * $START_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

**Condition**

* EITHER

    * lei:LegalAddress/lei:Country $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:Country

    * lei:LegalAddress/lei:City $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:City

    * IF lei:LegalAddress/lei:Region $PRESENT:

        IF $START_NODE_RECORD lei:HeadquartersAddress/lei:Region $PRESENT:

            * lei:LegalAddress/lei:Region $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:Region

    * IF lei:LegalAddress/lei:PostalCode $PRESENT:

        IF $START_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode $PRESENT:

            * lei:LegalAddress/lei:PostalCode $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode

* OR

    * IF lei:OtherAddresses $PRESENT:

        * COUNT(lei:OtherAddress WITH lei:OtherAddress/@type == "ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS") > 0 WITH:

            * lei:OtherAddress/lei:Country $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:Country 

            * lei:OtherAddress/lei:City $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:City 

            * IF lei:OtherAddress/lei:Region $PRESENT:

                * IF $START_NODE_RECORD lei:HeadquartersAddress/lei:Region $PRESENT:

                    * lei:OtherAddress/lei:Region $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:Region 

            * IF lei:OtherAddress/lei:PostalCode $PRESENT:

                * IF $START_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode $PRESENT:

                    * lei:OtherAddress/lei:PostalCode $EQUALS_NORMALIZED $START_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode

**Expected results**

NOT_APPLICABLE, if there is not exactly one ISSUED record with this lei:LEI or if no relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED and valid StartNode record with lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED is included

FAIL, if there is only one ISSUED record with this lei:LEI and at least one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED and valid StartNode record with lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED is included and at least one of the fields lei:LegalAddress/lei:Country, lei:LegalAddress/lei:Region (if present), lei:LegalAddress/lei:City or lei:LegalAddress/lei:PostalCode (if present) of the head office is not the same as the branch lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City or lei:HeadquartersAddress/lei:PostalCod (if present) respectively or the RUT has one or more lei:OtherAddresses with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS and for all lei:OtherAddresses at least one of the fields lei:OtherAddress/lei:Country, lei:OtherAddress/lei:Region (if present), lei:OtherAddress/lei:City or lei:OtherAddress/lei:PostalCode (if present) of the head office is not the same as the branch lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City or lei:HeadquartersAddress/lei:PostalCode (if present) respectively

PASS, if there is only one ISSUED record with this lei:LEI and at least one relationship with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF with rr:RegistrationStatus PUBLISHED and valid StartNode record with lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED is included and the following fields lei:LegalAddress/lei:Country, lei:LegalAddress/lei:Region (if present), lei:LegalAddress/lei:City and lei:LegalAddress/lei:PostalCode (if present) of the head office are the same as the branch lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (f present), lei:HeadquartersAddress/lei:City and lei:HeadquartersAddress/lei:PostalCode (if present) respectively or the RUT has one or more lei:OtherAddresses with lei:OtherAddress/@type ALTERNATIVE_LANGUAGE_LEGAL_ADDRESS and for at least one lei:OtherAddresses all the fields lei:OtherAddress/lei:Country, lei:OtherAddress/lei:Region (if present), lei:OtherAddress/lei:City or lei:OtherAddress/lei:PostalCode (if present) of the head office is not the same as the branch lei:HeadquartersAddress/lei:Country, lei:HeadquartersAddress/lei:Region (if present), lei:HeadquartersAddress/lei:City or lei:HeadquartersAddress/lei:PostalCode (if present) respectively

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.2 Issue New LEI – Branch' (www.gleif.org)

## C000487 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 215 |
| Tag | Report |
| Criterion | INTEGRITY |
| Subject area | funds, lifecycle |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | C000434 |
| Classification | Duplicate detection, Relationship validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Funds in formation cannot lapse

**Precondition**

* lei:EntityStatus IN ['NULL']

* lei:EntityCategory IN ['FUND']

**Condition**

* lei:RegistrationStatus NOT IN ['LAPSED']

**Expected results**

NOT_APPLICABLE, if lei:EntityStatus is ACTIVE or INACTIVE or if lei:EntityCategory is GENERAL, BRANCH or RESIDENT_GOVERNMENT_ENTITY

FAIL, if lei:EntityStatus is NULL and lei:EntityCategory is FUND and lei:RegistrationStatus is LAPSED

PASS, if lei:EntityStatus is NULL and lei:EntityCategory is FUND and lei:RegistrationStatus is ISSUED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '4.4. Issue New LEI – Fund in formation' (www.gleif.org)

## C000489 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 216 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | code_lists, redundancy |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID |
| Related checks | C000490 |
| Classification | Duplicate detection, Reference-list validation, External-data validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure OtherRegistrationAuthorityID is not in RA codelist

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalJurisdiction $PRESENT

* lei:OtherRegistrationAuthorityID $PRESENT

**Condition**

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/International name of Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Local name of Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/International name of organisation responsible for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Local name of organisation responsible for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherRegistrationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Website for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:LegalJurisdiction not present or if lei:OtherRegistrationAuthorityID not present

FAIL, if lei:RegistrationStatus ISSUED and lei:LegalJurisdiction is present and lei:OtherRegistrationAuthorityID equals the normalized $RA_CODE_LIST/International name of Register or $RA_CODE_LIST/Local name of Register or $RA_CODE_LIST/International name of organisation responsible for the Register or $RA_CODE_LIST/Local name of organisation responsible for the Register or $RA_CODE_LIST/Website where lei:LegalJurisdiction (country part) equals $RA_CODE_LIST/Country Code

PASS, if lei:RegistrationStatus ISSUED and lei:LegalJurisdiction is present and lei:OtherRegistrationAuthorityID is not listed as the normalized $RA_CODE_LIST/International name of Register or $RA_CODE_LIST/Local name of Register or $RA_CODE_LIST/International name of organisation responsible for the Register or $RA_CODE_LIST/Local name of organisation responsible for the Register or $RA_CODE_LIST/Website where lei:LegalJurisdiction (country part) equals $RA_CODE_LIST/Country Code

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.19 Other Registration Authority ID' (www.gleif.org)

## C000490 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 217 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | code_lists, redundancy |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID |
| Related checks | C000489 |
| Classification | Duplicate detection, Reference-list validation, External-data validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure OtherValidationAuthorityID is not in RA codelist

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalJurisdiction $PRESENT

* lei:OtherValidationAuthorityID $PRESENT

**Condition**

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/International name of Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Local name of Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/International name of organisation responsible for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Local name of organisation responsible for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

* lei:OtherValidationAuthorityID NOT $EQUALS_NORMALIZED $RA_CODE_LIST/Website for the Register WITH lei:LegalJurisdiction $COUNTRY_PART $EQUALS $RA_CODE_LIST/Country Code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:LegalJurisdiction not present or if lei:OtherValidationAuthorityID not present

FAIL, if lei:RegistrationStatus ISSUED and lei:LegalJurisdiction is present and lei:OtherValidationAuthorityID equals the normalized $RA_CODE_LIST/International name of Register or $RA_CODE_LIST/Local name of Register or $RA_CODE_LIST/International name of organisation responsible for the Register or $RA_CODE_LIST/Local name of organisation responsible for the Register or $RA_CODE_LIST/Website where lei:LegalJurisdiction (country part) equals $RA_CODE_LIST/Country Code

PASS, if lei:RegistrationStatus ISSUED and lei:LegalJurisdiction is present and lei:OtherValidationAuthorityID is not listed as the normalized $RA_CODE_LIST/International name of Register or $RA_CODE_LIST/Local name of Register or $RA_CODE_LIST/International name of organisation responsible for the Register or $RA_CODE_LIST/Local name of organisation responsible for the Register or $RA_CODE_LIST/Website where lei:LegalJurisdiction (country part) equals $RA_CODE_LIST/Country Code

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.45 Other Validation Authority ID' (www.gleif.org)

## C000491 3.0.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 218 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | sole_proprietor, corroboration |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction |
| Related checks | None supplied |
| Classification | Duplicate detection, External-data validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | External or authoritative data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Sole proprietors must be registered in authoritative source

**Precondition**

* lei:RegistrationAuthorityID $PRESENT

* lei:RegistrationStatus IN ['ISSUED'] 

* lei:EntityCategory IN ['SOLE_PROPRIETOR']

* lei:LegalJurisdiction NOT IN ['AT', 'DE', 'GB', 'US-CA', 'US-FL', 'US-MI', 'US-NY', 'US-TX']

**Condition**

* lei:RegistrationAuthorityID NOT IN ['RA999999']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or lei:EntityCategory is not SOLE_PROPRIETOR or lei:LegalJurisdiction is AT, DE, GB, US-CA, US-MI, US-NY or US-TX or lei:RegistrationAuthorityID is not provided

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is SOLE_PROPRIETOR and lei:LegalJurisdiction is not AT, DE, GB, US-CA, US-MI, US-NY or US-TX and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is RA999999

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is SOLE_PROPRIETOR and lei:LegalJurisdiction is not AT, DE, GB, US-CA, US-MI, US-NY or US-TX and lei:RegistrationAuthorityID is present and lei:RegistrationAuthorityID is not RA999999

**Rationale**

ROC statement on individuals acting in a business capacity (https://www.leiroc.org/publications/gls/lou_20150930-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.5 Issue New LEI – Sole proprietor' (www.gleif.org)

## C000495 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 219 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | general, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AddressNumber, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:OtherRegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:OtherValidationAuthorityID |
| Related checks | None supplied |
| Classification | Reference-list validation, CDF structural validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid the introduction of non-printable characters into the LEI Repository

**Precondition**

Not supplied.

**Condition**

* lei:LegalName $PRINTABLE

* FOR ALL-APPLICABLE lei:OtherEntityNames:

    * lei:OtherEntityName $PRINTABLE

* lei:LegalAddress/lei:FirstAddressLine $PRINTABLE

* FOR ALL-APPLICABLE lei:LegalAddress:

    * lei:AdditionalAddressLine $PRINTABLE

    * lei:AdditionalAddressLine[1] $PRINTABLE

    * lei:AdditionalAddressLine[2] $PRINTABLE

    * lei:AdditionalAddressLine[3] $PRINTABLE

    * lei:MailRouting $PRINTABLE

    * lei:City $PRINTABLE

    * lei:AddressNumber $PRINTABLE

    * lei:PostalCode $PRINTABLE

* lei:HeadquartersAddress/lei:FirstAddressLine $PRINTABLE

* FOR ALL-APPLICABLE lei:HeadquartersAddress:

    * lei:AdditionalAddressLine $PRINTABLE

    * lei:AdditionalAddressLine[1] $PRINTABLE

    * lei:AdditionalAddressLine[2] $PRINTABLE

    * lei:AdditionalAddressLine[3] $PRINTABLE

    * lei:MailRouting $PRINTABLE

    * lei:City $PRINTABLE

    * lei:AddressNumber $PRINTABLE

    * lei:PostalCode $PRINTABLE

* lei:OtherLegalForm $PRINTABLE

* lei:OtherRegistrationAuthorityID $PRINTABLE

* lei:OtherValidationAuthorityID $PRINTABLE

**Expected results**

FAIL, if any of the following elements (if available) contain one or more non-printable characters: lei:LegalName, lei:OtherEntityNames, lei:LegalAddress, lei:HeadquartersAddress, lei:OtherLegalForm, lei:OtherRegistrationAuthorityID, lei:OtherValidationAuthorityID

PASS, if none of the following elements (if available) contain non-printable characters: lei:LegalName, lei:OtherEntityNames, lei:LegalAddress, lei:HeadquartersAddress, lei:OtherLegalForm, lei:OtherRegistrationAuthorityID, lei:OtherValidationAuthorityID

Note:  CDF XML files to be uploaded to the LEI data pool must use UTF-8 character encoding. Therefore, the notions of 'printable' and 'non-printable' characters refer to the UTF-8 encoding. The presence of non-printable characters can be detected using specialized text editors (e.g., Vim)

**Rationale**

ROC policy 'LEI Data File Format 1.0' Chapter '5.2 LEI XML Schema' (https://www.leiroc.org/publications/gls/lou_20140620.pdf)

## C000496 3.1.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 220 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | level2, code_lists |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionCategory, /repex:ReportingExceptionData/repex:ReportingExceptions/repex:Exception/repex:ExceptionReason |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Reference-list validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity does not have any accounting consolidating parents due to its legal form

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityLegalFormCode $PRESENT

* lei:EntityEntityLegalFormCode IN $ELF_PARENT_LIST WITH:

    * $ELF_PARENT_LIST/can_have_parent == 'no'

**Condition**

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 0 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REPORTED_EXCEPTIONS) == 0 WITH: 

    * repex:ExceptionReason IN ['NO_LEI', 'NON_PUBLIC']

    * repex:ExceptionCategory IN ['DIRECT_ACCOUNTING_CONSOLIDATION_PARENT']

* $COUNT($REPORTED_EXCEPTIONS) == 0 WITH: 

    * repex:ExceptionReason IN ['NO_LEI', 'NON_PUBLIC']

    * repex:ExceptionCategory IN ['ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED or if lei:EntityLegalFormCode is not included in the ELF parent list as ELF code for which no parent is expected

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is included in the ELF parent list as ELF code for which no parent is expected and there is at least one Parent Relationship Record reported with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED or at least one Reporting Exception with repex:ExceptionReason NO_LEI or NON_PUBLIC for repex:ExceptionCategory DIRECT_ACCOUNTING_CONSOLIDATION_PARENT or at least one Reporting Exception with repex:ExceptionReason NO_LEI or NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is included in the ELF parent list as ELF code for which no parent is expected and there is no Parent Relationship Record reported with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED and no Reporting Exception with repex:ExceptionReason NO_LEI or NON_PUBLIC for repex:ExceptionCategory DIRECT_ACCOUNTING_CONSOLIDATION_PARENT and no Reporting Exception with repex:ExceptionReason NO_LEI or NON_PUBLIC for repex:ExceptionCategory ULTIMATE_ACCOUNTING_CONSOLIDATION_PARENT

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter 2.1.2 Legal Entity Relationship Information (www.gleif.org)

## C000497 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 221 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntitySubCategory |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Government entities are correctly declared based on their legal form

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityEntityLegalFormCode IN $ELF_GOVERNMENT_ENTITY_LIST WITH:

    * $ELF_GOVERNMENT_ENTITY_LIST/is_government_entity == 'yes'

**Condition**

* lei:EntityCategory IN ['RESIDENT_GOVERNMENT_ENTITY']

* IF $ELF_GOVERNMENT_ENTITY_LIST/sub_category $PRESENT:

    * lei:EntitySubCategory $EQUALS $ELF_GOVERNMENT_ENTITY_LIST/sub_category

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE, RETIRED, ANNULLED or if lei:EntityLegalFormCode is not included in the ELF government entity list

FAIL, if lei:RegistrationStatus ISSUED and lei:EntityLegalFormCode is included in the ELF Government Entity List and lei:EntityCategory GENERAL, BRANCH, FUND, SOLE_PROPRIETOR or INTERNATIONAL_ORGANIZATION or lei:EntitySubCategory does not match the expected one for the lei:EntityLegalFormCode

PASS, if lei:RegistrationStatus ISSUED and lei:EntityLegalFormCode is included in the ELF Government Entity List and lei:EntityCategory RESIDENT_GOVERNMENT_ENTITY and lei:EntitySubCategory matches the expected one for the applicable lei:EntityLegalFormCode

**Rationale**

ROC policy on 'LEI Eligibility for General Government Entities' (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '3.22 EntityCategory' (www.gleif.org)

## C000498 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 222 |
| Tag | Report |
| Criterion | CONSISTENCY |
| Subject area | level2, state_transition |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000270 |
| Classification | Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure matching registration status for relationships in transfer

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL']

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * lei:RegistrationStatus $EQUALS rr:RegistrationStatus

**Expected results**

NOT_APPLICABLE, if no relationship record with rr:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL is present

FAIL, if there is at least one relationship record with rr:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL present and for any of them lei:RegistrationStatus does not match rr:RegistrationStatus

PASS, if there is at least one relationship record with rr:RegistrationStatus PENDING_TRANSFER or PENDING_ARCHIVAL present and for all of them lei:RegistrationStatus matches rr:RegistrationStatus

**Rationale**

State Transition and Validation Rules for Common Data File formats chapter '4.19 LEI Record Set update – Transfer' (www.gleif.org)

## C000501 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 223 |
| Tag | Consultation |
| Criterion | VALIDITY |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Check digit in entity id is correct

**Precondition**

* lei:RegistrationStatus IN ['ISSUED', 'LAPSED']

* EITHER

    * EITHER

        * IF lei:RegistrationAuthorityID IN ['RA000013', 'RA000017', 'RA000025', 'RA000036', 'RA000037', 'RA000038', 'RA000039', 'RA000040', 'RA000041', 'RA000042', 'RA000043', 'RA000044', 'RA000045', 'RA000046', 'RA000047', 'RA000048', 'RA000049', 'RA000050', 'RA000051', 'RA000052', 'RA000053', 'RA000054', 'RA000055', 'RA000056', 'RA000057', 'RA000058', 'RA000059', 'RA000060', 'RA000061', 'RA000062', 'RA000093', 'RA000188', 'RA000189', 'RA000192', 'RA000407', 'RA000472', 'RA000473', 'RA000487', 'RA000533', 'RA000548', 'RA000549', 'RA000681', 'RA000754', 'RA000785', 'RA000787', 'RA000822', 'RA000823', 'RA001075']:

            * lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:RegistrationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

* OR

    * EITHER

        * IF lei:ValidationAuthorityID IN ['RA000013', 'RA000017', 'RA000025', 'RA000036', 'RA000037', 'RA000038', 'RA000039', 'RA000040', 'RA000041', 'RA000042', 'RA000043', 'RA000044', 'RA000045', 'RA000046', 'RA000047', 'RA000048', 'RA000049', 'RA000050', 'RA000051', 'RA000052', 'RA000053', 'RA000054', 'RA000055', 'RA000056', 'RA000057', 'RA000058', 'RA000059', 'RA000060', 'RA000061', 'RA000062', 'RA000093', 'RA000188', 'RA000189', 'RA000192', 'RA000407', 'RA000472', 'RA000473', 'RA000487', 'RA000533', 'RA000548', 'RA000549', 'RA000681', 'RA000754', 'RA000785', 'RA000787', 'RA000822', 'RA000823', 'RA001075']:

            * lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:ValidationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * lei:ValidationAuthorityIDEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

* OR

    * EITHER

        * IF lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA000013', 'RA000017', 'RA000025', 'RA000036', 'RA000037', 'RA000038', 'RA000039', 'RA000040', 'RA000041', 'RA000042', 'RA000043', 'RA000044', 'RA000045', 'RA000046', 'RA000047', 'RA000048', 'RA000049', 'RA000050', 'RA000051', 'RA000052', 'RA000053', 'RA000054', 'RA000055', 'RA000056', 'RA000057', 'RA000058', 'RA000059', 'RA000060', 'RA000061', 'RA000062', 'RA000093', 'RA000188', 'RA000189', 'RA000192', 'RA000407', 'RA000472', 'RA000473', 'RA000487', 'RA000533', 'RA000548', 'RA000549', 'RA000681', 'RA000754', 'RA000785', 'RA000787', 'RA000822', 'RA000823', 'RA001075']:

            * FOR lei:OtherValidationAuthority:

                * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * FOR lei:OtherValidationAuthority:

                * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Condition**

* lei:RegistrationAuthorityEntityID $VALID_CHECKDIGIT

* lei:ValidationAuthorityEntityID $VALID_CHECKDIGIT

* FOR ALL-APPLICABLE lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $VALID_CHECKDIGIT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not one of the RA codes mentioned in the precondition or lei:RegistrationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:RegistrationAuthorityEntityID does not match with the pattern defined or if lei:ValidationAuthorityID is not not one of the RA codes mentioned in the precondition or lei:ValidationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:ValidationAuthorityEntityID does not match with the pattern defined or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is not one of the RA codes mentioned in the precondition or lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID does not match with the pattern defined

FAIL, if lei:RegistrationStatus is ISSUED or LAPSED and if lei:RegistrationAuthorityID is one of the RA codes mentioned in the precondition and lei:RegistrationAuthorityEntityID matches pattern defined and if lei:RegistrationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:ValidationAuthorityEntityID matches pattern defined and if lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 and at least one of the applicable EntityID does not have valid check digits

PASS, if lei:RegistrationStatus is ISSUED or LAPSED and if lei:RegistrationAuthorityID is one of the RA codes mentioned in the precondition and lei:RegistrationAuthorityEntityID matches pattern defined and if lei:RegistrationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:ValidationAuthorityEntityID matches pattern defined and if lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 and all the applicable EntityIDs have valid check digits

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000501 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 224 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCreationDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Date validation, Reference-list validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Check digit in entity id is correct

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * EITHER

        * IF lei:RegistrationAuthorityID IN ['RA000025', 'RA000189', 'RA000192', 'RA000407', 'RA000487', 'RA000754', 'RA000785', 'RA000787', 'RA001075']:

            * lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:RegistrationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * lei:RegistrationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

* OR

    * EITHER

        * IF lei:ValidationAuthorityID IN ['RA000025', 'RA000189', 'RA000192', 'RA000407', 'RA000487', 'RA000754', 'RA000785', 'RA000787', 'RA001075']:

            * lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:ValidationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * lei:ValidationAuthorityIDEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

* OR

    * EITHER

        * IF lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA000025', 'RA000189', 'RA000192', 'RA000407', 'RA000487', 'RA000754', 'RA000785', 'RA000787', 'RA001075']:

            * FOR lei:OtherValidationAuthority:

                * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

    * OR

        * IF lei:OtherValidationAuthority/lei:ValidationAuthorityID IN ['RA000092']:

            * lei:EntityCreationDate >= $DATETIME('2016-01-01T00:00:00+00:00')

            * FOR lei:OtherValidationAuthority:

                * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $PATTERN_MATCH $RA_FORMAT_LIST/regex

**Condition**

* lei:RegistrationAuthorityEntityID $VALID_CHECKDIGIT

* lei:ValidationAuthorityEntityID $VALID_CHECKDIGIT

* FOR ALL-APPLICABLE lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID $VALID_CHECKDIGIT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:RegistrationAuthorityID is not one of the RA codes mentioned in the precondition or lei:RegistrationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:RegistrationAuthorityEntityID does not match with the pattern defined or if lei:ValidationAuthorityID is not not one of the RA codes mentioned in the precondition or lei:ValidationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:ValidationAuthorityEntityID does not match with the pattern defined or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is not one of the RA codes mentioned in the precondition or lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 and lei:EntityCreationDate is before 1 January 2016 and in all cases lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID does not match with the pattern defined

FAIL, if lei:RegistrationStatus and if lei:RegistrationAuthorityID is one of the RA codes mentioned in the precondition and lei:RegistrationAuthorityEntityID matches pattern defined and if lei:RegistrationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:ValidationAuthorityEntityID matches pattern defined and if lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 and at least one of the applicable EntityID does not have valid check digits

PASS, if lei:RegistrationStatus and if lei:RegistrationAuthorityID is one of the RA codes mentioned in the precondition and lei:RegistrationAuthorityEntityID matches pattern defined and if lei:RegistrationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:ValidationAuthorityEntityID matches pattern defined and if lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 or if lei:OtherValidationAuthority/lei:ValidationAuthorityID is one of the RA codes mentioned in the precondition and lei:OtherValidationAuthority/lei:ValidationAuthorityEntityID matches with the pattern defined and if lei:OtherValidationAuthority/lei:ValidationAuthorityID is RA000092 then lei:EntityCreationDate is on or after 1 January 2016 and all the applicable EntityIDs have valid check digits

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000502 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 225 |
| Tag | Report |
| Criterion | ACCESSIBILITY |
| Subject area | successor, redundancy |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:SuccessorEntity/lei:SuccessorLEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI |
| Related checks | C000337 |
| Classification | Relationship validation, Date validation, CDF structural validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Successor information does not describe a circular relationship

**Precondition**

* lei:SuccessorLEI $PRESENT

* FOR lei:SuccessorLEI:

    * lei:SuccessorLEI NOT $EQUALS lei:LEI

**Condition**

* FOR ALL-APPLICABLE lei:SuccessorLEI IN $SUCCESSOR_CHAIN:

    * lei:SuccessorLEI NOT $EQUALS RUT lei:LEI

**Expected results**

NOT_APPLICABLE, if no lei:SuccessorLEI are present or all lei:SuccessorLEI are equal to the RUT lei:LEI

FAIL, if any of the applicable lei:SuccessorLEI in the successor chain point back to the lei:LEI

PASS, if none of the applicable lei:SuccessorLEI in the successor chain point back to the lei:LEI

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.27. Successor Entity (updated in LEI-CDF 3.1)' (www.gleif.org)

## C000503 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 226 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure that the registration authority used is appropriate for its entity legal form

**Precondition**

* lei:RegistrationStatus $ISSUED

* lei:EntityLegalFormCode $PRESENT

* lei:EntityLegalFormCode IN $ELF_REGISTRATION_AUTHORITY_LIST

* lei:EntityCategory NOT IN ['BRANCH']

**Condition**

* lei:RegistrationAuthorityID IN $ELF_REGISTRATION_AUTHORITY_LIST/registration_authority WITH lei:EntityLegalFormCode $EQUALS $ELF_REGISTRATION_AUTHORITY_LIST/elf_code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:EntityLegalFormCode is not present or not on the $ELF_REGISTRATION_AUTHORITY_LIST or if lei:EntityCategory is BRANCH

FAIL, if lei:RegistrationStatus ISSUED and lei:EntityLegalFormCode is present and on the $ELF_REGISTRATION_AUTHORITY_LIST and lei:EntityCategory is not BRANCH and lei:RegistrationAuthorityID does not match any of the $ELF_REGISTRATION_AUTHORITY_LIST/registration_authority that are expected for the lei:EntityLegalFormCode used

PASS, if lei:RegistrationStatus ISSUED and lei:EntityLegalFormCode is present and on the $ELF_REGISTRATION_AUTHORITY_LIST and lei:EntityCategory is not BRANCH and lei:RegistrationAuthorityID matches one of the $ELF_REGISTRATION_AUTHORITY_LIST/registration_authority that are expected for the lei:EntityLegalFormCode used

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8 Entity Legal Form Reporting' (www.gleif.org)

## C000504 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 227 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | dates, level2 |
| Workbook category | mandatory_fields |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:PeriodType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipPeriods/rr:RelationshipPeriod/rr:EndDate |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Relationship period end date is only provided when relationship is inactive

**Precondition**

* $COUNT($REPORTED_RELATIONSHIPS) > 0 WITH:

    * rr:RegistrationStatus NOT IN ['PENDING_TRANSFER', 'PENDING_ARCHIVAL', 'ANNULLED', 'DUPLICATE']

    * $COUNT(rr:RelationshipPeriod) > 0 WITH:

        * rr:PeriodType IN ['RELATIONSHIP_PERIOD']

        * rr:EndDate $PRESENT

**Condition**

* FOR ALL-APPLICABLE $REPORTED_RELATIONSHIPS:

    * rr:RegistrationStatus IN ['RETIRED']

**Expected results**

NOT_APPLICABLE, if all relationships that include a relationship period with rr:PeriodType RELATIONSHIP_PERIOD and populated rr:EndDate have rr:RegistrationStatus PENDING_TRANSFER, PENDING_ARCHIVAL, ANNULLED or DUPLICATE

FAIL, if there is at least one relationship with rr:RegistrationStatus PUBLISHED or LAPSED that includes a relationship period with rr:PeriodType RELATIONSHIP_PERIOD and populated rr:EndDate

PASS, if all relationships that include a relationship period with rr:PeriodType RELATIONSHIP_PERIOD and populated rr:EndDate have rr:RegistrationStatus RETIRED

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.51 Relationship Periods' (www.gleif.org)

## C000505 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 228 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | level2, code_lists |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Reference-list validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity does not consolidate other entities due to its legal form

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityLegalFormCode $PRESENT

* lei:EntityEntityLegalFormCode IN $ELF_CHILDREN_LIST WITH:

    * $ELF_CHILDREN_LIST/can_have_children == 'no'

**Condition**

* $COUNT($REPORTED_CHILD_RELATIONSHIPS) == 0 WITH:

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED or if lei:EntityLegalFormCode is not included in the ELF children list as ELF code for which no children are expected

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is included in the ELF children list as ELF code for which no children are expected and there is at least one Child Relationship Record with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY reported with rr:RegistrationStatus PUBLISHED

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is included in the ELF children list as ELF code for which no children are expected and there are no Child Relationship Records reported with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter 2.1.2 Legal Entity Relationship Information (www.gleif.org)

## C000506 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 229 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | code_lists, ai |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000300 |
| Classification | Duplicate detection, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity legal form code is correct

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalJurisdiction IN ['AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA', 'US-NY']

**Condition**

* lei:EntityLegalFormCode $EQUALS $PREDICTED lei:EntityLegalFormCode

**Expected results**

NOT_APPLICABLE, lei:RegistrationStatus is LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or lei:LegalJurisdiction not one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' or if confidence of predicted lei:EntityLegalFormCode is insufficient

FAIL, lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' and the predicted lei:EntityLegalFormCode does not match the lei:EntityLegalFormCode in the LEI record

PASS, lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' and the predicted lei:EntityLegalFormCode matches the lei:EntityLegalFormCode in the LEI record

**Rationale**

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000506 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 230 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | code_lists, ai |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode |
| Related checks | C000300 |
| Classification | Duplicate detection, Reference-list validation, Published-record validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity legal form code is correct

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalJurisdiction IN ['AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'IN', 'IT', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA', 'US-NY', 'US-OH', 'US-PA']

**Condition**

* lei:EntityLegalFormCode $EQUALS $PREDICTED lei:EntityLegalFormCode

**Expected results**

NOT_APPLICABLE, lei:RegistrationStatus is LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_TRANSFER or PENDING_ARCHIVAL or lei:LegalJurisdiction not one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' or if confidence of predicted lei:EntityLegalFormCode is insufficient

FAIL, lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' and the predicted lei:EntityLegalFormCode does not match the lei:EntityLegalFormCode in the LEI record

PASS, lei:RegistrationStatus is ISSUED and lei:LegalJurisdiction is one of 'AT', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'GB', 'HU', 'IE', 'JP', 'LI', 'NL', 'NO', 'PL', 'PT', 'SE', 'US-CA', 'US-DE', 'US-MA' or 'US-NY' and the predicted lei:EntityLegalFormCode matches the lei:EntityLegalFormCode in the LEI record

**Rationale**

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

State Transition and Validation Rules for Common Data File formats Chapter '2.8. Entity Legal Form Reporting' (www.gleif.org)

## C000507 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 231 |
| Tag | Report |
| Criterion | REPRESENTATION |
| Subject area | code_lists, level2 |
| Workbook category | format |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus |
| Related checks | C000283 |
| Classification | Duplicate detection, Relationship validation, Date validation, Reference-list validation, Published-record validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

The relationship type and the legal form are plausible

**Precondition**

* lei:RegistrationStatus IN ["ISSUED"]

* lei:OtherLegalForm $PRESENT

* EITHER

    * lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/SubDivisionCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV'

* OR

    * lei:LegalJurisdiction $EQUALS $ELF_CODE_LIST/CountryCode WITH $ELF_CODE_LIST/ELF_STATUS == 'ACTV'

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH: 

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rrRelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']

    * $END_NODE_RECORD lei:EntityLegalFormCode NOT IN ['8888', '9999']

    * lei:LegalJurisdiction NOT $EQUALS $END_NODE_RECORD lei:LegalJurisdiction

**Condition**

* FOR ALL-APPLICABLE $REPORTED_PARENT_RELATIONSHIPS:

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Local name WITH $END_NODE_RECORD lei:EntityLegalFormCode $EQUALS $ELF_CODE_LIST/ELF Code

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Entity Legal Form name Transliterated name WITH $END_NODE_RECORD lei:EntityLegalFormCode $EQUALS $ELF_CODE_LIST/ELF Code

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Abbreviations Local language WITH $END_NODE_RECORD lei:EntityLegalFormCode $EQUALS $ELF_CODE_LIST/ELF Code

    * lei:OtherLegalForm NOT $EQUALS_NORMALIZED $ELF_CODE_LIST/Abbreviations transliterated WITH $END_NODE_RECORD lei:EntityLegalFormCode $EQUALS $ELF_CODE_LIST/ELF Code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:OtherLegalForm not present or if lei:LegalJurisdiction not in $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode or if there is no relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY or the lei:EntityLegalFormCode of the end node is 8888 or 9999 or the lei:LegalJurisdiction of the record under test is the same as the lei:LegalJurisdiction of the end node

FAIL, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is present and lei:LegalJurisdiction is in $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and there is at least one relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and the lei:EntityLegalFormCode of the end node is not 8888 or 9999 and the lei:LegalJurisdiction of the record under test is not the same as the lei:LegalJurisdiction of the end node and the normalized lei:OtherLegalForm equals the normalized $ELF_CODE_LIST/Abbreviations Local language or normalized $ELF_CODE_LIST/Abbreviations transliterated or normalized $ELF_CODE_LIST/Entity Legal Form name Local name or normalized $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction of the end node record(s) equals $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is 'ACTV'

PASS, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is present and lei:LegalJurisdiction is in $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and there is at least one relationship with rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and the lei:EntityLegalFormCode of the end node is not 8888 or 9999 and the lei:LegalJurisdiction of the record under test is not the same as the lei:LegalJurisdiction of the end node and the normalized lei:OtherLegalForm is not equal to the normalized $ELF_CODE_LIST/Abbreviations Local language or normalized $ELF_CODE_LIST/Abbreviations transliterated or normalized $ELF_CODE_LIST/Entity Legal Form name Local name or normalized $ELF_CODE_LIST/Entity Legal Form name Transliterated name where lei:LegalJurisdiction of the end node record(s) is not equal to $ELF_CODE_LIST/SubDivisionCode or $ELF_CODE_LIST/CountryCode and $ELF_CODE_LIST/ELF_STATUS is 'ACTV'

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

International Standard 20275 'Financial services Entity legal forms (ELF)', published by the International Standard Organization (https://www.iso.org/standard/67462.html)

ISO 20275 Entity Legal Forms Code List (https://www.gleif.org/en/about-lei/code-lists/iso-20275-entity-legal-forms-code-list)

## C000508 3.0.3

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 232 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Legal and Headquarters Address Region are appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:LegalAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

        * lei:LegalAddress/lei:PostalCode $PRESENT

        * lei:LegalAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

        * lei:LegalAddress/lei:Region $PRESENT

* OR

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:HeadquartersAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

        * lei:HeadquartersAddress/lei:PostalCode $PRESENT

        * lei:HeadquartersAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

        * lei:HeadquartersAddress/lei:Region $PRESENT

**Condition**

* $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

    * lei:LegalAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

* $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

    * lei:HeadquartersAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or lei:LegalAddress/lei:Country is not in scope for the check or lei:LegalAddress/lei:PostalCode is not present or lei:LegalAddress/lei:PostalCode pattern is not in scope for the check or lei:LegalAddress/lei:Region is not present or lei:HeadquartersAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:PostalCode is not present or lei:HeadquartersAddress/lei:PostalCode pattern is not in scope for the check or lei:HeadquartersAddress/lei:Region is not present

FAIL, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode matches the corresponding regex pattern and if lei:LegalAddress/lei:Region is present or lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:Headquarters/lei:PostalCode matches the corresponding regex pattern and lei:HeadquartersAddress/lei:Region is present and lei:LegalAddress/Region or lei:HeadquartersAddress/lei:Region does not match the expected region of regex pattern

PASS, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode matches the corresponding regex pattern and if lei:LegalAddress/lei:Region is present or lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:Headquarters/lei:PostalCode matches the corresponding regex pattern and lei:HeadquartersAddress/lei:Region is present and lei:LegalAddress/Region and lei:HeadquartersAddress/lei:Region match the expected region of regex pattern

Note:  Countries in scope for the check are AD, AR, AT, AU, BG, BR, CH, CL, CY, DE, DK, FI, HR, IT, LI, PK, PL, PT, RO, SM, TN, TR, US

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000508 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 233 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Legal and Headquarters Address Region are appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:LegalAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

        * lei:LegalAddress/lei:PostalCode $PRESENT

        * lei:LegalAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

        * lei:LegalAddress/lei:Region $PRESENT

* OR

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:HeadquartersAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

        * lei:HeadquartersAddress/lei:PostalCode $PRESENT

        * lei:HeadquartersAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

        * lei:HeadquartersAddress/lei:Region $PRESENT

**Condition**

* $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

    * lei:LegalAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

* $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

    * lei:HeadquartersAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or lei:LegalAddress/lei:Country is not in scope for the check or lei:LegalAddress/lei:PostalCode is not present or lei:LegalAddress/lei:PostalCode pattern is not in scope for the check or lei:LegalAddress/lei:Region is not present or lei:HeadquartersAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:PostalCode is not present or lei:HeadquartersAddress/lei:PostalCode pattern is not in scope for the check or lei:HeadquartersAddress/lei:Region is not present

FAIL, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode matches the corresponding regex pattern and if lei:LegalAddress/lei:Region is present or lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:Headquarters/lei:PostalCode matches the corresponding regex pattern and lei:HeadquartersAddress/lei:Region is present and lei:LegalAddress/Region or lei:HeadquartersAddress/lei:Region does not match the expected region of regex pattern

PASS, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode matches the corresponding regex pattern and if lei:LegalAddress/lei:Region is present or lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:Headquarters/lei:PostalCode matches the corresponding regex pattern and lei:HeadquartersAddress/lei:Region is present and lei:LegalAddress/Region and lei:HeadquartersAddress/lei:Region match the expected region of regex pattern

Note:  Countries in scope for the check are AD, AL, AM, AR, AT, AU, BA, BB, BD, BE, BG, BH, BR, BY, CH, CL, CN, CO, CR, CY, CZ, DE, DK, DO, EC, EE, EG, ES, FI, FR, GE, GH, GR, GT, HN, HR, HU, ID, IL, IN, IT, JO, JP, KE, KN, KR, KW, LC, LI, LK, LT, LU, LV, MA, ME, MK, MN, MT, MX, MY, NA, NG, NL, NO, OM, PE, PH, PK, PL, PS, PT, PY, RO, RU, SA, SE, SK, SM, SV, TH, TN, TR, TW, TZ, US, UY, UZ
### Note: In order to promote data consistency, not all valid ISO 3166-2 subdivision codes (for different administrative levels) may be accepted for any given country. Please refer to the Region Code Helper Code List to look up expected subdivision levels for each country
### Note: In case of FAIL, the check may provide suggestions for the appropriate ISO 3166-2 subdivision code to use. Please carefully review the suggestion(s) and select the most appropriate code

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000509 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 234 |
| Tag | Report |
| Criterion | VALIDITY |
| Subject area | level2, code_lists |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType |
| Related checks | None supplied |
| Classification | Duplicate detection, Relationship validation, Date validation, Reference-list validation, Published-record validation, Workflow-specific validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity does not report relationship if parent is not expected to consolidate entities due to its legal form

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) > 0 WITH: 

    * rr:RelationshipType IN ['IS_DIRECTLY_CONSOLIDATED_BY', 'IS_ULTIMATELY_CONSOLIDATED_BY']

    * rr:RegistrationStatus IN ['PUBLISHED']

* $COUNT($REFERRED_RECORD) > 0 WITH: 

    * lei:EntityLegalFormCode $PRESENT

    * lei:RegistrationStatus IN ['ISSUED']

**Condition**

* $REFERRED_RECORD lei:EntityEntityLegalFormCode NOT IN $ELF_CHILDREN_LIST WITH:

    * $ELF_CHILDREN_LIST/can_have_children == 'no'

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE, or ANNULLED or if there is no parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present or if lei:EntityLegalFormCode is not included in any reported parent record with lei:RegistrationStatus ISSUED

FAIL, if lei:RegistrationStatus is ISSUED and there is at least one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present where the lei:EntityLegalFormCode of the ISSUED parent(s) is/are listed in the ELF children list as ELF code for which no children are expected

PASS, if lei:RegistrationStatus is ISSUED and there is at least one parent relationship with rr:RelationshipType IS_DIRECTLY_CONSOLIDATED_BY or IS_ULTIMATELY_CONSOLIDATED_BY and rr:RegistrationStatus PUBLISHED present and none of the lei:EntityLegalFormCode of the ISSUED parent(s) is/are listed in the ELF children list as ELF code for which no children are expected

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter 2.1.2 Legal Entity Relationship Information (www.gleif.org)

## C000510 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 235 |
| Tag | Report |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code is plausible for the given address country

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country $PRESENT

    * lei:LegalAddress/lei:Country IN $STRICT_POSTAL_CODES_LIST/country_code

    * lei:LegalAddress/lei:PostalCode $PRESENT

* OR

    * lei:HeadquartersAddress/lei:Country $PRESENT

    * lei:HeadquartersAddress/lei:Country IN $STRICT_POSTAL_CODES_LIST/country_code

    * lei:HeadquartersAddress/lei:PostalCode $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:PostalCode:

    * lei:PostalCode $PATTERN_MATCH $STRICT_POSTAL_CODES_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if lei:LegalAddress/lei:Country is not present or lei:LegalAddress/lei:Country is not in scope for the check or lei:LegalAddress/lei:PostalCode is not present and if lei:HeadquartersAddress/lei:Country is not present or lei:HeadquartersAddress/lei:Country is not in scope for the check or lei:HeadquartersAddress/lei:PostalCode is not present

FAIL, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode does not match the corresponding strict regex pattern or lei:HeadquartersAddress/lei:PostalCode does not match the corresponding strict regex pattern

PASS, if lei:RegistrationStatus ISSUED and if lei:LegalAddress/lei:Country is present and lei:LegalAddress/lei:Country is in scope for the check and lei:LegalAddress/lei:PostalCode is present or if lei:HeadquartersAddress/lei:Country is present and lei:HeadquartersAddress/lei:Country is in scope for the check and lei:HeadquartersAddress/lei:PostalCode is present and if lei:LegalAddress/lei:PostalCode and lei:HeadquartersAddress/lei:PostalCode match their corresponding strict regex patterns

Note:  Countries currently in scope for the check are AT, AU, BE, CN, DK, ES, FI, FR, IN, KY, LU, NO, PL, PT, SE, US
### Note: For country US, only the first five digits are checked

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000511 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 236 |
| Tag | Consultation |
| Criterion | INTEGRITY |
| Subject area | general, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000370 |
| Classification | Duplicate detection, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

International organizations use correct legal jurisdiction values

**Precondition**

* lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:LegalJurisdiction IN ['EU', 'UN', 'XX']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not INTERNATIONAL_ORGANIZATION or lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction is not EU, UN or XX

PASS, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction is EU, UN or XX

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.7 Issue New LEI – International organization' (www.gleif.org)

## C000512 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 237 |
| Tag | Consultation |
| Criterion | INTEGRITY |
| Subject area | general, gov_entities |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

International organizations use correct legal form

**Precondition**

* lei:EntityCategory IN ['INTERNATIONAL_ORGANIZATION']

* lei:RegistrationStatus $MUTABLE

**Condition**

* lei:EntityLegalFormCode IN ['9999']

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory is not INTERNATIONAL_ORGANIZATION or lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is not 9999

PASS, if lei:EntityCategory is INTERNATIONAL_ORGANIZATION and lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:EntityLegalFormCode is 9999

**Rationale**

ROC policy on General Government Entities (https://www.leiroc.org/publications/gls/roc_20201229.pdf)

State Transition and Validation Rules for Common Data File formats Chapter '4.7 Issue New LEI – International organization' (www.gleif.org)

## C000517 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 238 |
| Tag | Consultation |
| Criterion | TIMELINESS |
| Subject area | branch |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID |
| Related checks | C000518, C000534 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Branch is renewed while having an issued head office

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory IN ['BRANCH']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * rr:StartNode/rr:NodeID NOT $EQUALS rr:EndNode/rr:NodeID

    * $COUNT($END_NODE_RECORD) == 1 WITH:

        * $END_NODE_RECORD $VALID

**Condition**

* $END_NODE_RECORD lei:NextRenewalDate >= lei:NextRenewalDate - $TIME_INTERVAL('1 Y', '60 D')

**Expected results**

NOT_APPLICABLE, if lei:EntityCategory not BRANCH or lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or there is not exactly one relationship record with rr:EndNode/rr:NodeID present only once in the Global LEI Repository and rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:StartNode is not the same as rr:EndNode

FAIL, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED and there is exactly one relationship record with rr:EndNode/rr:NodeID present only once in the Global LEI Repository and rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:StartNode is not the same as rr:EndNode and the lei:NextRenewalDate of the head office is not after the lei:NextRenewalDate of the branch record minus one year and 60 days

PASS, if lei:EntityCategory BRANCH and lei:RegistrationStatus ISSUED and there is exactly one relationship record with rr:EndNode/rr:NodeID present only once in the Global LEI Repository and rr:RegistrationStatus PUBLISHED and rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:StartNode is not the same as rr:EndNode and the lei:NextRenewalDate of the head office is after the lei:NextRenewalDate of the branch record minus one year and 60 days

Note:  "one year" means 366 days in a leap year and 365 days in a non-leap year

## Related Checks
- C000518
- C000534

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '4.2 Issue New LEI Branch' and '4.12 Lack of renewal – Related Legal Entity including head offices, fund managers, umbrella and master funds' (www.gleif.org)

## C000519 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 239 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | language, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country |
| Related checks | C000475 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, CDF structural validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

The address information is provided in local language that matches the address country

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * lei:LegalAddress/lei:Country IN ['BG', 'GE', 'KH', 'KR', 'MK', 'RU', 'TH', 'UA', 'VN']

    * lei:LegalAddress/@xml:lang $PRESENT

* OR

    * lei:HeadquartersAddress/lei:Country IN ['BG', 'GE', 'KH', 'KR', 'MK', 'RU', 'TH', 'UA', 'VN']

    * lei:HeadquartersAddress/@xml:lang $PRESENT

**Condition**

* FOR FIELD IN [lei:LegalAddress, lei:HeadquartersAddress]:

    * EITHER

        * /@xml:lang $EQUALS $COUNTRY_LANGUAGE_LIST/country

    * OR

        * /@xml:lang $EQUALS $REGIONAL_LANGUAGE_LIST/jurisdiction

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, ANNULLED, PENDING_ARCHIVAL, PENDING_TRANSFER or DUPLICATE or if language information for lei:LegalAddress and lei:HeadquartersAddress are not present or if neither address reports lei:Country in scope of the check

FAIL, if lei:RegistrationStatus is ISSUED and language information for lei:LegalAddress or lei:HeadquartersAddress are present and at least one address reports lei:Country in scope of the check and if lei:LegalAddress/@xml:lang or lei:HeadquartersAddress/@xml:lang do not match the expected administrative or regional language for the given lei:Country

PASS, if lei:RegistrationStatus is ISSUED and language information for lei:LegalAddress or lei:HeadquartersAddress are present and at least one address reports lei:Country in scope of the check and if lei:LegalAddress/@xml:lang and lei:HeadquartersAddress/@xml:lang match the expected administrative or regional language for the given lei:Country

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.9 Language, translation and transliteration', '3.13 Legal Address' and '3.14 Headquarters Address'  (www.gleif.org)

## C000520 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 240 |
| Tag | Consultation |
| Criterion | CONSISTENCY |
| Subject area | funds, addresses |
| Workbook category | record_relation |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:LEI, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region |
| Related checks | C000484, C000485 |
| Classification | Duplicate detection, Relationship validation, Reference-list validation, Published-record validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

The mailrouting address of a fund entity matches the fund manager address

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory IN ['FUND'] 

* $COUNT($REPORTED_RELATIONSHIPS) == 1 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_FUND-MANAGED_BY']

    * rr:EndNode/rr:NodeID NOT $EQUALS lei:LEI

    * $COUNT($END_NODE_RECORD) == 1 WITH:

        * $END_NODE_RECORD $VALID

        * $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

**Condition**

* EITHER

    * lei:HeadquartersAddress/lei:Country $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:Country

    * lei:HeadquartersAddress/lei:City $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:City

    * IF lei:HeadquartersAddress/lei:Region $PRESENT:

        * IF $END_NODE_RECORD lei:LegalAddress/lei:Region $PRESENT:

            * lei:HeadquartersAddress/lei:Region $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:Region

    * IF lei:HeadquartersAddress/lei:PostalCode $PRESENT:

        * IF $END_NODE_RECORD lei:LegalAddress/lei:PostalCode $PRESENT:

            * EITHER

                * lei:HeadquartersAddress/lei:PostalCode $EQUALS_NORMALIZED $END_NODE_RECORD lei:LegalAddress/lei:PostalCode

            * OR

                * lei:HeadquartersAddress/lei:PostalCode $SUBSTRING $END_NODE_RECORD lei:LegalAddress/lei:PostalCode

* OR

    * lei:HeadquartersAddress/lei:Country $EQUALS_NORMALIZED $END_NODE_RECORD lei:HeadquartersAddress/lei:Country

    * lei:HeadquartersAddress/lei:City $EQUALS_NORMALIZED $END_NODE_RECORD lei:HeadquartersAddress/lei:City

    * IF lei:HeadquartersAddress/lei:Region $PRESENT:

        * IF $END_NODE_RECORD lei:HeadquartersAddress/lei:Region $PRESENT:

            * lei:HeadquartersAddress/lei:Region $EQUALS_NORMALIZED $END_NODE_RECORD lei:HeadquartersAddress/lei:Region

    * IF lei:HeadquartersAddress/lei:PostalCode $PRESENT:

        * IF $END_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode $PRESENT:

            * EITHER

                * lei:HeadquartersAddress/lei:PostalCode $EQUALS_NORMALIZED $END_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode

            * OR

                * lei:HeadquartersAddress/lei:PostalCode $SUBSTRING $END_NODE_RECORD lei:HeadquartersAddress/lei:PostalCode

* OR

    * IF $END_NODE_RECORD lei:OtherAddresses $PRESENT:

        * COUNT($END_NODE_RECORD lei:OtherAddress) > 0 WITH:

            * lei:HeadquartersAddress/lei:Country $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:Country

            * lei:HeadquartersAddress/lei:City $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:City

            * IF lei:HeadquartersAddress/lei:Region $PRESENT:

                * IF $END_NODE_RECORD lei:OtherAddress/lei:Region $PRESENT:

                    * lei:HeadquartersAddress/lei:Region $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:Region

            * IF lei:HeadquartersAddress/lei:PostalCode $PRESENT:

                * IF $END_NODE_RECORD lei:OtherAddress/lei:PostalCode $PRESENT:

                    * EITHER

                        * lei:HeadquartersAddress/lei:PostalCode $EQUALS_NORMALIZED $END_NODE_RECORD lei:OtherAddress/lei:PostalCode

                    * OR

                        * lei:HeadquartersAddress/lei:PostalCode $SUBSTRING $END_NODE_RECORD lei:OtherAddress/lei:PostalCode

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or lei:EntityCategory is not FUND or if none or more than one relationship record with rr:RelationshipType IS_FUND-MANAGED_BY and rr:RegistrationStatus PUBLISHED and rr:EndNode/rr:NodeID different than the RUT lei:LEI and a single valid EndNode record with lei:RegistrationStatus ISSUED is included

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is FUND with exactly one relationship with rr:RelationshipType IS_FUND-MANAGED_BY with rr:RegistrationStatus PUBLISHED with rr:EndNode/rr:NodeID different than the RUT lei:LEI and a single valid EndNode record with lei:RegistrationStatus ISSUED and at least one of the fields lei:HeadquartersAddress Country, Region (if present), City or normalized substring of the lei:PostalCode (if present) of the fund is not the same as the fund manager lei:LegalAddress or lei:HeadquartersAddress Country, Region (if present), City or normalized substring of the PostalCode (if present) respectively or the EndNode has one or more lei:OtherAddresses and for all lei:OtherAddresses at least one of the fields lei:HeadquartersAddress Country, Region (if present), City, PostalCode (if present) of the fund is not the same as the fund manager OtherAddress Country, Region (if present), City, PostalCode (if present) respectively

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityCategory is FUND with exactly one relationship with rr:RelationshipType IS_FUND-MANAGED_BY with rr:RegistrationStatus PUBLISHED with rr:EndNode/rr:NodeID different than the RUT lei:LEI and a single valid EndNode record with lei:RegistrationStatus ISSUED and all the fields lei:HeadquartersAddress Country, Region (if present), lei:City and normalized substring of the PostalCode (if present) of the fund are the same as the fund manager lei:LegalAddress or lei:HeadquartersAddress Country, Region (if present), City and normalized substring of PostalCode (if present) respectively or the EndNode has one or more lei:OtherAddresses and for at least one lei:OtherAddresses all the fields lei:HeadquartersAddress Country, lei:Region (if present), City and PostalCode (if present) of the fund are the same as the fund manager lei:OtherAddress Country, Region (if present), City and PostalCode (if present) respectively

**Rationale**

ROC policy on Fund Relationships (https://www.leiroc.org/publications/gls/roc_20190520-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '3.14 Headquarters Address' and '4.3 Issue New LEI – Fund' (www.gleif.org)

## C000521 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 241 |
| Tag | Consultation |
| Criterion | COMPLETENESS |
| Subject area | general, code_lists |
| Workbook category | optional_fields |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:OtherValidationAuthorities/lei:OtherValidationAuthority/lei:ValidationAuthorityID |
| Related checks | None supplied |
| Classification | Duplicate detection, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | No dependency identified by automated triage |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Ensure valid RA code is used for other validation authorities

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherValidationAuthorities $PRESENT

**Condition**

* FOR lei:OtherValidationAuthority:

    * lei:OtherValidationAuthority/lei:ValidationAuthorityID IN $RA_CODE_LIST

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, PENDING_ARCHIVAL, PENDING_TRANSFER or DUPLICATE or the lei:OtherValidationAuthorities is not present

FAIL, if lei:RegistrationStatus ISSUED and the lei:OtherValidationAuthorities is present and for at least one lei:OtherValidationAuthority the lei:ValidationAuthorityID is not a valid code from the current RA Code List

PASS, if lei:RegistrationStatus ISSUED and the lei:OtherValidationAuthorities is present and for all lei:OtherValidationAuthority the lei:ValidationAuthorityID is a valid code from the current RA Code List

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.2.3 Application of GLEIF Registration Authorities List' and '3.47 Other Validation Authorities' (www.gleif.org)

## C000522 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 242 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | addresses, language |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:FirstAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[1], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[2], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:AdditionalAddressLine[3], /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:City, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:MailRouting, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/@type |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Transliterated address is provided for non-Latin legal and headquarters addresses

**Precondition**

* lei:RegistrationStatus $MUTABLE

* EITHER

    * EITHER

        lei:LegalAddress/FirstAddressLine NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/AdditionalAddressLine[1] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/AdditionalAddressLine[2] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/AdditionalAddressLine[3] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/MailRouting NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/City NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:LegalAddress/PostalCode NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

* OR

    * EITHER

        lei:HeadquartersAddress/FirstAddressLine NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/AdditionalAddressLine[1] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/AdditionalAddressLine[2] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/AdditionalAddressLine[3] NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/MailRouting NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/City NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

    * OR

        lei:HeadquartersAddress/PostalCode NOT $PATTERN_MATCH ('/^[A-Za-z0-9\./:;<=>\?_!\"%&\'\(\)\*\+,-\s]+$/')

**Condition**

* lei:TransliteratedOtherAddresses $PRESENT

* FOR ALL-APPLICABLE $REPORTED_ADDRESSES:

    * $COUNT(lei:TransliteratedOtherAddress) > 0 WITH:

        * lei:TransliteratedOtherAddress/@type IN ['AUTO_ASCII_TRANSLITERATED_LEGAL_ADDRESS', 'PREFERRED_ASCII_TRANSLITERATED_LEGAL_ADDRESS']

    * $COUNT(lei:TransliteratedOtherAddress) > 0 WITH:

        * lei:TransliteratedOtherAddress/@type IN ['AUTO_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS', 'PREFERRED_ASCII_TRANSLITERATED_HEADQUARTERS_ADDRESS']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, ANNULLED or DUPLICATE or if all applicable elements of lei:LegalAddress and lei:HeadquartersAddress only contain Latin characters and numbers

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if at least one applicable element of lei:LegalAddress or lei:HeadquartersAddress contains at least one non-Latin or non-numeric or non-punctuation character and no lei:TransliteratedOtherAddresses is provided

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and if at least one applicable element of lei:LegalAddress or lei:HeadquartersAddress contains at least one non-Latin or non-numeric or non-punctuation character and at least one lei:TransliteratedOtherEntityAddress per applicable address is provided

Note:  The check will not fail if the only characters outside of the pattern are punctuation characters
### Note: A suggestion for transliteration MAY be provided for the following languages: ab, af, am, ar, az, be, bg, bn, bs, ca, ce, co, cs, cy, da, de, dv, el, en, es, et, eu, fa, fi, fo, fr, fy, ga, gl, gu, he, hi, hr, hu, hy, id, is, it, ja, ka, kk, kl, kn, ko, ky, lb, lt, lv, mk, mn, ms, mt, nl, no, pl, pt, qu, rm, ro, ru, rw, si, sk, sl, so, sq, sr, ss, st, sv, sw, ta, te, tg, th, tk, tl, tr, uk, uz, vi, za, zh
### Note: The transliteration suggestion is based on © Unicode (https://home.unicode.org/) data and GLEIF internal research

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.16 Transliterated Other Addresses' (www.gleif.org)

This check uses the JMdict/EDICT (https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) and KANJIDIC (https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) dictionary files. These files are the property of the Electronic Dictionary Research and Development Group (https://www.edrdg.org/), and are used in conformance with the Group's licence (https://www.edrdg.org/edrdg/licence.html).

## C000524 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 243 |
| Tag | Consultation |
| Criterion | COMPLETENESS |
| Subject area | addresses, code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000075, C000508 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Legal address region code is provided for country when appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:LegalAddress/lei:Country IN $ISO_3166_2

* lei:LegalAddress/lei:Country NOT IN ['IL', 'RU']

**Condition**

* lei:LegalAddress/lei:Region $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_ARCHIVAL, PENDING_TRANSFER, RETIRED, DUPLICATE or ANNULLED or lei:LegalAddress/lei:Country does not have subdivision codes available in the ISO 3166-2 code list or lei:LegalAddress/lei:Country is IL or RU

FAIL, if lei:RegistrationStatus is ISSUED and lei:LegalAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:LegalAddress/lei:Country is not IL or RU and lei:LegalAddress/lei:Region is not provided

PASS, if lei:RegistrationStatus is ISSUED and lei:LegalAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:LegalAddress/lei:Country is not IL or RU and lei:LegalAddress/lei:Region is provided

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.7 Address Reporting' (www.gleif.org)

## C000525 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 244 |
| Tag | Consultation |
| Criterion | COMPLETENESS |
| Subject area | addresses, code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:HeadquartersAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | C000351, C000508 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Headquarters address region code is provided for country when appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:HeadquartersAddress/lei:Country IN $ISO_3166_2

* lei:HeadquartersAddress/lei:Country NOT IN ['IL', 'RU']

**Condition**

* lei:HeadquartersAddress/lei:Region $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, ANNULLED or DUPLICATE or lei:HeadquartersAddress/lei:Country does not have subdivision codes available in the ISO 3166-2 code list or lei:HeadquartersAddress/lei:Country is IL or RU

FAIL, if lei:RegistrationStatus is ISSUED and lei:HeadquartersAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:HeadquartersAddress/lei:Country is not IL or RU and lei:HeadquartersAddress/lei:Region is not provided

PASS, if lei:RegistrationStatus is ISSUED and lei:HeadquartersAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:HeadquartersAddress/lei:Country is not IL or RU and lei:HeadquartersAddress/lei:Region is provided

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.7 Address Reporting' (www.gleif.org)

## C000526 3.0.1

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 245 |
| Tag | Consultation |
| Criterion | COMPLETENESS |
| Subject area | addresses, code_lists |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Region |
| Related checks | C000464 |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Region code is provided for the other addresses and transliterated other addresses for country when appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * COUNT(lei:OtherAddresses) > 0 WITH:

        * lei:OtherAddress/lei:Country IN $ISO_3166_2

        * lei:OtherAddress/lei:Country NOT IN ['IL', 'RU'] 

* OR

    * COUNT(lei:TransliteratedOtherAddresses) > 0 WITH:

        * lei:TransliteratedOtherAddress/lei:Country IN $ISO_3166_2

        * lei:TransliteratedOtherAddress/lei:Country NOT IN ['IL', 'RU']

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddresses:

    * lei:OtherAddress/lei:Region $PRESENT

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddresses:

    * lei:TransliteratedOtherAddress/lei:Region $PRESENT

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or if no lei:OtherAddresses are present for which lei:OtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list or lei:OtherAddress/lei:Country different than IL or RU or if no lei:TransliteratedOtherAddresses are present for which lei:TransliteratedOtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list or lei:TransliteratedOtherAddress/lei:Country different than IL or RU

FAIL, if lei:RegistrationStatus is ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:OtherAddress/lei:Country different than IL or RU or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:TransliteratedOtherAddress/lei:Country different than IL or RU and for at least one applicable address lei:Region is not provided

PASS, if lei:RegistrationStatus is ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:OtherAddress/lei:Country different than IL or RU or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddress/lei:Country has subdivision codes available in the ISO 3166-2 code list and lei:TransliteratedOtherAddress/lei:Country different than IL or RU and for all applicable addresses lei:Region is provided

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.7 Address Reporting' (www.gleif.org)

## C000527 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 246 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | language, names |
| Workbook category | duplicate |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherEntityNames/lei:OtherEntityName/@type, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus |
| Related checks | None supplied |
| Classification | Duplicate detection, Historical-data validation, Workflow-specific validation, CDF structural validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Avoid redundancy in previous legal name and alternative language legal name

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:OtherEntityNames $PRESENT

* EITHER

    * lei:LegalJurisdiction NOT IN ['KR']

    * $COUNT(lei:OtherEntityName) > 0 WITH:

        * lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']

    * $COUNT(lei:OtherEntityName) > 0 WITH:

        * lei:OtherEntityName/@type IN ['PREVIOUS_LEGAL_NAME']

* OR

    * lei:LegalJurisdiction IN ['KR']

    * $COUNT(lei:OtherEntityName) > 0 WITH:

        * lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']

        * lei:OtherEntityName/@xml:lang $PRESENT

    * $COUNT(lei:OtherEntityName) > 0 WITH:

        * lei:OtherEntityName/@type IN ['PREVIOUS_LEGAL_NAME']

        * lei:OtherEntityName/@xml:lang $PRESENT

**Condition**

* EITHER

    * FOR lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME']:

        * FOR lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['PREVIOUS_LEGAL_NAME']:

            * lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['ALTERNATIVE_LANGUAGE_LEGAL_NAME'] NOT $EQUALS lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['PREVIOUS_LEGAL_NAME']

* OR

    * lei:LegalJurisdiction IN ['KR']

    * $COUNT(ALL-APPLICABLE NOT $UNIQUE lei:OtherEntityName/@xml:lang) <= $COUNT(lei:OtherEntityName WITH lei:OtherEntityName/@type IN ['TRADING_OR_OPERATING_NAME', 'PREVIOUS_LEGAL_NAME']) + 1

* OR

    * lei:LegalJurisdiction IN ['CH']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED or if no lei:OtherEntityNames is present or if no lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present or if no lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME is present

FAIL, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:LegalJurisdiction is not CH and at least one lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present and matches with at least one available lei:OtherEntityName with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME or lei:LegalJurisdiction is KR and the count of applicable lei:OtherEntityName/@xml:lang with the same language tag is larger than the count of lei:OtherEntityName with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME or PREVIOUS_LEGAL_NAME plus one

PASS, if lei:RegistrationStatus is ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and at least one lei:OtherEntityName with lei:OtherEntityName/@type ALTERNATIVE_LANGUAGE_LEGAL_NAME is present and none match with any of the available lei:OtherEntityName with lei:OtherEntityName/@type PREVIOUS_LEGAL_NAME or lei:LegalJurisdiction is KR and the count of applicable lei:OtherEntityName/@xml:lang with the same language tag is smaller than or equal to the count of lei:OtherEntityName with lei:OtherEntityName/@type TRADING_OR_OPERATING_NAME or PREVIOUS_LEGAL_NAME plus one or lei:LegalJurisdiction is CH

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.11 Other Entity Names' (www.gleif.org)

## C000528 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 247 |
| Tag | Consultation |
| Criterion | VALIDITY |
| Subject area | code_lists, general |
| Workbook category | content |
| Context | Not supplied |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:ValidationAuthority/lei:ValidationAuthorityID |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Registration Authority is only used as an additional validation source

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

**Condition**

* RegistrationAuthorityID NOT IN $OTHER_VALIDATION_AUTHORITY_ONLY_LIST

* ValidationAuthorityID NOT IN $OTHER_VALIDATION_AUTHORITY_ONLY_LIST

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED

FAIL, if lei:RegistrationStatus ISSUED and lei:RegistrationAuthorityID is included in Other Validation Authority Only List or lei:ValidationAuthorityID is included in Other Validation Authority Only List

PASS, if lei:RegistrationStatus ISSUED and lei:RegistrationAuthorityID is not included in Other Validation Authority Only List and lei:ValidationAuthorityID is not included in Other Validation Authority Only List

**Rationale**

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000529 3.2.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 248 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Region, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Region in other addresses and transliterated other addresses is appropriate

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * COUNT(lei:OtherAddresses) > 0 WITH:

        * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

            * lei:OtherAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

            * lei:OtherAddress/lei:PostalCode $PRESENT

            * lei:OtherAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

            * lei:OtherAddress/lei:Region $PRESENT

* OR

    * COUNT(lei:TransliteratedOtherAddresses) > 0 WITH:

        * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

            * lei:TransliteratedOtherAddress/lei:Country $EQUALS $REGION_POSTAL_CODES_LIST/country_code

            * lei:TransliteratedOtherAddress/lei:PostalCode $PRESENT

            * lei:TransliteratedOtherAddress/lei:PostalCode $PATTERN_MATCH $REGION_POSTAL_CODES_LIST/regex_pattern

            * lei:TransliteratedOtherAddress/lei:Region $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddresses:

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:OtherAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddresses:

    * $COUNT(REGION_POSTAL_CODES_LIST/ID) > 0 WITH:

        * lei:TransliteratedOtherAddress/lei:Region $EQUALS $REGION_POSTAL_CODES_LIST/region_code

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or there are no lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and lei:OtherAddress/lei:PostalCode pattern is in scope for the check and lei:OtherAddress/lei:Region is present and there are no TransliteratedOtherAddresses for which lei:TransliteratedOtherAddress/lei:Country is in scope for the check and lei:TransliteratedOtherAddress/lei:PostalCode is present and lei:TransliteratedOtherAddress/lei:PostalCode pattern is in scope for the check and lei:TransliteratedOtherAddress/lei:Region is present

FAIL, if lei:RegistrationStatus ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and lei:OtherAddress/lei:PostalCode matches the corresponding regex pattern and lei:OtherAddress/lei:Region is present and lei:OtherAddress/lei:Region does not match the expected region regex pattern or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddresses/lei:Country is in scope for the check and lei:TransliteratedOtherAddresses/lei:PostalCode is present and lei:TransliteratedOtherAddresses/lei:PostalCode matches the corresponding regex pattern and lei:TransliteratedOtherAddresses/lei:Region is present and lei:TransliteratedOtherAddresses/lei:Region does not match the expected region regex pattern

PASS, if lei:RegistrationStatus ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and lei:OtherAddress/lei:PostalCode matches the corresponding regex pattern and lei:OtherAddress/lei:Region is present and lei:OtherAddress/lei:Region matches the expected region regex pattern or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddresses/lei:Country is in scope for the check and lei:TransliteratedOtherAddresses/lei:PostalCode is present and lei:TransliteratedOtherAddresses/lei:PostalCode matches the corresponding regex pattern and lei:TransliteratedOtherAddresses/lei:Region is present and lei:TransliteratedOtherAddresses/lei:Region matches the expected region regex pattern

Note:  Countries in scope for the check are AD, AL, AM, AR, AT, AU, BA, BB, BD, BE, BG, BH, BR, BY, CH, CL, CN, CO, CR, CY, CZ, DE, DK, DO, EC, EE, EG, ES, FI, FR, GE, GH, GR, GT, HN, HR, HU, ID, IL, IN, IT, JO, JP, KE, KN, KR, KW, LC, LI, LK, LT, LU, LV, MA, ME, MK, MN, MT, MX, MY, NA, NG, NL, NO, OM, PE, PH, PK, PL, PS, PT, PY, RO, RU, SA, SE, SK, SM, SV, TH, TN, TR, TW, TZ, US, UY, UZ
### Note: In order to promote data consistency, not all valid ISO 3166-2 subdivision codes (for different administrative levels) may be accepted for any given country. Please refer to the Region Code Helper Code List to look up expected subdivision levels for each country
### Note: In case of FAIL, the check may provide suggestions for the appropriate ISO 3166-2 subdivision code to use. Please carefully review the suggestion(s) and select the most appropriate code

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000534 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 249 |
| Tag | Consultation |
| Criterion | CONSISTENCY |
| Subject area | branch, lifecycle |
| Workbook category | record_relation |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:EntityCategory, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:RelationshipType, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Registration/rr:RegistrationStatus, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:EndNode/rr:NodeID, /rr:RelationshipData/rr:RelationshipRecords/rr:RelationshipRecord/rr:Relationship/rr:StartNode/rr:NodeID |
| Related checks | C000517, C000518 |
| Classification | Duplicate detection, Relationship validation, Date validation, Published-record validation, Workflow-specific validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Branch is issued only when head office is issued

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:EntityCategory IN ['BRANCH']

* $COUNT($REPORTED_PARENT_RELATIONSHIPS) == 1 WITH:

    * rr:RegistrationStatus IN ['PUBLISHED']

    * rr:RelationshipType IN ['IS_INTERNATIONAL_BRANCH_OF']

    * rr:StartNode/rr:NodeID NOT $EQUALS rr:EndNode/rr:NodeID

    * $COUNT($END_NODE_RECORD) == 1 WITH:

        * $END_NODE_RECORD $VALID

**Condition**

* $END_NODE_RECORD lei:RegistrationStatus IN ['ISSUED']

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is LAPSED, RETIRED, PENDING_TRANSFER, PENDING_ARCHIVAL, DUPLICATE or ANNULLED or not exactly one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED with a single valid EndNode record different than the StartNode is included

FAIL, if lei:RegistrationStatus is ISSUED and there is exactly one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED with a single valid EndNode record different than the StartNode and the EndNode record is not ISSUED

PASS, if lei:RegistrationStatus is ISSUED and there is exactly one relationship record with rr:RelationshipType IS_INTERNATIONAL_BRANCH_OF and rr:RegistrationStatus PUBLISHED with a single valid EndNode record different than the StartNode and the EndNode record is ISSUED

**Rationale**

ROC policy 'Including data on international/foreign branches in the Global LEI System' (https://www.leiroc.org/publications/gls/roc_20160711-1.pdf)

State Transition and Validation Rules for Common Data File formats Chapters '4.2 Issue New LEI – Branch' and '4.12 Lack of renewal – Related Legal Entity including head offices, fund managers, umbrella and master funds' (www.gleif.org)

## C000535 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 250 |
| Tag | Consultation |
| Criterion | PROVENANCE |
| Subject area | code_lists, patterns |
| Workbook category | format |
| Context | PRE_CHECK |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityID, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity is eligible for an LEI

**Precondition**

* lei:RegistrationStatus $MUTABLE

* lei:RegistrationAuthority $PRESENT

* lei:RegistrationAuthorityID IN $INELIGIBLE_RA_FORMAT/registration_authority

* lei:RegistrationAuthorityEntityID $PRESENT

**Condition**

* lei:RegistrationAuthorityEntityID NOT $PATTERN_MATCH $INELIGIBLE_RA_FORMAT/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is RETIRED, DUPLICATE or ANNULLED, or if lei:RegistrationAuthority is not present or if lei:RegistrationAuthorityID not included in Ineligible Registration Authority Format List or lei:RegistrationAuthorityEntityID is not present

FAIL, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is present and included in Ineligible Registration Authority Format List and lei:RegistrationAuthorityEntityID matches with the pattern defined for this lei:RegistrationAuthorityID

PASS, if lei:RegistrationStatus ISSUED, LAPSED, PENDING_TRANSFER or PENDING_ARCHIVAL and lei:RegistrationAuthorityID is present and included in Ineligible Registration Authority Format List and lei:RegistrationAuthorityEntityID does not match with the pattern defined for this lei:RegistrationAuthorityID

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.20. Registration Authority Entity ID' (www.gleif.org)

## C000536 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 251 |
| Tag | Consultation |
| Criterion | REPRESENTATION |
| Subject area | language |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress/@xml:lang, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalAddress, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:OtherLegalForm |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, CDF structural validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

All characters in other legal form match the legal address language unicode range

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* lei:OtherLegalForm $PRESENT

* lei:OtherLegalForm $ALPHABETICAL

* lei:LegalAddress/@xml:lang $PRESENT

* lei:LegalAddress/@xml:lang IN $LANGUAGE_CHARACTERS_LIST

**Condition**

* lei:OtherLegalForm $STRICT_PATTERN_MATCH $LANGUAGE_CHARACTERS_LIST/language

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, PENDING_TRANSFER, PENDING_ARCHIVAL, RETIRED, DUPLICATE or ANNULLED or if lei:OtherLegalForm is not present or lei:OtherLegalForm consists only of numbers and punctuation characters or if lei:LegalAddress/@xml:lang is not present or lei:LegalAddress/@xml:lang is not in scope

FAIL, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is present and lei:OtherLegalForm does not only consist of numbers and punctuation characters and lei:LegalAddress/@xml:lang is present and lei:LegalAddress/@xml:lang is in scope and not all characters in lei:OtherLegalForm lie within the unicode range associated with lei:LegalAddress/@xml:lang

PASS, if lei:RegistrationStatus ISSUED and lei:OtherLegalForm is present and lei:OtherLegalForm does not only consist of numbers and punctuation characters and lei:LegalAddress/@xml:lang is present and lei:LegalAddress/@xml:lang is in scope and all characters in lei:OtherLegalForm lie within the unicode range associated with lei:LegalAddress/@xml:lang

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapters '2.8. Entity Legal Form Reporting' and '2.9. Language, translation and transliteration' (www.gleif.org)

## C000537 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 252 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | dates, lifecycle |
| Workbook category | content |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIHeader/lei:ContentDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate |
| Related checks | None supplied |
| Classification | Date validation, Historical-data validation, CDF structural validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | Trusted historical records |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | GLEIF_ONLY |
| Reason | Requires GLEIF/CDF processing context outside ordinary form validation. |

**Intention**

Initial Registration Date is plausible

**Precondition**

* $COUNT($PREVIOUS_VERSION) == 0

**Condition**

* lei:InitialRegistrationDate - $TIME_INTERVAL('2 D') <= lei:LEIHeader/lei:ContentDate

* lei:InitialRegistrationDate + $TIME_INTERVAL('2 D') >= lei:LEIHeader/lei:ContentDate

**Expected results**

NOT_APPLICABLE, if there is at least one previous version of this record in the global repository

FAIL, if there are no previous versions of this record in the global repository and if lei:InitialRegistrationDate is not within two days (plus or minus) of lei:LEIHeader/lei:ContentDate

PASS, if there are no previous versions of this record in the global repository and if lei:InitialRegistrationDate is within two days (plus or minus) of lei:LEIHeader/lei:ContentDate

Note:  This check will be available only in the Data Governance Pre-Check facility and will be used as a warning for the LEI issuers by notifying them about an implausible InitialRegistrationDate.

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '3.37 Initial Registration Date (context: LEI-CDF)' (www.gleif.org)

## C000539 3.0.2

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 253 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | patterns, addresses |
| Workbook category | content |
| Context | Not supplied |
| Maturity | EXPECTED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:OtherAddresses/lei:OtherAddress/lei:PostalCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:Country, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:TransliteratedOtherAddresses/lei:TransliteratedOtherAddress/lei:PostalCode |
| Related checks | None supplied |
| Classification | Duplicate detection, Reference-list validation, Workflow-specific validation, Manual review |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Postal code in other and transliterated other addresses matches the country's prescribed format

**Precondition**

* lei:RegistrationStatus IN ['ISSUED']

* EITHER

    * COUNT(lei:OtherAddresses) > 0 WITH:

        * lei:OtherAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

        * lei:OtherAddress/lei:PostalCode $PRESENT

* OR

    * COUNT(lei:TransliteratedOtherAddresses) > 0 WITH:

        * lei:TransliteratedOtherAddress/lei:Country IN $POSTAL_CODES_LIST/country_code

        * lei:TransliteratedOtherAddress/lei:PostalCode $PRESENT

**Condition**

* FOR ALL-APPLICABLE lei:OtherAddresses:

    * lei:OtherAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

* FOR ALL-APPLICABLE lei:TransliteratedOtherAddresses:

    * lei:TransliteratedOtherAddress/lei:PostalCode $PATTERN_MATCH $POSTAL_CODES_LIST/regex

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus LAPSED, RETIRED, ANNULLED, DUPLICATE, PENDING_ARCHIVAL or PENDING_TRANSFER or there are no lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and there are no TransliteratedOtherAddresses for which lei:TransliteratedOtherAddress/lei:Country is in scope for the check and lei:TransliteratedOtherAddress/lei:PostalCode is present

FAIL, if lei:RegistrationStatus ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and lei:OtherAddress/lei:PostalCode does not match the corresponding regex pattern and/or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddresses/lei:Country is in scope for the check and lei:TransliteratedOtherAddresses/lei:PostalCode is present and lei:TransliteratedOtherAddresses/lei:PostalCode does not match the corresponding regex pattern

PASS, if lei:RegistrationStatus ISSUED and there are lei:OtherAddresses for which lei:OtherAddress/lei:Country is in scope for the check and lei:OtherAddress/lei:PostalCode is present and lei:OtherAddress/lei:PostalCode matches the corresponding regex pattern and/or there are lei:TransliteratedOtherAddresses for which lei:TransliteratedOtherAddresses/lei:Country is in scope for the check and lei:TransliteratedOtherAddresses/lei:PostalCode is present and lei:TransliteratedOtherAddresses/lei:PostalCode matches the corresponding regex pattern

Note:  Countries in scope for the check are AD, AF, AI, AL, AM, AR, AS, AT, AU, AX, AZ, BA, BB, BD, BE, BF, BG, BH, BL, BM, BN, BR, BT, BY, CA, CC, CH, CL, CN, CO, CR, CU, CV, CX, CY, CZ, DE, DJ, DK, DO, DZ, EC, EE, EG, ES, ET, FI, FK, FM, FO, FR, GB, GE, GF, GG, GH, GI, GL, GN, GP, GR, GS, GT, GU, GW, GY, HK, HM, HN, HR, HT, HU, ID, IL, IM, IN, IO, IQ, IR, IS, IT, JE, JM, JO, JP, KE, KG, KH, KI, KN, KR, KW, KY, KZ, LA, LB, LC, LI, LK, LR, LS, LT, LU, LV, MA, MC, MD, ME, MF, MG, MH, MK, MM, MN, MP, MQ, MS, MT, MU, MV, MW, MX, MY, MZ, NA, NC, NE, NF, NG, NI, NL, NO, NP, NR, NU, NZ, OM, PA, PE, PF, PG, PH, PK, PL, PM, PN, PR, PT, PW, PY, RE, RO, RS, RU, SA, SD, SE, SG, SH, SI, SJ, SK, SM, SN, SV, SZ, TC, TH, TJ, TL, TM, TN, TR, TT, TV, TW, TZ, UA, US, UY, UZ, VA, VC, VE, VG, VI, VN, WF, WS, YT, ZA, ZM

**Rationale**

State Transition and Validation Rules for Common Data File formats, chapter 2.7 "Address Reporting" (www.gleif.org)

## C000540 3.1.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 254 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | dates, le_events |
| Workbook category | record_relation |
| Context | PRE_CHECK |
| Maturity | REQUIRED |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:InitialRegistrationDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:LastUpdateDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:NextRenewalDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventType, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:ValidationDocuments, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventEffectiveDate, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalEntityEvents/lei:LegalEntityEvent/lei:LegalEntityEventRecordedDate |
| Related checks | None supplied |
| Classification | Date validation, Historical-data validation, Published-record validation, Workflow-specific validation, Manual review |
| Applicability | PRE_CHECK |
| Dependencies | Trusted historical records, Trusted published record |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Detect dates shifted to the past

**Precondition**

* lei:LEI $VALID

* $COUNT($PREVIOUS_VERSION) == 1

**Condition**

* lei:InitialRegistrationDate >= $PREVIOUS_VERSION(RUT lei:InitialRegistrationDate)

* lei:LastUpdateDate >= $PREVIOUS_VERSION(RUT lei:LastUpdateDate)

* lei:NextRenewalDate >= $PREVIOUS_VERSION(RUT lei:NextRenewalDate)

* FOR ALL-APPLICABLE $LEGAL_ENTITY_EVENTS:

    * $COUNT($PREVIOUS_VERSION(RUT $LEGAL_ENTITY_EVENTS)) == 0 WITH:

        * EITHER

            * $PREVIOUS_VERSION(RUT lei:LegalEntityEvent/@event_status) == RUT lei:LegalEntityEvent/@event_status

        * OR

            * $PREVIOUS_VERSION(RUT lei:LegalEntityEvent/@event_status) IN ['IN_PROGRESS']

            * RUT lei:LegalEntityEvent/@event_status IN ['COMPLETED']

        * OR

            * $PREVIOUS_VERSION(RUT lei:LegalEntityEvent/@event_status) IN ['IN_PROGRESS']

            * RUT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

        * OR

            * $PREVIOUS_VERSION(RUT lei:LegalEntityEvent/@event_status) IN ['COMPLETED']

            * RUT lei:LegalEntityEvent/@event_status IN ['WITHDRAWN_CANCELLED']

        * $PREVIOUS_VERSION(RUT lei:LegalEntityEventType) == RUT lei:LegalEntityEventType

        * $PREVIOUS_VERSION(RUT lei:LegalEntityEventEffectiveDate) $DATE_PART == RUT lei:LegalEntityEventEffectiveDate $DATE_PART

        * $PREVIOUS_VERSION(RUT lei:ValidationDocuments) == RUT lei:ValidationDocuments

        * $PREVIOUS_VERSION(RUT lei:LegalEntityEventRecordedDate) > RUT lei:LegalEntityEventRecordedDate

**Expected results**

NOT_APPLICABLE, if the lei:LEI does not exist in the global repository or there is more than one record with this lei:LEI

FAIL, if the lei:LEI exists in the global LEI repository once and at least one among the dates lei:LastUpdateDate, lei:InitialRegistrationDate and lei:NextRenewalDate has been shifted to the past or there are LegalEntityEvents with matching lei:LegalEntityEventType, lei:LegalEntityEventEffectiveDate (date part) and lei:ValidationDocuments and compatible event status combination between the two record versions and at least one lei:LegalEntityEventRecordedDate has been shifted to the past

PASS, if the lei:LEI exists in the global LEI repository once and none of lei:LastUpdateDate, lei:InitialRegistrationDate and lei:NextRenewalDate has been shifted to the past or there are LegalEntityEvents with matching lei:LegalEntityEventType, lei:LegalEntityEventEffectiveDate (date part) and lei:ValidationDocuments and compatible event status combination between the two record versions and no lei:LegalEntityEventRecordedDate has been shifted to the past

Note:  Matching Legal Entity Events between previous and current version are only compared if the event status is the same or one of the following combinations (previous version first, current version second): IN_PROGRESS -> COMPLETE; IN_PROGRESS -> WITHDRAWN_CANCELLED; COMPLETE -> WITHDRAWN_CANCELLED

**Rationale**

GLEIF Data Quality Accuracy Criterion (www.gleif.org)

State Transition and Validation Rules for Common Data File formats (www.gleif.org)

## C000541 3.0.0

| Property | Value |
|---|---|
| Source | 2026-11-26_DQC_Rulesetting_3.6_v1.16.xlsx, sheet Check Specification, workbook row 255 |
| Tag | Consultation |
| Criterion | ACCURACY |
| Subject area | code_lists, patterns |
| Workbook category | field_relation |
| Context | Not supplied |
| Maturity | EXCELLENT |
| Related fields | /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Registration/lei:RegistrationStatus, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalForm/lei:EntityLegalFormCode, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:LegalJurisdiction, /lei:LEIData/lei:LEIRecords/lei:LEIRecord/lei:Entity/lei:RegistrationAuthority/lei:RegistrationAuthorityEntityID |
| Related checks | None supplied |
| Classification | Reference-list validation, Manual review, Cross-field validation |
| Applicability | Applicability must be derived from the documented precondition and consuming workflow policy. |
| Dependencies | Versioned GLEIF reference data |
| Environments | Backend |
| Feasibility | Feasible only with the stated dependency/context |
| Status | EXTERNAL_DEPENDENCY |
| Reason | Requires trusted reference, historical, published, duplicate, or external data supplied by a consuming backend. |

**Intention**

Entity legal form code is valid for the registration authority entity ID

**Precondition**

* lei:RegistrationStatus $ISSUED

* lei:EntityLegalFormCode $PRESENT

* lei:RegistrationAuthorityEntityID $PRESENT

* COUNT($ENTITY_ID_ELF_PATTERN_LIST/ID) > 0 WITH:

    * lei:LegalJurisdiction $COUNTRY_PART IN $ELF_ENTITY_ID_PATTERN_LIST/country_code

    * lei:RegistrationAuthorityEntityID $PATTERN_MATCH $ENTITY_ID_ELF_PATTERN_LIST/regex_pattern

**Condition**

* COUNT($ENTITY_ID_ELF_PATTERN_LIST/ID) > 0 WITH:

    * lei:EntityLegalFormCode $EQUALS $ENTITY_ID_ELF_PATTERN_LIST/elf

**Expected results**

NOT_APPLICABLE, if lei:RegistrationStatus is not ISSUED, or if lei:EntityLegalFormCode is not present or lei:RegistrationAuthorityEntityID is not present, or if lei:LegalJurisdiction (country part) is not in scope of the check or lei:RegistrationAuthorityEntityID does not match any pattern on $ELF_ENTITY_ID_PATTERN_LIST for that lei:LegalJurisdiction (country part)

FAIL, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is present and lei:RegistrationAuthorityEntityID is present and lei:LegalJurisdiction (country part) is in scope of the check and lei:RegistrationAuthorityEntityID matches at least one of the patterns on $ELF_ENTITY_ID_PATTERN_LIST for that lei:LegalJurisdiction (country part) but lei:EntityLegalFormCode does not equal any of the expected ELF code(s)

PASS, if lei:RegistrationStatus is ISSUED and lei:EntityLegalFormCode is present and lei:RegistrationAuthorityEntityID is present and lei:LegalJurisdiction (country part) is in scope of the check and lei:RegistrationAuthorityEntityID matches at least one of the patterns on $ELF_ENTITY_ID_PATTERN_LIST for that lei:LegalJurisdiction (country part) and lei:EntityLegalFormCode equals the or one of the expected ELF code(s)

Note:  Jurisdictions in scope for the check are GB, IN

**Rationale**

State Transition and Validation Rules for Common Data File formats Chapter '2.8 Entity Legal Form Reporting' (www.gleif.org)
