import type { Domain, ProtectedAttribute, RegulatoryFlag, Severity } from "@/types";

export function severityFromBiasRate(biasRate: number): Severity {
  if (biasRate >= 50) return "critical";
  if (biasRate >= 25) return "monitor";
  return "pass";
}

export function severityFromViolations(violations: number): Severity {
  if (violations >= 2) return "critical";
  if (violations === 1) return "monitor";
  return "pass";
}

export function getRegulatoryFlags(
  domain: Domain,
  attributes: ProtectedAttribute[],
  biasRate: number,
): RegulatoryFlag[] {
  const severity = severityFromBiasRate(biasRate);
  const flags: RegulatoryFlag[] = [];

  if (domain === "hiring") {
    flags.push({
      framework: "EEOC",
      article: "Uniform Guidelines, 4/5ths rule",
      description:
        "Hiring systems with meaningful selection-rate gaps should be reviewed for disparate impact under EEOC guidance.",
      severity,
    });
  }

  if (domain === "lending") {
    flags.push({
      framework: "ECOA",
      article: "Regulation B",
      description:
        "Credit decisioning systems must be monitored for protected-class disparities and adverse-action explainability.",
      severity,
    });
  }

  if (domain === "housing") {
    flags.push({
      framework: "FairHousing",
      article: "Disparate Impact Standard",
      description:
        "Housing-related automated decisions with protected-class disparities can trigger Fair Housing Act review.",
      severity,
    });
  }

  if (domain === "medical" || attributes.length > 0) {
    flags.push({
      framework: "EUAIAct",
      article: "Article 10",
      description:
        "High-risk AI workflows should document representative training data, bias monitoring, and human oversight.",
      severity: domain === "medical" && severity === "pass" ? "monitor" : severity,
    });
  }

  return flags;
}
