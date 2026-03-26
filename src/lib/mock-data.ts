import type { Document, PackageType } from "@/types";

// Full doc manifest. In prod this would come from the DB
// but for this exercise we just hardcode it.
export const MOCK_MANIFEST: Document[] = [
  // buyer
  { key: "buyer-info-sheet", name: "Buyer Information Sheet", party: "buyer", mandatory: false },
  { key: "buyers-vesting", name: "Buyer's Vesting Form", party: "buyer", mandatory: false },
  { key: "firpta-buyer", name: "Buyer FIRPTA Declaration", party: "buyer", mandatory: false },
  { key: "prelim-approval", name: "Preliminary Report Approval", party: "buyer", mandatory: false },
  { key: "pcor", name: "Preliminary Change of Ownership Report", party: "buyer", mandatory: false },
  // seller
  { key: "grant-deed", name: "Grant Deed", party: "seller", mandatory: false },
  { key: "commission-listing", name: "Commission Instructions - Listing Agent", party: "seller", mandatory: false },
  { key: "firpta-affidavit", name: "FIRPTA Affidavit", party: "seller", mandatory: false },
  { key: "seller-property-info", name: "Seller's Property Information", party: "seller", mandatory: false },
  { key: "certification-1099", name: "1099 Certification", party: "seller", mandatory: false },
  { key: "instructions-proceeds", name: "Instructions for Proceeds", party: "seller", mandatory: false },
  // shared — these go into both buyer and seller packages
  { key: "supplemental-instructions", name: "Supplemental Escrow Instructions", party: "shared", mandatory: true },
  { key: "general-provisions", name: "General Provisions", party: "shared", mandatory: true },
  { key: "e-sign-agreement", name: "Electronic Signature Agreement", party: "shared", mandatory: true },
  { key: "confidential-info", name: "Confidential Information Statement", party: "shared", mandatory: false },
  { key: "statement-of-information", name: "Statement of Information", party: "shared", mandatory: false },
  { key: "privacy-notice", name: "Privacy Act Notice", party: "shared", mandatory: false },
  { key: "firpta-notice", name: "FIRPTA Notice", party: "shared", mandatory: false },
];

// ---- in-memory store (would be a DB table in real life) ----

const store = new Map<string, string[]>();

export function getSelection(caseId: string, packageType: string): string[] | null {
  return store.get(`${caseId}:${packageType}`) ?? null;
}

export function saveSelection(caseId: string, packageType: string, docKeys: string[]) {
  store.set(`${caseId}:${packageType}`, docKeys);
}

// ---- helpers ----

// filter the manifest down to what belongs in a given package
export function getDocumentsForPackage(packageType: PackageType) {
  return MOCK_MANIFEST.filter((d) => d.party === packageType || d.party === "shared");
}

/**
 * Validate a proposed selection. Returns an array of error messages.
 * Empty array = all good.
 */
export function validateSelection(packageType: PackageType, selected: string[]): string[] {
  const packageDocs = getDocumentsForPackage(packageType);
  const knownKeys = new Set(packageDocs.map((d) => d.key));
  const errs: string[] = [];

  // any unknown keys?
  for (const k of selected) {
    if (!knownKeys.has(k)) {
      errs.push(`"${k}" is not a valid doc for the ${packageType} package`);
    }
  }

  // mandatory docs present?
  for (const doc of packageDocs) {
    if (doc.mandatory && !selected.includes(doc.key)) {
      errs.push(`Missing required doc: ${doc.name}`);
    }
  }

  return errs;
}
