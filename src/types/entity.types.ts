export type DqcWorkflow =
  | "REGISTRATION"
  | "RENEWAL"
  | "UPDATE"
  | "TRANSFER_IN"
  | "BULK_REGISTRATION";

export type DqcStage =
  | "DRAFT"
  | "CLIENT_SUBMISSION"
  | "VRA"
  | "VLA"
  | "DQM"
  | "PRE_CHECK"
  | "ISSUE"
  | "CDF_UPLOAD";

export interface DqcAddress {
  readonly language?: string;
  readonly firstAddressLine?: string;
  readonly additionalAddressLines?: readonly string[];
  readonly city?: string;
  readonly region?: string;
  readonly country?: string;
  readonly postalCode?: string;
  readonly mailRouting?: string;
}

export interface DqcRegistrationAuthority {
  readonly code?: string;
  readonly entityId?: string;
  readonly otherName?: string;
}

export interface DqcEntityRecord {
  readonly lei?: string;
  readonly legalName?: string;
  readonly legalNameLanguage?: string;
  readonly legalJurisdiction?: string;
  readonly legalFormCode?: string;
  readonly otherLegalForm?: string;
  readonly entityCategory?: string;
  readonly entityStatus?: string;
  readonly registrationStatus?: string;
  readonly entityCreationDate?: string;
  readonly initialRegistrationDate?: string;
  readonly lastUpdateDate?: string;
  readonly nextRenewalDate?: string;
  readonly legalAddress?: DqcAddress;
  readonly headquartersAddress?: DqcAddress;
  readonly otherAddresses?: readonly DqcAddress[];
  readonly registrationAuthority?: DqcRegistrationAuthority;
  readonly validationAuthorities?: readonly DqcRegistrationAuthority[];
  readonly successorLeis?: readonly string[];
  readonly successorNames?: readonly string[];
  readonly alternativeNames?: readonly string[];
  readonly previousNames?: readonly string[];
}
