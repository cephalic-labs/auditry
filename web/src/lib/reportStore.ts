import type { AuditryReport, ReportType } from "@/types";

const memoryStore = new Map<string, AuditryReport>();

async function getMetadataToken(): Promise<string | null> {
  try {
    const response = await fetch(
      "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
      { headers: { "Metadata-Flavor": "Google" }, cache: "no-store" },
    );
    if (!response.ok) return null;
    const token = await response.json();
    return token.access_token ?? null;
  } catch {
    return null;
  }
}

function firestoreBaseUrl(): string | null {
  const projectId = process.env.FIRESTORE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT;
  if (!projectId) return null;
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/audits`;
}

function toFirestoreFields(report: AuditryReport) {
  return {
    type: { stringValue: report.type },
    domain: { stringValue: report.type === "pathA" ? report.domain : "" },
    createdAt: { stringValue: report.createdAt },
    report: { stringValue: JSON.stringify(report) },
  };
}

function fromFirestoreDocument(doc: { fields?: Record<string, { stringValue?: string }> }): AuditryReport | null {
  const raw = doc.fields?.report?.stringValue;
  if (!raw) return null;
  return JSON.parse(raw) as AuditryReport;
}

export async function saveReport(report: AuditryReport): Promise<AuditryReport> {
  memoryStore.set(report.id, report);

  const baseUrl = firestoreBaseUrl();
  const token = await getMetadataToken();
  if (!baseUrl || !token) return report;

  try {
    await fetch(`${baseUrl}?documentId=${encodeURIComponent(report.id)}`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ fields: toFirestoreFields(report) }),
    });
  } catch {
    // Memory fallback keeps local demo mode functional.
  }

  return report;
}

export async function getReport(id: string): Promise<AuditryReport | null> {
  const local = memoryStore.get(id);
  if (local) return local;

  const baseUrl = firestoreBaseUrl();
  const token = await getMetadataToken();
  if (!baseUrl || !token) return null;

  try {
    const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return fromFirestoreDocument(await response.json());
  } catch {
    return null;
  }
}

export function reportTypeLabel(type: ReportType): string {
  return type === "pathA" ? "Description-based red-team" : "Dataset audit";
}
