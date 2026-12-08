export interface VersionedReferenceList<T = unknown> {
  readonly version: string;
  readonly data: readonly T[];
}

export type ReferenceListCollection = Readonly<
  Record<string, VersionedReferenceList<unknown> | undefined>
>;

export interface ReferenceListValidationIssue {
  readonly list: string;
  readonly code: "MISSING_LIST" | "INVALID_VERSION" | "INVALID_DATA" | "DUPLICATE_ENTRY";
  readonly message: string;
}

export interface ReferenceListSnapshot {
  readonly lists: ReferenceListCollection;
  readonly versions: Readonly<Record<string, string>>;
  readonly issues: readonly ReferenceListValidationIssue[];
}
