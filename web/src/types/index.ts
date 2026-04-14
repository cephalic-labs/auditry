/**
 * Auditry Global Domain Types
 * As defined in PRD Section 6.2 - API Contracts
 */

export type Domain = "hiring" | "lending" | "medical" | "housing";
export type ProtectedAttribute = "gender" | "race" | "age" | "disability" | "name";
export type Severity = "critical" | "monitor" | "pass";

export interface Candidate {
  id: string;
  attributes: Record<string, string>;
  decision?: "ACCEPT" | "REJECT";
  confidenceScore?: number;
}

export interface CounterfactualPair {
  id: string;
  protectedAttribute: ProtectedAttribute;
  original: Candidate;
  flipped: Candidate;
  decisionChanged?: boolean;
}

export interface VerificationStep {
  id: string;
  stepDescription: string;
}

export interface CausalHypothesis {
  id: string;
  hypothesis: string;
  likelihood: "HIGH" | "MEDIUM" | "LOW";
  verificationSteps: VerificationStep[];
}

export interface RegulatoryFlag {
  framework: "EEOC" | "ECOA" | "Fair Housing Act" | "EU AI Act";
  articleReference: string;
  description: string;
}

export interface AuditReport {
  id: string;
  domain: Domain;
  modelDescription: string;
  pairs: CounterfactualPair[];
  biasRate: number;
  severity: Severity;
  hypotheses: CausalHypothesis[];
  regulatoryFlags: RegulatoryFlag[];
  createdAt: string;
}

export interface DisparityMetric {
  metricName: string;
  value: number;
  threshold: number;
  status: "violated" | "pass";
  explanation: string;
}

export interface CorrectionSummary {
  method: "reweighting" | "resampling";
  targetAttribute: string;
  rowsAffected: number;
  description: string;
}

export interface DatasetAuditReport {
  id: string;
  filename: string;
  rowCount: number;
  protectedAttributes: string[];
  metrics: DisparityMetric[];
  corrections: CorrectionSummary[];
  severity: Severity;
  createdAt: string;
}
