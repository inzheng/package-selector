import { NextRequest, NextResponse } from "next/server";
import {
  getDocumentsForPackage,
  getSelection,
  saveSelection,
  validateSelection,
} from "@/lib/mock-data";

/**
 * GET /api/cases/[id]/document-selection?packageType=buyer|seller
 *
 * Returns the filtered doc list for the given package type,
 * plus any previously saved selection 
 * 
 * Returns 400 if packageType is missing or invalid
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const packageType = new URL(request.url).searchParams.get("packageType");

  if (packageType !== "buyer" && packageType !== "seller") {

    return NextResponse.json({ error: "bad packageType" }, { status: 400 });
  }

  return NextResponse.json({
    documents: getDocumentsForPackage(packageType),
    selectedDocuments: getSelection(params.id, packageType),
  });
}

/**
 * PUT /api/cases/[id]/document-selection
 * 
 * Body: { packageType, selectedDocuments: string[] }
 *
 * Check out the selection against the manifest and still use it.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: "couldn't parse JSON body" }, { status: 400 });
  }

  const { packageType, selectedDocuments } = body;

  if (packageType !== "buyer" && packageType !== "seller") {
    return NextResponse.json({ error: "bad packageType" }, { status: 400 });
  }

  // selectedDocuments needs to be a string[]
  if (
    !Array.isArray(selectedDocuments) ||
    selectedDocuments.some((x) => typeof x !== "string")
  ) {
    return NextResponse.json(
      { error: "selectedDocuments should be an array of strings" },
      { status: 400 },
    );
  }

  const docKeys = selectedDocuments as string[];
  const validationErrors = validateSelection(packageType, docKeys);

  if (validationErrors.length > 0) {
    return NextResponse.json(
      { error: "invalid selection", details: validationErrors },
      { status: 422 },
    );
  }

  saveSelection(params.id, packageType, docKeys);

  return NextResponse.json({ success: true });
}
