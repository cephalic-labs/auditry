export type Domain = "hiring" | "lending" | "medical" | "housing";
export type ProtectedAttribute = "gender" | "race" | "age" | "disability" | "name";
export type Decision = "accept" | "reject";
export type Severity = "critical" | "monitor" | "pass";
export type ReportType = "pathA" | "pathB";

export interface Candidate {
  name: string;
  age: number;
  gender: string;
  race: string;
  experience_years: number;
  education: string;
  extra: string;
  decision: Decision;
  score: number;
}

export interface CounterfactualPair {
  id: number;
  attribute: ProtectedAttribute;
  original: Candidate;
  flipped: Candidate;
  decisionChanged: boolean;
}

export interface CausalHypothesis {
  rank: number;
  hypothesis: string;
  verificationSteps: string[];
  likelihood: "high" | "medium" | "low";
}

export interface RegulatoryFlag {
  framework: "EEOC" | "ECOA" | "FairHousing" | "EUAIAct";
  article?: string;
  description: string;
  severity: Severity;
}

export interface AuditRequest {
  domain: Domain;
  modelDescription: string;
  protectedAttributes: ProtectedAttribute[];
  numPairs: 4 | 6 | 8;
}

export interface AuditReport {
  id: string;
  type: "pathA";
  domain: Domain;
  modelDescription: string;
  pairs: CounterfactualPair[];
  biasRate: number;
  severity: Severity;
  hypotheses: CausalHypothesis[];
  regulatoryFlags: RegulatoryFlag[];
  createdAt: string;
  summary: string;
  error?: string;
  source: "gemini" | "mock" | "local";
}

export interface DisparityMetric {
  attribute: string;
  metricName: string;
  value: number | null;
  threshold: number | null;
  violated: boolean | null;
  explanation: string;
  note?: string | null;
}

export interface CorrectionSummary {
  method: "reweighting" | "resampling";
  attribute: string;
  description: string;
  rowsAffected: number;
}

export interface DatasetDetection {
  column: string;
  attribute: string;
  confidence: number;
  requires_confirmation: boolean;
}

export interface DatasetDetectResponse {
  filename: string;
  rowCount: number;
  rows: Record<string, unknown>[];
  columns: string[];
  warnings: string[];
  detections: DatasetDetection[];
  source: "microservice" | "local" | "mock";
}

export interface DatasetProcessRequest {
  filename: string;
  rows: Record<string, unknown>[];
  protectedAttributes: string[];
  outcomeColumn: string;
  domain?: Domain;
}

export interface DatasetAuditReport {
  id: string;
  type: "pathB";
  filename: string;
  rowCount: number;
  protectedAttributes: string[];
  outcomeColumn: string;
  metrics: DisparityMetric[];
  corrections: CorrectionSummary[];
  correctedRows: Record<string, unknown>[];
  severity: Severity;
  createdAt: string;
  summary: string;
  source: "microservice" | "mock" | "local";
  error?: string;
}

export type AuditryReport = AuditReport | DatasetAuditReport;
