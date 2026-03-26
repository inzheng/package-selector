export type Party = "buyer" | "seller" | "shared";
export type PackageType = "buyer" | "seller";

export interface Document {
  key: string;
  name: string;
  party: Party;
  mandatory: boolean;
}

// shape of GET response
export interface DocSelectionData {
  documents: Document[];
  selectedDocuments: string[] | null;
}
