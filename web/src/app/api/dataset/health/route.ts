import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const serviceUrl = process.env.FAIRNESS_ENGINE_URL;
  if (!serviceUrl) {
    return NextResponse.json({
      configured: false,
      ok: false,
      message: "FAIRNESS_ENGINE_URL is not configured in the Next.js runtime.",
    });
  }

  const target = `${serviceUrl.replace(/\/$/, "")}/healthz`;

  try {
    const response = await fetch(target, { cache: "no-store" });
    return NextResponse.json({
      configured: true,
      ok: response.ok,
      status: response.status,
      target,
      body: await response.text(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        ok: false,
        target,
        message: err instanceof Error ? err.message : "Unable to reach fairness engine.",
      },
      { status: 502 },
    );
  }
}
