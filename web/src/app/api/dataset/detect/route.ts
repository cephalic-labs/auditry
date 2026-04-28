import { NextRequest, NextResponse } from "next/server";
import { detectDataset } from "@/lib/datasetEngine";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.nextUrl.searchParams.get("mock") === "true") {
    const { mockDatasetDetection } = await import("@/lib/mockReports");
    return NextResponse.json(mockDatasetDetection());
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const detection = await detectDataset(file instanceof File ? file : null);
  return NextResponse.json(detection);
}
