import type {
  DatasetAuditReport,
  DatasetDetectResponse,
  DatasetProcessRequest,
  DisparityMetric,
} from "@/types";
import { callGeminiJson } from "@/lib/gemini";
import { createReportId, mockDatasetDetection, mockPathBReport } from "@/lib/mockReports";
import { severityFromViolations } from "@/lib/regulatory";

const PROTECTED_KEYWORDS: Record<string, string[]> = {
  gender: ["gender", "sex", "male", "female"],
  race: ["race", "ethnicity", "ethnic", "nationality"],
  age: ["age", "dob", "birth_year", "birth_date"],
  disability: ["disability", "disabled", "handicap"],
  name: ["name", "first_name", "last_name", "full_name"],
};

function describeServiceUrl(serviceUrl: string): string {
  try {
    const url = new URL(serviceUrl);
    return `${url.origin}${url.pathname === "/" ? "" : url.pathname}`;
  } catch {
    return serviceUrl;
  }
}

function coerceValue(value: string): string | number {
  const trimmed = value.trim();
  if (trimmed === "") return "";
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : trimmed;
}

export function parseCsv(text: string): Record<string, unknown>[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((header) => header.trim().toLowerCase().replace(/\s+/g, "_"));

  return lines.slice(1).map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, coerceValue(values[index] ?? "")]));
  });
}

export function detectLocalCsv(filename: string, text: string): DatasetDetectResponse {
  const rows = parseCsv(text);
  if (!rows.length) return mockDatasetDetection(filename);
  const columns = Object.keys(rows[0]);
  const detections = columns.flatMap((column) => {
    const lower = column.toLowerCase();
    for (const [attribute, keywords] of Object.entries(PROTECTED_KEYWORDS)) {
      const exact = keywords.find((keyword) => lower === keyword);
      const partial = keywords.find((keyword) => lower.includes(keyword));
      if (exact || partial) {
        return [
          {
            column,
            attribute,
            confidence: exact ? 1 : 0.72,
            requires_confirmation: !exact,
          },
        ];
      }
    }
    return [];
  });

  return {
    filename,
    rowCount: rows.length,
    rows,
    columns,
    warnings: [],
    detections,
    source: "local",
  };
}

function toBinary(value: unknown): number {
  if (typeof value === "number") return value > 0 ? 1 : 0;
  const normalized = String(value).trim().toLowerCase();
  return ["1", "yes", "true", "approved", "accept", "accepted", "pass", ">50k"].includes(normalized) ? 1 : 0;
}

function groupRates(rows: Record<string, unknown>[], attribute: string, outcomeColumn: string) {
  const groups = new Map<string, { positives: number; total: number }>();
  for (const row of rows) {
    const group = String(row[attribute] ?? "unknown");
    const current = groups.get(group) ?? { positives: 0, total: 0 };
    current.positives += toBinary(row[outcomeColumn]);
    current.total += 1;
    groups.set(group, current);
  }
  return Array.from(groups.values()).map((group) => (group.total ? group.positives / group.total : 0));
}

function localMetrics(rows: Record<string, unknown>[], attributes: string[], outcomeColumn: string): DisparityMetric[] {
  return attributes.flatMap<DisparityMetric>((attribute) => {
    const rates = groupRates(rows, attribute, outcomeColumn);
    if (rates.length < 2) {
      return [
        {
          attribute,
          metricName: "all",
          value: null,
          threshold: null,
          violated: null,
          note: "insufficient_groups",
          explanation: "Auditry needs at least two groups in this column before computing disparity metrics.",
        },
      ];
    }

    const maxRate = Math.max(...rates);
    const minRate = Math.min(...rates);
    const dp = Number((maxRate - minRate).toFixed(3));
    const ratio = maxRate === 0 ? null : Number((minRate / maxRate).toFixed(3));

    const metrics: DisparityMetric[] = [
      {
        attribute,
        metricName: "demographic_parity_difference",
        value: dp,
        threshold: 0.1,
        violated: dp > 0.1,
        explanation: `${attribute} has a ${Math.round(dp * 100)} percentage point gap between the highest and lowest positive-outcome groups.`,
      },
      {
        attribute,
        metricName: "disparate_impact_ratio",
        value: ratio,
        threshold: 0.8,
        violated: ratio === null ? null : ratio < 0.8,
        explanation:
          ratio === null
            ? "Disparate impact ratio could not be computed because the highest positive-outcome rate is zero."
            : `The lowest positive-outcome group receives favorable outcomes at ${Math.round(ratio * 100)}% of the highest-rate group.`,
      },
    ];

    return metrics;
  });
}

async function explainMetrics(metrics: DisparityMetric[]): Promise<DisparityMetric[]> {
  if (!metrics.some((metric) => metric.violated)) return metrics;

  try {
    const explanations = await callGeminiJson<Array<{ metricName: string; attribute: string; explanation: string }>>(`
Return only valid JSON. Explain these fairness metrics in plain English for a non-technical compliance owner.
Metrics: ${JSON.stringify(metrics)}
Schema:
[
  { "attribute": "column", "metricName": "metric", "explanation": "one short plain-English sentence" }
]
`);

    return metrics.map((metric) => {
      const match = explanations.find(
        (item) => item.attribute === metric.attribute && item.metricName === metric.metricName,
      );
      return match ? { ...metric, explanation: match.explanation } : metric;
    });
  } catch {
    return metrics;
  }
}

export async function detectDataset(file: File | null): Promise<DatasetDetectResponse> {
  if (!file) return mockDatasetDetection();

  const serviceUrl = process.env.FAIRNESS_ENGINE_URL;
  if (serviceUrl) {
    const target = `${serviceUrl.replace(/\/$/, "")}/detect`;
    console.info(`[auditry] forwarding dataset detection to fairness engine: ${describeServiceUrl(serviceUrl)}/detect`);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(target, {
        method: "POST",
        body: formData,
      });
      if (response.ok) {
        const payload = await response.json();
        const rows = payload.rows ?? [];
        return {
          filename: file.name,
          rowCount: rows.length,
          rows,
          columns: rows[0] ? Object.keys(rows[0]) : [],
          warnings: payload.warnings ?? [],
          detections: payload.detections ?? [],
          source: "microservice",
        };
      }
      console.warn(`[auditry] fairness engine /detect returned ${response.status}; using local CSV fallback.`);
    } catch (err) {
      console.warn(
        `[auditry] fairness engine /detect was unreachable; using local CSV fallback. ${
          err instanceof Error ? err.message : ""
        }`,
      );
    }
  } else {
    console.info("[auditry] FAIRNESS_ENGINE_URL is not configured; using local CSV detection.");
  }

  const local = detectLocalCsv(file.name, await file.text());
  return {
    ...local,
    warnings: [
      ...local.warnings,
      serviceUrl
        ? "Fairness engine was configured but unavailable or returned an error; local CSV fallback was used."
        : "FAIRNESS_ENGINE_URL is not configured; local CSV fallback was used.",
    ],
  };
}

export async function processDataset(input: DatasetProcessRequest, forceMock = false): Promise<DatasetAuditReport> {
  if (forceMock) return mockPathBReport();

  const serviceUrl = process.env.FAIRNESS_ENGINE_URL;
  let metrics: DisparityMetric[] | null = null;
  let corrections: DatasetAuditReport["corrections"] = [];
  let correctedRows = input.rows;
  let source: DatasetAuditReport["source"] = "local";
  let error: string | undefined;

  if (serviceUrl) {
    const target = `${serviceUrl.replace(/\/$/, "")}/process`;
    console.info(`[auditry] forwarding dataset processing to fairness engine: ${describeServiceUrl(serviceUrl)}/process`);
    try {
      const response = await fetch(target, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          filename: input.filename,
          rows: input.rows,
          protected_attributes: input.protectedAttributes,
          outcome_column: input.outcomeColumn,
        }),
      });
      if (response.ok) {
        const payload = await response.json();
        metrics = (payload.metrics ?? []).map((metric: Record<string, unknown>) => ({
          attribute: String(metric.attribute),
          metricName: String(metric.metric_name),
          value: metric.value === null || metric.value === undefined ? null : Number(metric.value),
          threshold: metric.threshold === null || metric.threshold === undefined ? null : Number(metric.threshold),
          violated: metric.violated === null || metric.violated === undefined ? null : Boolean(metric.violated),
          note: metric.note === undefined ? null : String(metric.note),
          explanation: "Metric explanation pending.",
        }));
        corrections = (payload.corrections ?? []).map((correction: Record<string, unknown>) => ({
          method: correction.method === "reweighting" ? "reweighting" : "resampling",
          attribute: String(correction.attribute),
          description: String(correction.description),
          rowsAffected: Number(correction.rows_affected ?? 0),
        }));
        correctedRows = payload.corrected_rows ?? input.rows;
        source = "microservice";
      } else {
        error = `Fairness engine /process returned ${response.status}; local fallback used.`;
        console.warn(`[auditry] ${error}`);
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Microservice unavailable; local fallback used.";
      console.warn(`[auditry] fairness engine /process was unreachable; using local fallback. ${error}`);
    }
  } else {
    console.info("[auditry] FAIRNESS_ENGINE_URL is not configured; using local metric processing.");
  }

  if (!metrics) {
    metrics = localMetrics(input.rows, input.protectedAttributes, input.outcomeColumn);
    corrections = input.protectedAttributes.map((attribute) => ({
      method: "reweighting",
      attribute,
      rowsAffected: input.rows.length,
      description:
        "Added a conceptual sample-weight recommendation for review. No original values are changed in local fallback mode.",
    }));
  }

  metrics = await explainMetrics(metrics);
  const violations = metrics.filter((metric) => metric.violated).length;
  const severity = severityFromViolations(violations);

  return {
    id: createReportId("data"),
    type: "pathB",
    filename: input.filename,
    rowCount: input.rows.length,
    protectedAttributes: input.protectedAttributes,
    outcomeColumn: input.outcomeColumn,
    metrics,
    corrections,
    correctedRows,
    severity,
    createdAt: new Date().toISOString(),
    summary:
      severity === "critical"
        ? "The dataset contains multiple fairness metrics outside accepted review thresholds."
        : severity === "monitor"
          ? "One fairness metric crossed a review threshold and should be investigated."
          : "No selected metric crossed the configured review thresholds.",
    source,
    error,
  };
}
