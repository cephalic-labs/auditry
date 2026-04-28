import { NextRequest, NextResponse } from "next/server";
import { processDataset } from "@/lib/datasetEngine";
import { saveReport } from "@/lib/reportStore";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const forceMock = request.nextUrl.searchParams.get("mock") === "true";
  const body = await request.json().catch(() => ({}));
  const report = await processDataset(body, forceMock);
  await saveReport(report);
  return NextResponse.json(report);
}
