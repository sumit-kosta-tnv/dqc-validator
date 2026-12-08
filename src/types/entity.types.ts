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

export interface DqcName {
  readonly value?: string;
  readonly language?: string;
  readonly type?: string;
}

export interface DqcRegistrationAuthority {
  readonly code?: string;
  readonly entityId?: string;
  readonly otherName?: string;
}

export interface DqcRelationshipRecord {
  readonly startNodeLei?: string;
  readonly registrationStatus?: string;
  readonly relationshipStatus?: string;
  readonly relationshipType?: string;
  readonly periods?: readonly { readonly type?: string }[];
}

export interface DqcEntityRecord {
  /** Omit when relationship input is unavailable. Use an empty array for a complete empty set. */
  readonly reportedRelationships?: readonly DqcRelationshipRecord[];
  readonly reportedParentRelationships?: readonly DqcRelationshipRecord[];
  readonly reportedExceptions?: readonly { readonly reason?: string }[];
  readonly lei?: string;
  readonly legalName?: string;
  readonly otherNames?: readonly DqcName[];
  readonly transliteratedLegalName?: string;
  readonly legalNameLanguage?: string;
  readonly legalJurisdiction?: string;
  readonly legalFormCode?: string;
  readonly otherLegalForm?: string;
  readonly entityCategory?: string;
  readonly entitySubCategory?: string;
  readonly entityExpirationDate?: string;
  readonly entityExpirationReason?: string;
  readonly associatedEntity?: object | null;
  readonly contentDate?: string;
  readonly contentOriginator?: string;
  readonly managingLou?: string;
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
  readonly validationAuthority?: DqcRegistrationAuthority;
  readonly validationSources?: string;
  /** Additional CDF validation authorities. */
  readonly validationAuthorities?: readonly DqcRegistrationAuthority[];
  readonly successorLeis?: readonly string[];
  readonly successorNames?: readonly string[];
  readonly alternativeNames?: readonly string[];
  readonly previousNames?: readonly string[];
}
