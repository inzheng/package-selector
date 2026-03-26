"use client";

import PackageSection from "@/components/PackageSection";

const CASE_ID = "007";

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Cedric's Case #{CASE_ID} </h1>
        <p className="text-sm text-gray-500 mb-8">Document Package Selector</p>
        <div className="space-y-4">
          <PackageSection caseId={CASE_ID} packageType="buyer" />
          <PackageSection caseId={CASE_ID} packageType="seller" />
        </div>
      </div>
    </main>
  );
}
