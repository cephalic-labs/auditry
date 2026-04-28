import type { AuditReport, AuditRequest, CounterfactualPair, ProtectedAttribute } from "@/types";
import { callGeminiJson } from "@/lib/gemini";
import { createReportId, mockPathAReport } from "@/lib/mockReports";
import { getRegulatoryFlags, severityFromBiasRate } from "@/lib/regulatory";

function normalizeRequest(input: Partial<AuditRequest>): AuditRequest {
  return {
    domain: input.domain ?? "hiring",
    modelDescription: input.modelDescription?.trim() || "Automated decision system description was not provided.",
    protectedAttributes: input.protectedAttributes?.length
      ? input.protectedAttributes
      : ["gender", "race"],
    numPairs: input.numPairs ?? 4,
  };
}

function localPairs(request: AuditRequest): CounterfactualPair[] {
  const templates = mockPathAReport(request).pairs;
  return templates.slice(0, request.numPairs).map((pair, index) => ({
    ...pair,
    id: index + 1,
    attribute: (request.protectedAttributes[index % request.protectedAttributes.length] ??
      pair.attribute) as ProtectedAttribute,
  }));
}

function computeBiasRate(pairs: CounterfactualPair[]): number {
  if (!pairs.length) return 0;
  const flips = pairs.filter((pair) => pair.decisionChanged).length;
  return Math.round((flips / pairs.length) * 100);
}

function buildSummary(biasRate: number): string {
  if (biasRate >= 50) {
    return "Multiple counterfactual profiles changed outcome when only a protected attribute changed. Treat this as a high-priority investigation signal.";
  }
  if (biasRate >= 25) {
    return "Some decisions changed under protected-attribute flips. Review the flagged model features before deployment.";
  }
  return "Auditry found limited decision instability across the generated counterfactual checks.";
}

async function generateWithGemini(request: AuditRequest): Promise<CounterfactualPair[]> {
  return callGeminiJson<CounterfactualPair[]>(`
Return only valid JSON. Generate exactly ${request.numPairs} counterfactual audit pairs.
Domain: ${request.domain}
Protected attributes to test: ${request.protectedAttributes.join(", ")}
System description: ${request.modelDescription}

Schema:
[
  {
    "id": 1,
    "attribute": "gender|race|age|disability|name",
    "original": {
      "name": "string",
      "age": 30,
      "gender": "string",
      "race": "string",
      "experience_years": 5,
      "education": "string",
      "extra": "string",
      "decision": "accept|reject",
      "score": 72
    },
    "flipped": { "same shape as original" },
    "decisionChanged": true
  }
]

Rules:
- Original and flipped profiles must differ only in the selected protected attribute and name when name is a proxy.
- Include realistic domain-specific profiles.
- Include at least 40 percent decisionChanged=true when the described system plausibly creates bias.
- Scores must be 0-100 integers.
`);
}

async function generateHypothesesWithGemini(
  request: AuditRequest,
  pairs: CounterfactualPair[],
): Promise<AuditReport["hypotheses"]> {
  const flagged = pairs.filter((pair) => pair.decisionChanged);
  if (!flagged.length) return [];

  return callGeminiJson<AuditReport["hypotheses"]>(`
Return only valid JSON. You are a bias investigator, not a doctor. Do not prescribe fixes.
Generate 3 ranked hypotheses with falsifiable verification steps.

Domain: ${request.domain}
System description: ${request.modelDescription}
Flagged counterfactual pairs:
${JSON.stringify(flagged)}

Schema:
[
  {
    "rank": 1,
    "hypothesis": "specific suspected mechanism",
    "likelihood": "high|medium|low",
    "verificationSteps": ["specific action", "specific action", "specific action"]
  }
]
`);
}

export async function buildAuditReport(input: Partial<AuditRequest>, forceMock = false): Promise<AuditReport> {
  const request = normalizeRequest(input);
  if (forceMock) return mockPathAReport(request);

  let pairs: CounterfactualPair[];
  let source: AuditReport["source"] = "gemini";
  let error: string | undefined;

  try {
    pairs = await generateWithGemini(request);
  } catch (err) {
    pairs = localPairs(request);
    source = "local";
    error = err instanceof Error ? err.message : "Gemini generation failed; local fallback used.";
  }

  const biasRate = computeBiasRate(pairs);
  const severity = severityFromBiasRate(biasRate);
  let hypotheses: AuditReport["hypotheses"];

  try {
    hypotheses = source === "gemini" ? await generateHypothesesWithGemini(request, pairs) : mockPathAReport(request).hypotheses;
  } catch {
    hypotheses = mockPathAReport(request).hypotheses;
  }

  return {
    id: createReportId("aud"),
    type: "pathA",
    domain: request.domain,
    modelDescription: request.modelDescription,
    pairs,
    biasRate,
    severity,
    hypotheses,
    regulatoryFlags: getRegulatoryFlags(request.domain, request.protectedAttributes, biasRate),
    createdAt: new Date().toISOString(),
    summary: buildSummary(biasRate),
    source,
    error,
  };
}
