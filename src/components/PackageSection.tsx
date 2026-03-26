"use client";

import { useState } from "react";
import DocumentSelectorModal from "./DocumentSelectorModal";
import type { PackageType } from "@/types";

export default function PackageSection({
  caseId,
  packageType,
}: {
  caseId: string;
  packageType: PackageType;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  const label = packageType === "buyer" ? "Buyer" : "Seller";

  // simulate doc generation — just fetches the saved selection and shows it
  async function generate() {
    try {
      const res = await fetch(
        `/api/cases/${caseId}/document-selection?packageType=${packageType}`
      );
      const data = await res.json();

      // fall back to full list if nothing saved yet
      const keys: string[] =
        data.selectedDocuments ?? data.documents.map((d: { key: string }) => d.key);

      console.log(`[Generate] ${label} package:`, keys);
      alert(`Generating ${label} Package (${keys.length} docs):\n\n${keys.join("\n")}`);
    } catch (e) {
      alert("Failed to generate — check console");
      console.error(e);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`h-8 w-8 rounded flex items-center justify-center text-white text-sm font-bold ${
            packageType === "buyer" ? "bg-blue-600" : "bg-green-600"
          }`}
        >
          {label[0]}
        </div>
        <h2 className="font-semibold text-gray-900">{label} Package</h2>
      </div>

      {savedAt && <p className="text-xs text-gray-400 mb-3">Saved at {savedAt}</p>}

      <div className="flex gap-2">
        <button
          onClick={() => setModalOpen(true)}
          className="px-3 py-1.5 text-sm border rounded text-gray-700 hover:bg-gray-50"
        >
          Select Documents
        </button>
        <button
          onClick={generate}
          className={`px-3 py-1.5 text-sm text-white rounded ${
            packageType === "buyer"
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          Generate
        </button>
      </div>

      <DocumentSelectorModal
        caseId={caseId}
        packageType={packageType}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => setSavedAt(new Date().toLocaleTimeString())}
      />
    </div>
  );
}
