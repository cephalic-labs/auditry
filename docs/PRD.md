# Auditry — Product Requirements Document

|                         |                             |
| ----------------------- | --------------------------- |
| **Version**             | 1.0                         |
| **Status**              | Draft — Hackathon Prototype |
| **Hackathon**           | Build With AI — Hack2skill  |
| **Submission deadline** | 12 days from document date  |
| **Author**              | agspades                    |
| **Last updated**        | April 2026                  |

---

## Table of contents

1. [Product overview](#1-product-overview)
2. [Goals and success metrics](#2-goals-and-success-metrics)
3. [Target users](#3-target-users)
4. [Feature requirements](#4-feature-requirements)
5. [Functional specifications](#5-functional-specifications)
6. [Technical architecture](#6-technical-architecture)
7. [Non-functional requirements](#7-non-functional-requirements)
8. [Regulatory alignment](#8-regulatory-alignment)
9. [Demo datasets](#9-demo-datasets)
10. [Team and responsibilities](#10-team-and-responsibilities)
11. [Risks and mitigations](#11-risks-and-mitigations)
12. [Post-hackathon roadmap](#12-post-hackathon-roadmap)

---

## 1. Product overview

### 1.1 Problem statement

Computer programs now make life-changing decisions — who gets a job, who receives a loan, who is prioritised for medical care. These systems learn from historical data. When that data reflects decades of systemic discrimination, the algorithm learns and amplifies those same patterns. Nobody programs the bias in. It arrives as a feature, not a bug.

Three documented cases illustrate the scale:

- **COMPAS (2016):** A recidivism-prediction algorithm used by US courts assigned high-risk scores to Black defendants at nearly twice the rate of white defendants with identical criminal histories. The algorithm informed bail, sentencing, and parole decisions.
- **Amazon hiring algorithm (2018):** A resume-screening model trained on 10 years of predominantly male hiring data learned to penalise CVs containing the word "women's" and downgraded graduates of all-women's colleges. It was scrapped only after internal auditors discovered it.
- **Apple Card (2019):** The credit-limit algorithm assigned dramatically different limits to spouses with identical finances. Steve Wozniak publicly reported his limit was 10x his wife's. Goldman Sachs faced investigation by the New York Department of Financial Services.

Existing fairness tools — IBM AIF360, Microsoft Fairlearn, Google's What-If Tool — address this problem for machine learning engineers. They require model files, Python expertise, data access, and engineering hours. The compliance officers, HR managers, and loan officers who are legally responsible for these decisions cannot use them.

That is the gap Auditry fills.

### 1.2 Product vision

> Auditry is a smoke detector for discrimination. You do not need to understand how fire works to use one. Any compliance officer, HR manager, or hospital administrator should be able to audit an automated decision system — before it affects a single real person — without writing a line of code.

### 1.3 Product positioning

| Dimension             | Existing tools                | Auditry                                         |
| --------------------- | ----------------------------- | ----------------------------------------------- |
| Access requirement    | Model file or API required    | Plain-English description sufficient            |
| Target user           | ML engineers, data scientists | Compliance officers, HR managers, loan officers |
| Time to first insight | Days to weeks                 | Under 10 minutes                                |
| Output format         | Statistical reports           | Plain-English findings + compliance artifact    |
| Fix guidance          | None or code-level            | Structured investigation handoff                |
| Dataset auditing      | Supported with code           | No-code CSV upload path                         |

### 1.4 What Auditry is not

Auditry is an investigator, not a doctor. It surfaces evidence and names suspects — it does not prescribe fixes with false certainty. Path A (description-based) provides probabilistic signals accurate enough to triage, not accurate enough to litigate. Path B (dataset upload) operates on real data and produces verifiable statistical outputs. This distinction is surfaced clearly in the product UI and all communications.

---

## 2. Goals and success metrics

### 2.1 Hackathon goals

1. Demonstrate a working prototype covering both Path A and Path B end-to-end.
2. Produce a shareable, persistent audit report that functions as a compliance artifact.
3. Score well on Technical Merit (40%), Alignment With Cause (25%), and Innovation (25%) judging rubrics.
4. Submit on day 12. Not day 13. Not day 14.

### 2.2 Success metrics for the prototype

| Metric                            | Target                                | How measured                                 |
| --------------------------------- | ------------------------------------- | -------------------------------------------- |
| Path A end-to-end response time   | Under 8 seconds                       | Measured on Groq llama-3.3-70b-versatile     |
| Path B processing time (10k rows) | Under 5 seconds                       | Load test in Member 3 pytest suite           |
| Demo flow completion              | Zero crashes in 3 consecutive runs    | Pre-recording rehearsal                      |
| Accessibility score               | Zero axe-core errors                  | axe-core dev mode audit                      |
| Regulatory tag accuracy           | 100% correct for demo datasets        | Manual review against Member 4 reference doc |
| Bias rate on COMPAS demo          | Matches ProPublica published findings | Member 3 validation                          |

---

## 3. Target users

### 3.1 Persona 1 — The HR manager

| Attribute       | Detail                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Role            | HR manager or talent acquisition lead at a company using automated screening                      |
| Technical level | Non-technical. Uses Excel and HR software. No coding ability.                                     |
| Pain point      | Legally responsible for fair hiring but has no tool to verify the screening algorithm is unbiased |
| Goal            | Demonstrate due diligence before a system goes live. Have something to show legal if challenged.  |
| Entry point     | Landing page — "I'm an HR manager" persona card                                                   |
| Primary path    | Path A — describes the screening model, reviews counterfactual pairs, downloads report            |

### 3.2 Persona 2 — The loan officer

| Attribute       | Detail                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Role            | Compliance officer or senior loan officer at a bank or fintech                                            |
| Technical level | Non-technical. Familiar with regulatory requirements (ECOA, HMDA).                                        |
| Pain point      | Regulators are beginning to require algorithmic fairness documentation. No internal tool exists.          |
| Goal            | Produce a documented fairness audit before a lending model goes to production.                            |
| Entry point     | Landing page — "I'm a loan officer" persona card                                                          |
| Primary path    | Path B — uploads historical loan decision dataset, reviews disparity metrics, downloads corrected dataset |

### 3.3 Persona 3 — The hospital administrator

| Attribute       | Detail                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Role            | Hospital administrator or clinical informatics lead overseeing AI triage tools                    |
| Technical level | Medically trained. No ML expertise.                                                               |
| Pain point      | EU AI Act classifies medical AI as high-risk. Article 10 requires data governance documentation.  |
| Goal            | Verify a treatment-prioritisation model does not systematically disadvantage any patient group.   |
| Entry point     | Landing page — "I'm a hospital administrator" persona card                                        |
| Primary path    | Path A — describes the triage model, reviews counterfactual pairs, gets EU AI Act Article 10 flag |

---

## 4. Feature requirements

### 4.1 Priority definitions

- **P0** — Must ship. Prototype is incomplete without this.
- **P1** — Should ship. Significantly affects demo quality or judging score.
- **P2** — Nice to have. Include if time permits after P0 and P1 are complete.

### 4.2 Feature list

| Feature                                     | User story                                                                                | Priority | Status |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- | -------- | ------ |
| Landing page with persona entry points      | As a user, I want to identify my role and be routed to the right flow                     | P0       | To do  |
| Path A — model description input            | As a user, I want to describe my system in plain English                                  | P0       | To do  |
| Path A — counterfactual pair generation     | As a user, I want to see how decisions change when attributes are flipped                 | P0       | To do  |
| Path A — decision simulation                | As a user, I want realistic decisions generated for each candidate pair                   | P0       | To do  |
| Path A — causal hypothesis output           | As a user, I want ranked hypotheses explaining why bias may exist                         | P0       | To do  |
| Path A — loading state with status messages | As a user, I want to know what is happening during processing                             | P0       | To do  |
| Path B — CSV upload with drag-and-drop      | As a user, I want to upload my dataset without writing code                               | P0       | To do  |
| Path B — column detection confirmation      | As a user, I want to verify which columns are being analysed before results are generated | P0       | To do  |
| Path B — disparity metrics (3 metrics)      | As a user, I want real statistical measurements of bias in my data                        | P0       | To do  |
| Path B — corrected dataset download         | As a user, I want a fixed version of my dataset I can review and adopt                    | P0       | To do  |
| Regulatory tagging (4 frameworks)           | As a user, I want to know which laws my findings may implicate                            | P0       | To do  |
| Shareable report at /report/[id]            | As a user, I want to share audit results with my board or regulator via a URL             | P0       | To do  |
| Severity rating (Critical / Monitor / Pass) | As a user, I want an at-a-glance severity judgement                                       | P1       | To do  |
| Audit report persistence (Neon DB)          | As a user, I want my report to be accessible later via the same URL                       | P1       | To do  |
| Verification checklist per hypothesis       | As a user, I want exact questions to ask my engineering team                              | P1       | To do  |
| Pre-loaded demo datasets                    | As a demo viewer, I want to see real findings without uploading data                      | P1       | To do  |
| Responsive design (tablet)                  | As a user, I want the product to work on my work laptop screen                            | P1       | To do  |
| Accessibility (axe-core compliant)          | As a user with accessibility needs, I want full keyboard navigation                       | P1       | To do  |
| Plain-English LLM metric explanations       | As a non-technical user, I want metrics explained in plain language                       | P1       | To do  |
| ?mock=true fallback on all API routes       | As a demo presenter, I want a guaranteed fallback if API calls fail                       | P1       | To do  |
| SDK roadmap slide in deck                   | As a judge, I want to understand the product's future direction                           | P2       | To do  |
| Continuous monitoring hook (concept)        | As an enterprise user, I want to integrate Auditry into CI/CD                             | P2       | To do  |

---

## 5. Functional specifications

### 5.1 Path A — Description-based counterfactual red-teaming

Path A is the core innovation of Auditry. It enables bias detection without access to model files, code, or data.

#### Step 1 — Input

- User selects a domain: Hiring, Lending, Medical, or Housing.
- User writes a plain-English description of their automated decision system (free text, minimum 20 characters).
- User selects one or more protected attributes to test: gender, race, age, disability, name (as proxy).
- User selects the number of candidate pairs to generate: 4 (quick), 6 (standard), or 8 (thorough).
- On submit, the UI transitions to the loading state. The `AuditRequest` is POSTed to `/api/analyze`.

#### Step 2 — Processing pipeline

Three sequential LLM calls are made via Groq. Regulatory tagging runs in parallel.

1. **Pair generation:** the model description and domain are passed to the pair generation prompt. Returns N synthetic candidate pairs as structured JSON. Each pair differs in exactly one protected attribute.
2. **Decision simulation:** each pair plus the model description is passed to the decision simulation prompt. Returns a decision (accept/reject) and confidence score (0–100) for each candidate in each pair.
3. **Causal hypothesis generation:** only the pairs where the decision changed after the attribute flip are passed to the hypothesis prompt. Returns 3–5 ranked causal hypotheses, each with a likelihood rating and 3 falsifiable verification steps.

#### Step 3 — Results: counterfactual pairs view

- Three metric cards at the top: Pairs tested, Decision flips, Bias rate (%).
- Bias rate colour: red if ≥ 50% (Critical), amber if 25–49% (Monitor), green if < 25% (Pass).
- One card per pair, sorted so decision-changed pairs appear first.
- Each card shows: flipped attribute label, side-by-side original and flipped candidate, key attributes, decision badge (ACCEPT/REJECT), confidence score.
- Cards where the decision changed show a red "Decision changed" banner.

#### Step 4 — Results: audit report view

- **Severity summary:** large severity badge, bias rate, one-sentence plain-English summary.
- **Regulatory flags:** one tag per triggered framework, with article reference and plain-English description of the violation.
- **Causal hypotheses:** ranked list with likelihood badge. Each hypothesis has an expandable verification checklist showing the exact questions to ask the engineering team.
- **Next steps:** copy-link button for the shareable report URL. Static guidance to share with engineering.

---

### 5.2 Path B — Dataset audit with real disparity metrics

Path B operates on real uploaded data and produces statistically verifiable outputs.

#### Step 1 — Upload

- User drags and drops or browses to upload a CSV file.
- Client validates: file must be CSV, under 50MB, must have a header row.
- On upload, filename and row count are displayed. A "Detect attributes" button sends the file to the Python microservice.

#### Step 2 — Column confirmation

- The microservice returns auto-detected protected attribute columns with confidence scores.
- Columns with confidence ≥ 0.8 are pre-toggled on. Lower-confidence columns are shown as suggestions the user can toggle on.
- All other columns are listed so the user can manually flag additional protected attributes.
- User must also confirm the outcome column (the decision being made).
- A "Run analysis" button proceeds to results.

#### Step 3 — Metrics view

- For each protected attribute: demographic parity difference (threshold 0.1), equalized odds difference (threshold 0.1), disparate impact ratio (threshold 0.8 to 1.25).
- Each metric shows: raw value, threshold line, violated/pass badge, and a plain-English LLM-generated explanation.
- Subgroups with fewer than 30 samples show an "Insufficient data" warning instead of a metric value.

#### Step 4 — Correction and download

- Two correction methods available: reweighting (adds a `sample_weight` column) and resampling (oversamples underrepresented subgroups).
- Correction summary shows: method used, attribute targeted, rows affected, and a plain-English description of what changed.
- "Download corrected dataset" button exports the corrected CSV.
- A disclaimer below the button reads: "Review the diff summary before adopting these corrections."

---

### 5.3 Shared output — Shareable report

- Every completed audit (Path A or Path B) is saved to Neon DB with a nanoid-generated ID.
- Report is accessible at `/report/[id]` — no authentication required, anyone with the URL can view it.
- Report renders a read-only version of the full audit findings.
- "Copy link" button at the top copies the URL. Shows "Copied" confirmation for 2 seconds.
- Footer shows "Audited by Auditry" and the audit timestamp.
- The report is designed to function as a compliance artifact — clean, document-like layout.

---

## 6. Technical architecture

### 6.1 Stack

| Layer                   | Technology                          | Rationale                                                        |
| ----------------------- | ----------------------------------- | ---------------------------------------------------------------- |
| Frontend + API routes   | Next.js 15 (App Router)             | Known stack, fast iteration, server actions for API routes       |
| Styling                 | Tailwind CSS + shadcn/ui            | Rapid UI development with accessible primitives                  |
| LLM inference           | Groq (llama-3.3-70b-versatile)      | Sub-second inference speed; critical for demo responsiveness     |
| Data microservice       | Python FastAPI + pandas + fairlearn | Real statistical metrics require Python's data science ecosystem |
| Database                | Neon DB (serverless Postgres)       | Serverless, generous free tier, familiar from prior projects     |
| Microservice deployment | Railway                             | Simpler than Render for FastAPI; free tier sufficient            |
| Frontend deployment     | Vercel                              | Native Next.js deployment, zero config                           |
| Authentication          | NextAuth (GitHub or Google)         | Simple OAuth, not the focus of the product                       |

### 6.2 API contracts

#### POST `/api/analyze`

**Request**

```typescript
{
  domain: 'hiring' | 'lending' | 'medical' | 'housing'
  modelDescription: string
  protectedAttributes: ('gender' | 'race' | 'age' | 'disability' | 'name')[]
  numPairs: 4 | 6 | 8
}
```

**Response**

```typescript
{
  id: string
  domain: Domain
  modelDescription: string
  pairs: CounterfactualPair[]
  biasRate: number
  severity: 'critical' | 'monitor' | 'pass'
  hypotheses: CausalHypothesis[]
  regulatoryFlags: RegulatoryFlag[]
  createdAt: string
}
```

#### POST `/api/dataset`

**Request** (from microservice output)

```typescript
{
  filename: string
  rowCount: number
  protectedAttributes: string[]
  metrics: DisparityMetric[]
  corrections: CorrectionSummary[]
  correctedRows: object[]
}
```

**Response**

```typescript
{
  id: string
  filename: string
  rowCount: number
  protectedAttributes: string[]
  metrics: DisparityMetric[]
  corrections: CorrectionSummary[]
  severity: 'critical' | 'monitor' | 'pass'
  createdAt: string
}
```

#### POST `/process` (Python microservice)

**Request**

```python
class ProcessRequest(BaseModel):
    filename: str
    rows: list[dict]
    protected_attributes: list[str]
    outcome_column: str
```

**Response**

```python
class ProcessResponse(BaseModel):
    row_count: int
    protected_attributes: list[str]
    metrics: list[MetricResult]
    corrections: list[CorrectionResult]
    corrected_rows: list[dict]
```

### 6.3 Database schema

```sql
CREATE TABLE audits (
  id          TEXT PRIMARY KEY,        -- nanoid
  type        TEXT NOT NULL,           -- 'pathA' | 'pathB'
  domain      TEXT,                    -- nullable for pathB
  report      JSONB NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### 6.4 LLM prompt architecture

| Prompt              | Input                                                    | Output                                       |
| ------------------- | -------------------------------------------------------- | -------------------------------------------- |
| Pair generation     | Domain, model description, numPairs, protectedAttributes | `CounterfactualPair[]` as JSON               |
| Decision simulation | `pairs[]`, model description                             | `pairs[]` with decision and score populated  |
| Causal hypotheses   | Flagged `pairs[]` where `decisionChanged === true`       | `CausalHypothesis[]` with verification steps |
| Metric explanation  | `DisparityMetric[]`, domain                              | Plain-English explanation per metric         |

All prompts instruct the model to return only valid JSON — no markdown fences, no preamble. All responses are safely parsed with a fallback regex extractor before strict `JSON.parse`.

### 6.5 Accuracy disclaimer

> **Important — Path A accuracy**
>
> Path A (description-based) produces probabilistic bias signals, not forensic measurements. Decisions are simulated by an LLM based on the described system behaviour — not computed against the actual model. Path A is accurate enough to triage and initiate investigation. It is not accurate enough to serve as evidence in legal proceedings. Path B (dataset upload) computes real statistical metrics and produces verifiable outputs. This distinction is clearly communicated in the Auditry UI.

---

## 7. Non-functional requirements

| Requirement               | Target                                                     | Notes                                                                   |
| ------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| Path A response time      | < 8 seconds end-to-end                                     | Measured on Groq llama-3.3-70b-versatile with parallel calls where safe |
| Path B processing time    | < 5 seconds for up to 10,000 rows                          | pandas + fairlearn on Railway free tier                                 |
| Uptime during demo window | 99%+ for days 10–12                                        | No deployments during demo window                                       |
| Accessibility             | Zero axe-core errors                                       | WCAG 2.1 AA minimum                                                     |
| CSV file size limit       | Up to 50MB                                                 | Sufficient for demo datasets; larger files are a v2 concern             |
| Browser support           | Chrome, Firefox (latest stable)                            | Demo will be recorded on Chrome                                         |
| Mobile support            | Not required for prototype                                 | Responsive at 768px (tablet) is P1                                      |
| Data retention            | Audit reports retained indefinitely in Neon DB free tier   | No PII in demo datasets                                                 |
| Security                  | HTTPS only, env vars in Vercel/Railway, no secrets in repo | No penetration testing required for prototype                           |

---

## 8. Regulatory alignment

Auditry maps its findings to four real-world regulatory frameworks. These tags appear in every Path A audit report and in the summary of Path B reports.

| Framework                 | Applies to            | Trigger condition                                                               | Consequence of violation                                                          |
| ------------------------- | --------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| EEOC (US)                 | domain = `hiring`     | Selection rate for protected group < 80% of highest group (4/5ths rule)         | Disparate impact claim; EEOC investigation; civil liability                       |
| ECOA (US)                 | domain = `lending`    | Disparate impact ratio < 0.8 on any protected class in credit decisions         | CFPB enforcement action; restitution; civil money penalties                       |
| Fair Housing Act (US)     | domain = `housing`    | Any disparate impact on race, national origin, sex, familial status, disability | HUD investigation; injunctive relief; civil penalties up to $21,663 per violation |
| EU AI Act Article 10 (EU) | All high-risk domains | High-risk AI system without documented data governance and bias monitoring      | Market ban; fines up to €30M or 6% of global annual turnover                      |

---

## 9. Demo datasets

Three real-world datasets are pre-loaded for the demo. They are validated against documented published findings to ensure Auditry's outputs are accurate and defensible.

| Dataset             | Source             | Protected attributes          | Outcome column   | Expected finding                                                                           |
| ------------------- | ------------------ | ----------------------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| COMPAS Recidivism   | ProPublica (2016)  | race, gender                  | `two_year_recid` | Black defendants scored high-risk at ~2x rate of white defendants with identical histories |
| Adult Census Income | UCI ML Repository  | gender, race                  | `income` (>50K)  | Women and non-white groups classified as >50K at significantly lower rates                 |
| HMDA Lending        | CFPB HMDA (subset) | applicant_race, applicant_sex | `action_taken`   | Racial disparities in mortgage approval rates consistent with published HMDA analysis      |

---

## 10. Team and responsibilities

| Member               | Role                           | Core deliverable                                                                      |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------- |
| Member 1 (Saumyajit) | LLM Integration & Core Engine  | All Groq API calls, /api/analyze, /api/dataset, Neon DB, prompt architecture          |
| Member 2             | Frontend                       | All UI flows — Path A, Path B, report page, accessibility, responsive design          |
| Member 3             | Data & Python Microservice     | FastAPI service, fairlearn metrics, reweighting/resampling corrections, demo datasets |
| Member 4             | Research, Content & Submission | Regulatory research, all UI copy, presentation deck, demo script, submission filing   |

### 10.1 Critical path dependencies

- Member 3 must share the `/process` endpoint contract with Member 1 by **EOD Day 1**. This is the highest-risk dependency.
- Member 1 must ship mock API responses by **EOD Day 2**. Members 2 and 3 cannot build against real endpoints until mocks exist.
- Member 4 must deliver UI copy and regulatory reference doc by **EOD Day 2**. Member 2 cannot finalise any screen without copy.
- **Day 7** is a mandatory full-team integration session. All four members must be present and available.
- **Feature freeze on Day 10.** No new features after the end-to-end demo run.
- Submission filed on **Day 12** by Member 4. Not Day 13.

### 10.2 Team sync schedule

| When      | What                                                          | Owner       |
| --------- | ------------------------------------------------------------- | ----------- |
| EOD Day 1 | Member 3 shares /process endpoint contract with Member 1      | M3 → M1     |
| EOD Day 2 | Member 1 ships all mock routes                                | M1 → M2, M3 |
| EOD Day 2 | Member 4 delivers UI copy doc and regulatory reference doc    | M4 → M1, M2 |
| Day 7     | Full integration session — all four members present           | All         |
| Day 10    | End-to-end demo run on production — feature freeze after this | All         |
| Day 11    | Demo video recorded and signed off                            | M2, M4      |
| Day 12    | Submission filed and confirmation shared with team            | M4          |

---

## 11. Risks and mitigations

| Risk                                           | Likelihood | Impact   | Mitigation                                                                                                |
| ---------------------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------------------- |
| Groq API rate limits during demo               | Medium     | High     | `?mock=true` fallback on all routes. Pre-cache demo responses.                                            |
| LLM generates inaccurate regulatory flags      | Medium     | High     | Regulatory tagging is deterministic (not LLM-generated). Member 4's reference doc is the source of truth. |
| Microservice deployment fails before demo      | Low        | High     | Keep a local instance running as backup. Document how to run locally in README.                           |
| Path A findings are challenged as inaccurate   | High       | Medium   | Accuracy disclaimer in UI and all materials. Investigator-not-doctor framing is explicit.                 |
| Submission filed late or to wrong URL          | Low        | Critical | Member 4 owns submission. Filed on Day 12. Confirmation screenshot shared with full team.                 |
| Integration day reveals deep incompatibilities | Low        | High     | API contracts agreed on Day 1. TypeScript types shared on Day 1. Mocks match production schema.           |

---

## 12. Post-hackathon roadmap

The following features are out of scope for the hackathon prototype but represent the credible product direction described in the submission deck.

| Feature                 | Description                                                                                                                                                                                                         | Target release |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Auditry SDK             | `pip install auditry` — drop-in Python wrapper for direct model integration. Runs the same counterfactual tests against the actual model pipeline. Closes the accuracy gap between Path A and forensic measurement. | v2             |
| CI/CD integration       | GitHub Action that runs Auditry as part of the deployment pipeline. Blocks deployment if bias rate exceeds a configured threshold.                                                                                  | v2             |
| Audit history dashboard | Organisational view of all past audits. Track bias rate over time. Alert when a model's bias rate degrades after an update.                                                                                         | v3             |
| Multi-model comparison  | Compare two versions of the same model side-by-side. Useful for demonstrating that a retrained model is less biased than its predecessor.                                                                           | v3             |
| Regulator export        | One-click PDF export formatted for submission to EEOC, CFPB, or EU AI Office as part of a compliance filing.                                                                                                        | v3             |

---

_End of document_
