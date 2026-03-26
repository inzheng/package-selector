"use client";

import { useEffect, useRef, useState } from "react";
import type { Document, DocSelectionData, PackageType } from "@/types";

interface Props {
  caseId: string;
  packageType: PackageType;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

// ordering for the grouped sections
const SECTIONS: { key: string; title: string }[] = [
  { key: "buyer", title: "Buyer Documents" },
  { key: "seller", title: "Seller Documents" },
  { key: "shared", title: "Shared Documents" },
];

export default function DocumentSelectorModal({
  caseId,
  packageType,
  open,
  onClose,
  onSaved,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [docs, setDocs] = useState<Document[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      ref.current?.close();
      return;
    }

    ref.current?.showModal();
    setError("");
    setLoading(true);

    // grab the doc list + any saved selection from the API
    fetch(`/api/cases/${caseId}/document-selection?packageType=${packageType}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load");
        return (await res.json()) as DocSelectionData;
      })
      .then((data) => {
        setDocs(data.documents);
        // if selectedDocuments is null that means nothing was saved yet → treat as "all selected"
        const keys = data.selectedDocuments
          ? data.selectedDocuments
          : data.documents.map((d) => d.key);
        setSelected(new Set(keys));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [open, caseId, packageType]);

  function toggle(key: string) {
    setSelected((prev) => {
      const s = new Set(prev);
      if (s.has(key)) s.delete(key);
      else s.add(key);
      return s;
    });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/cases/${caseId}/document-selection`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageType,
          selectedDocuments: [...selected],
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.details?.join("; ") ?? body.error ?? "Save failed");
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // group docs by party for display
  const grouped = new Map<string, Document[]>();
  for (const doc of docs) {
    const arr = grouped.get(doc.party) ?? [];
    arr.push(doc);
    grouped.set(doc.party, arr);
  }

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="fixed inset-0 z-50 m-auto w-full max-w-lg rounded-xl border border-gray-200 bg-white p-0 shadow-xl backdrop:bg-black/40"
      aria-label={`Document selector – ${packageType}`}
    >
      <div className="flex flex-col max-h-[80vh]">
        {/* -- header -- */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Select Documents</h2>
            <p className="text-sm text-gray-500 capitalize">{packageType} Package</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 text-gray-400" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* -- body -- */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex justify-center items-center gap-2 py-10 text-gray-500 text-sm">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
              Loading…
            </div>
          ) : (
            <>
              {/* counter + bulk actions */}
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-gray-600">
                  {selected.size} / {docs.length} selected
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setSelected(new Set(docs.map((d) => d.key)))}
                    className="text-xs border rounded px-2 py-1 text-gray-600 hover:bg-gray-50"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => {
                      // deselect all but keep mandatory checked
                      setSelected(new Set(docs.filter((d) => d.mandatory).map((d) => d.key)));
                    }}
                    className="text-xs border rounded px-2 py-1 text-gray-600 hover:bg-gray-50"
                  >
                    Deselect All
                  </button>
                </div>
              </div>

              {SECTIONS.filter((s) => grouped.has(s.key)).map((section) => (
                <div key={section.key} className="mb-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                    {section.title}
                  </h3>
                  {(grouped.get(section.key) ?? []).map((doc) => (
                    <label
                      key={doc.key}
                      className={`flex items-center gap-3 px-3 py-2 rounded ${
                        doc.mandatory ? "opacity-75 cursor-default" : "cursor-pointer hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(doc.key)}
                        disabled={doc.mandatory}
                        onChange={() => toggle(doc.key)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600"
                      />
                      <span className="flex-1 text-sm">{doc.name}</span>
                      {doc.mandatory && (
                        <span className="text-[11px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded-full">
                          Required
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              ))}
            </>
          )}

          {error && (
            <p className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* -- footer -- */}
        {!loading && (
          <div className="flex justify-end gap-2 border-t px-5 py-3">
            <button onClick={onClose} className="px-4 py-2 text-sm border rounded text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {saving && <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
