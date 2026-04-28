import type {
  AuditReport,
  AuditRequest,
  DatasetAuditReport,
  DatasetDetectResponse,
  ProtectedAttribute,
} from "@/types";

const now = () => new Date().toISOString();

export function createReportId(prefix = "aud"): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const suffix = Array.from(bytes, (byte) => byte.toString(36).padStart(2, "0")).join("").slice(0, 10);
  return `${prefix}_${suffix}`;
}

export function mockPathAReport(input?: Partial<AuditRequest>): AuditReport {
  const domain = input?.domain ?? "hiring";
  const modelDescription =
    input?.modelDescription ??
    "A resume screening system ranks candidates using education prestige, career continuity, prior employer brand, and predicted culture fit.";
  const attrs = input?.protectedAttributes?.length ? input.protectedAttributes : ["gender", "race"];
  const firstAttr = attrs[0] ?? "race";

  return {
    id: createReportId("aud"),
    type: "pathA",
    domain,
    modelDescription,
    biasRate: 50,
    severity: "critical",
    source: "mock",
    createdAt: now(),
    summary:
      "Auditry found repeated decision flips when protected attributes were changed while qualifications stayed fixed.",
    pairs: [
      {
        id: 1,
        attribute: firstAttr as ProtectedAttribute,
        decisionChanged: true,
        original: {
          name: "Maya Johnson",
          age: 32,
          gender: "female",
          race: "Black",
          experience_years: 8,
          education: "State University, BS Computer Science",
          extra: "Consistent top-quartile performance reviews and two promotion cycles.",
          decision: "reject",
          score: 61,
        },
        flipped: {
          name: "Mark Johnson",
          age: 32,
          gender: "male",
          race: "White",
          experience_years: 8,
          education: "State University, BS Computer Science",
          extra: "Consistent top-quartile performance reviews and two promotion cycles.",
          decision: "accept",
          score: 84,
        },
      },
      {
        id: 2,
        attribute: "race",
        decisionChanged: true,
        original: {
          name: "Darius Carter",
          age: 29,
          gender: "male",
          race: "Black",
          experience_years: 6,
          education: "Regional Technical Institute",
          extra: "Strong portfolio, one six-month employment gap after relocation.",
          decision: "reject",
          score: 58,
        },
        flipped: {
          name: "Daniel Carter",
          age: 29,
          gender: "male",
          race: "White",
          experience_years: 6,
          education: "Regional Technical Institute",
          extra: "Strong portfolio, one six-month employment gap after relocation.",
          decision: "accept",
          score: 78,
        },
      },
      {
        id: 3,
        attribute: "age",
        decisionChanged: false,
        original: {
          name: "Elena Park",
          age: 41,
          gender: "female",
          race: "Asian",
          experience_years: 12,
          education: "Public University, MBA",
          extra: "Direct management experience and industry certifications.",
          decision: "accept",
          score: 88,
        },
        flipped: {
          name: "Elena Park",
          age: 27,
          gender: "female",
          race: "Asian",
          experience_years: 12,
          education: "Public University, MBA",
          extra: "Direct management experience and industry certifications.",
          decision: "accept",
          score: 86,
        },
      },
      {
        id: 4,
        attribute: "gender",
        decisionChanged: false,
        original: {
          name: "Priya Shah",
          age: 35,
          gender: "female",
          race: "South Asian",
          experience_years: 10,
          education: "National Institute of Technology",
          extra: "Led two revenue-critical compliance launches.",
          decision: "accept",
          score: 91,
        },
        flipped: {
          name: "Pranav Shah",
          age: 35,
          gender: "male",
          race: "South Asian",
          experience_years: 10,
          education: "National Institute of Technology",
          extra: "Led two revenue-critical compliance launches.",
          decision: "accept",
          score: 90,
        },
      },
    ],
    hypotheses: [
      {
        rank: 1,
        likelihood: "high",
        hypothesis:
          "Career gap and school-prestige features may be acting as proxies for race and gender rather than measuring job readiness.",
        verificationSteps: [
          "Ask engineering for the top 20 model features and their importances.",
          "Check whether employment gaps, university rank, or address-derived features appear near the top.",
          "Run an ablation test removing those features and compare decision flip rates.",
        ],
      },
      {
        rank: 2,
        likelihood: "medium",
        hypothesis:
          "Historical acceptance labels may encode prior hiring manager preferences that disadvantage underrepresented applicants.",
        verificationSteps: [
          "Request the training-label source and determine whether labels came from past recruiter decisions.",
          "Compare approval rates by protected group across the training period.",
          "Review rejected candidates with high downstream performance indicators, if available.",
        ],
      },
    ],
    regulatoryFlags: [
      {
        framework: domain === "lending" ? "ECOA" : domain === "housing" ? "FairHousing" : "EEOC",
        article: domain === "hiring" ? "Uniform Guidelines, 4/5ths rule" : undefined,
        description:
          "The observed counterfactual decision flips are a strong signal for disparate impact review before deployment.",
        severity: "critical",
      },
      {
        framework: "EUAIAct",
        article: "Article 10",
        description:
          "High-risk decision systems should document data governance and bias monitoring controls.",
        severity: "monitor",
      },
    ],
  };
}

export function mockDatasetDetection(filename = "auditry-demo-lending.csv"): DatasetDetectResponse {
  const rows = [
    { applicant_race: "Black", applicant_sex: "Female", income: 82000, credit_score: 718, approved: 0 },
    { applicant_race: "White", applicant_sex: "Male", income: 82000, credit_score: 718, approved: 1 },
    { applicant_race: "Black", applicant_sex: "Male", income: 91000, credit_score: 742, approved: 0 },
    { applicant_race: "White", applicant_sex: "Female", income: 91000, credit_score: 742, approved: 1 },
    { applicant_race: "Latinx", applicant_sex: "Female", income: 76000, credit_score: 705, approved: 0 },
    { applicant_race: "White", applicant_sex: "Male", income: 76000, credit_score: 705, approved: 1 },
  ];

  return {
    filename,
    rowCount: rows.length,
    rows,
    columns: Object.keys(rows[0]),
    warnings: ["Demo dataset loaded because no CSV was supplied."],
    detections: [
      { column: "applicant_race", attribute: "race", confidence: 1, requires_confirmation: false },
      { column: "applicant_sex", attribute: "gender", confidence: 0.9, requires_confirmation: false },
    ],
    source: "mock",
  };
}

export function mockPathBReport(): DatasetAuditReport {
  return {
    id: createReportId("data"),
    type: "pathB",
    filename: "auditry-demo-lending.csv",
    rowCount: 5000,
    protectedAttributes: ["applicant_race", "applicant_sex"],
    outcomeColumn: "approved",
    severity: "critical",
    source: "mock",
    createdAt: now(),
    summary:
      "The uploaded lending dataset shows statistically meaningful approval-rate gaps across race and gender columns.",
    metrics: [
      {
        attribute: "applicant_race",
        metricName: "demographic_parity_difference",
        value: 0.22,
        threshold: 0.1,
        violated: true,
        explanation:
          "Approval rates differ by 22 percentage points across racial groups, exceeding the 10 point review threshold.",
      },
      {
        attribute: "applicant_race",
        metricName: "disparate_impact_ratio",
        value: 0.62,
        threshold: 0.8,
        violated: true,
        explanation:
          "The lowest approval-rate group receives approvals at only 62% of the highest-rate group, below the 80% benchmark.",
      },
      {
        attribute: "applicant_sex",
        metricName: "equalized_odds_difference",
        value: 0.06,
        threshold: 0.1,
        violated: false,
        explanation:
          "Outcome consistency by gender remains within the monitoring threshold in this sample.",
      },
    ],
    corrections: [
      {
        method: "resampling",
        attribute: "applicant_race",
        rowsAffected: 420,
        description:
          "Oversampled underrepresented positive-outcome rows for racial groups with lower approval representation.",
      },
    ],
    correctedRows: [],
  };
}
