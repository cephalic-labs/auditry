import { NextRequest, NextResponse } from "next/server";
import { mockPathAReport, mockPathBReport } from "@/lib/mockReports";
import { getReport, saveReport } from "@/lib/reportStore";

export const runtime = "nodejs";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (request.nextUrl.searchParams.get("mock") === "true" || id === "demo") {
    const report = id.startsWith("data") ? mockPathBReport() : mockPathAReport();
    report.id = id;
    await saveReport(report);
    return NextResponse.json(report);
  }

  const report = await getReport(id);
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json(report);
}
