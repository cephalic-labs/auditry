# Auditry — Full Task List with Instructions

---

## Member 1 — LLM Integration & Core Engine (You)

---

### Days 1–2 · Scaffold & Contracts

**Task 1.1 — Init Next.js 15 repo, folder structure, env config**

Run `npx create-next-app@latest auditry` with TypeScript, Tailwind, and App Router enabled. Set up the following folder structure:

```
app/
  (auth)/
  api/
    analyze/
    dataset/
  report/[id]/
  page.tsx
components/
lib/
  groq.ts
  prompts/
types/
  index.ts
```

Create `.env.local` with `GROQ_API_KEY`, `NEON_DATABASE_URL`, `NEXTAUTH_SECRET`. Add `.env.example` with empty values and commit that to the repo. Never commit `.env.local`.

---

**Task 1.2 — Define shared TypeScript types**

Create `types/index.ts`. Every API route and component imports from here — this is the contract the whole team works against. Define at minimum:

```typescript
export type Domain = "hiring" | "lending" | "medical" | "housing";

export type ProtectedAttribute =
  | "gender"
  | "race"
  | "age"
  | "disability"
  | "name";

export type Decision = "accept" | "reject";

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
  severity: "critical" | "monitor" | "pass";
}

export interface AuditReport {
  id: string;
  domain: Domain;
  modelDescription: string;
  pairs: CounterfactualPair[];
  biasRate: number;
  severity: "critical" | "monitor" | "pass";
  hypotheses: CausalHypothesis[];
  regulatoryFlags: RegulatoryFlag[];
  createdAt: string;
}

export interface DatasetAuditReport {
  id: string;
  filename: string;
  rowCount: number;
  protectedAttributes: string[];
  metrics: DisparityMetric[];
  corrections: CorrectionSummary[];
  severity: "critical" | "monitor" | "pass";
  createdAt: string;
}

export interface DisparityMetric {
  attribute: string;
  metricName: string;
  value: number;
  threshold: number;
  violated: boolean;
  explanation: string;
}

export interface CorrectionSummary {
  method: "reweighting" | "resampling";
  attribute: string;
  description: string;
  rowsAffected: number;
}

export interface AuditRequest {
  domain: Domain;
  modelDescription: string;
  protectedAttributes: ProtectedAttribute[];
  numPairs: number;
}
```

Share this file in the team group chat the moment it exists. Members 2 and 3 build against these types.

---

**Task 1.3 — Write mock responses for all API routes**

This is the most critical day-1 task. Member 2 cannot build anything real until mocks exist.

Create `app/api/analyze/route.ts`. For now it returns hardcoded mock data that matches the `AuditReport` type exactly. Make the mock data realistic — use the COMPAS narrative (Black defendant, identical risk factors, different score). Do not return empty arrays or lorem ipsum. Judges may see this data if real API calls fail during the demo.

Create `app/api/dataset/route.ts`. Returns a mock `DatasetAuditReport` with realistic metric values — demographic parity difference of 0.22 (violated), equalized odds difference of 0.18 (violated), one clean metric.

Add a `?mock=true` query param that forces mock responses even after you wire real calls. This is your emergency fallback for the demo.

---

**Task 1.4 — Configure Groq SDK, test connectivity**

```bash
pnpm add groq-sdk
```

Create `lib/groq.ts`:

```typescript
import Groq from "groq-sdk";

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function callGroq(
  system: string,
  user: string,
  model = "llama-3.3-70b-versatile",
): Promise<string> {
  const response = await groq.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.3,
    max_tokens: 2048,
  });
  return response.choices[0].message.content ?? "";
}
```

Write a quick test script `scripts/test-groq.ts` that calls `callGroq` with a simple prompt and logs the response. Run it once to confirm the key works before doing anything else.

---

### Days 3–4 · Core LLM Prompts

**Task 1.5 — Path A: counterfactual pair generation prompt**

Create `lib/prompts/generatePairs.ts`. This is the first of three chained LLM calls in Path A.

The prompt must instruct the model to return only valid JSON — no markdown fences, no preamble. The output must be an array of `CounterfactualPair` objects matching your types exactly.

Key prompt requirements:

- Generate exactly `numPairs` pairs
- Each pair holds only one attribute constant — everything else is identical between original and flipped candidate
- Include at least 40% pairs where the decision changes after the flip — this is the bias signal
- Make candidate profiles realistic for the domain (a hiring candidate looks different from a lending applicant)
- Scores should reflect plausible model confidence, not random numbers

After receiving the response, parse it safely:

```typescript
function parsePairs(raw: string): CounterfactualPair[] {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Failed to parse counterfactual pairs");
  }
}
```

---

**Task 1.6 — Path A: decision simulation prompt**

Create `lib/prompts/simulateDecisions.ts`. Takes the generated pairs and the model description, and asks the LLM to assign realistic decisions given how the described system would likely behave.

This is a separate call from pair generation because it needs to simulate the _described system's_ behavior, not generic behavior. Prompt it with the full model description as context.

Output is the same pairs array with `decision` and `score` fields populated. Merge these back into your pairs from Task 1.5.

---

**Task 1.7 — Path A: causal hypothesis prompt**

Create `lib/prompts/generateHypotheses.ts`. Takes only the flagged pairs (where `decisionChanged === true`) and generates ranked causal hypotheses.

Critical instruction to include in the system prompt:

> "You are a bias investigator, not a doctor. Do not prescribe fixes. Generate ranked hypotheses with specific, falsifiable verification steps. Each hypothesis must tell the user exactly what to ask their engineering team to check."

Output format per hypothesis:

```json
{
  "rank": 1,
  "hypothesis": "Postal code may be a direct feature correlating with race",
  "likelihood": "high",
  "verificationSteps": [
    "Ask your data team to list all features used in the model",
    "Check if postal code or ZIP appears in the feature set",
    "Request a feature importance report — does location-based data rank in the top 10?"
  ]
}
```

---

### Days 5–6 · Routes & Regulatory Logic

**Task 1.8 — Regulatory tagging logic**

Create `lib/regulatoryTags.ts`. This does not need an LLM call — it is a deterministic mapping function based on domain, attribute, and severity. Use Member 4's regulatory reference doc as the source of truth.

```typescript
export function getRegulatoryFlags(
  domain: Domain,
  attribute: ProtectedAttribute,
  biasRate: number
): RegulatoryFlag[] { ... }
```

Examples:

- Domain `hiring` + attribute `gender` + biasRate > 0.2 → EEOC flag with disparate impact description
- Domain `lending` + attribute `race` → ECOA flag always, severity based on biasRate
- Domain `medical` + any attribute → EU AI Act Article 10 flag (high-risk AI system)
- Domain `housing` + attribute `race` → Fair Housing Act flag

---

**Task 1.9 — /api/analyze route**

Wire up the full Path A pipeline:

1. Validate the incoming `AuditRequest`
2. Call `generatePairs` → `simulateDecisions` → compute `biasRate` and `decisionChanged` flags
3. Call `generateHypotheses` on flagged pairs only
4. Call `getRegulatoryFlags` deterministically
5. Assemble full `AuditReport`, save to Neon DB, return with generated `id`

Parallelize steps that don't depend on each other. The decision simulation and hypothesis generation are sequential. Regulatory tagging is independent — run it in parallel with the LLM calls.

Add try/catch at every LLM call boundary. If any call fails, return the partial report with an `error` field — do not return a 500 to the frontend. The demo must never show a blank screen.

---

**Task 1.10 — /api/dataset route**

Receives processed metrics JSON from Member 3's microservice (already computed by Python/fairlearn). Your job here is one LLM call: take each violated metric and generate a plain-English explanation of what it means in the context of the domain.

Example input metric:

```json
{
  "attribute": "gender",
  "metricName": "demographic_parity_difference",
  "value": 0.22,
  "violated": true
}
```

Example LLM output explanation:

> "Women in this dataset were approved at a 22 percentage point lower rate than men with identical financial profiles. This is a statistically significant disparity that would likely constitute a violation under ECOA if this model were used in production."

Assemble into `DatasetAuditReport`, save to Neon DB, return with `id`.

---

### Days 8–9 · Tuning & Performance

**Task 1.11 — Prompt tuning on real demo datasets**

Run the full Path A pipeline against COMPAS and Adult Census descriptions. Read the outputs carefully. Fix any hallucinations, weak hypotheses, or generic regulatory flags. This is manual work — read the outputs, edit the prompts, re-run.

Specific things to check:

- Are the counterfactual pairs realistic for the domain?
- Do the causal hypotheses name specific, plausible mechanisms?
- Are the verification steps actually actionable or just generic advice?
- Do the regulatory flags reference the right frameworks for the domain?

---

**Task 1.12 — Parallelize independent LLM calls**

Path A currently has three sequential LLM calls. Identify which can run in parallel. Regulatory tagging is synchronous so it's free. The pair generation and decision simulation must remain sequential. But the hypothesis generation and the explanation call can potentially overlap with other operations. Use `Promise.all` where safe.

Target: total Path A response time under 8 seconds on Groq's `llama-3.3-70b-versatile`.

---

**Task 1.13 — Neon DB schema and persistence**

```sql
CREATE TABLE audits (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL, -- 'pathA' | 'pathB'
  domain TEXT,
  report JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

Use `nanoid` to generate report IDs. Every audit gets a persistent URL at `/report/[id]`. The report page fetches from DB by ID — no auth required to view a report, just the ID.

---

### Days 10–12 · Finalise

**Task 1.14 — End-to-end sign-off**
Run both Path A and Path B on production with the COMPAS demo dataset. Read every output. Sign off that responses are accurate and appropriate before the demo video is recorded.

**Task 1.15 — Technical section of submission writeup**
Write 300–400 words covering: architecture decisions, why Groq over OpenAI, the two-path design rationale, the investigator-not-doctor framing, and the accuracy disclaimer. Hand to Member 4 to incorporate.

---

---

## Member 2 — Frontend

---

### Days 1–2 · Shell & Setup

**Task 2.1 — Set up Tailwind CSS and shadcn/ui**

```bash
npx shadcn@latest init
```

Choose slate as base color. Install the components you'll use upfront so you're not installing mid-build:

```bash
npx shadcn@latest add button card badge progress separator tooltip
```

Establish a `lib/utils.ts` with the `cn` helper for className merging. Set up global CSS variables for the severity colors:

```css
--severity-critical: hsl(0 72% 51%);
--severity-monitor: hsl(38 92% 50%);
--severity-pass: hsl(142 71% 45%);
```

---

**Task 2.2 — Build app shell: layout, navigation, routing**

Create `app/layout.tsx` with a minimal top navigation bar — Auditry wordmark on the left, a "View a report" link on the right that goes to `/report`. No auth UI in the nav for now.

Create placeholder pages for all routes so routing works from day 1:

- `/` — landing
- `/audit` — Path A flow
- `/dataset` — Path B flow
- `/report/[id]` — shared report

---

### Days 3–4 · Landing & Path A Steps 1–2

**Task 2.3 — Landing page with persona entry points**

Three cards side by side. Each card has an icon (SVG, not emoji), a role title, a one-line description from Member 4's copy doc, and a "Start audit" button that routes to `/audit?persona=hr` (or lending, medical). The persona param pre-selects the domain on the next page — small detail that judges notice.

Below the three cards: a subtle "Or upload a dataset directly →" text link to `/dataset`.

Do not put any explanatory text about how Auditry works on the landing page. The persona cards are the whole page. Let the product speak through interaction.

---

**Task 2.4 — Path A step 1: input form**

Route: `/audit`. Three fields:

1. Domain selector — pre-selected based on `?persona` param
2. Model description textarea — placeholder text that gives a realistic example. Use Member 4's copy.
3. Protected attributes multi-select — checkboxes for gender, race, age, disability, name proxy. Default: gender and race checked.

A "Run audit" button at the bottom. On click, POST to `/api/analyze`, then navigate to step 2.

Store the in-progress audit state in `sessionStorage` — if the user navigates back, their inputs are preserved.

---

**Task 2.5 — Path A step 2: loading state**

Do not show a spinner and nothing else. Groq is fast but LLM calls take 3–6 seconds. Show a sequence of status messages that update as the pipeline progresses:

```
Generating candidate profiles...
Simulating decisions...
Analysing for bias patterns...
Checking regulatory alignment...
Building your report...
```

Use `Server-Sent Events` or just optimistic UI with `setTimeout` if SSE is too much overhead. The point is the user should feel informed, not abandoned.

---

### Days 5–6 · Path A Steps 3–4, Path B, Report Page

**Task 2.6 — Path A step 3: counterfactual pairs view**

This is the most important screen in the product. Get it right.

Top row: three metric cards — "Pairs tested", "Decision flips", "Bias rate %". Color the bias rate red if critical, amber if monitor, green if pass.

Below: one card per pair. Each card shows:

- Which attribute was flipped (e.g. "Flipping: gender")
- Side-by-side layout — original candidate on left, flipped on right
- Key attributes listed: name, age, experience, education, the extra note
- Decision badge (ACCEPT in green / REJECT in red) + confidence score
- If the decision changed: a red "Decision changed" banner across the top of the card
- If consistent: a subtle green "Consistent" badge

Cards where the decision changed should appear first — sort them to the top.

---

**Task 2.7 — Path A step 4: audit report view**

Four sections stacked vertically:

1. Severity summary — large severity badge (Critical / Monitor / Pass), bias rate, one-sentence plain-English summary from Member 4's copy
2. Regulatory flags — one tag per framework flagged, with the article number and a tooltip explaining what it means
3. Causal hypotheses — ranked list. Each hypothesis has a title, likelihood badge, and an expandable "Verification checklist" showing the exact steps to confirm or rule it out
4. Next steps — static copy telling the user to share this report with their engineering team, with a copy-link button for the shareable URL

---

**Task 2.8 — Path B: CSV upload and column confirmation**

Route: `/dataset`. Two-step flow:

Step 1: Drag-and-drop CSV upload area. Show filename and row count after upload. A "Detect attributes" button sends the file to `/api/dataset` for column detection.

Step 2: Column confirmation screen. Show each auto-detected protected attribute as a toggle the user can turn off. Show all other columns as a list so the user can manually flag additional ones. A "Run analysis" button proceeds to results.

This confirmation step is important — it directly addresses the "what if Auditry is wrong" concern. The user retains control of what gets analysed.

---

**Task 2.9 — Path B: metrics view and corrected dataset download**

Two panels side by side on desktop, stacked on mobile:

Left panel: metric cards for each protected attribute — demographic parity difference, equalized odds difference, disparate impact ratio. Show the raw value, a threshold line, and a violated/pass badge. Each metric has a plain-English explanation from the LLM (rendered below the metric name).

Right panel: correction summary. Lists what was changed (reweighting/resampling), which attribute it targeted, how many rows were affected. A prominent "Download corrected dataset" button. Below it in small text: "Review the diff summary before adopting these corrections."

---

**Task 2.10 — Shareable report page `/report/[id]`**

This page fetches the report from the DB by ID and renders a read-only version of either the Path A or Path B results. No auth required. Anyone with the link can view it.

Add a subtle "Audited by Auditry" footer with the audit timestamp. This is the compliance artifact — it should feel like a document, not a dashboard.

Add a "Copy link" button at the top. On click, copies the current URL to clipboard and shows a "Copied" confirmation for 2 seconds.

---

### Days 8–9 · Polish

**Task 2.11 — Responsive design pass**

Test every page at 768px width (tablet). Fix any grid overflows or text truncation. The demo will likely be shown on a laptop — make sure it doesn't look broken at non-fullscreen widths.

---

**Task 2.12 — Accessibility pass**

Install axe-core:

```bash
pnpm add --save-dev @axe-core/react
```

Run it in development mode and fix every error it flags. Specific things to check manually:

- All form inputs have associated labels
- All buttons have descriptive text (not just icons)
- Color is not the only way information is conveyed — severity also uses text labels
- Keyboard navigation works through the full Path A flow without a mouse
- Focus states are visible on all interactive elements

---

**Task 2.13 — Copy pass**

Go through every page with Member 4's copy doc open. Replace every placeholder, every "Lorem ipsum", every "TODO" with the final copy. Pay attention to empty states and error states — these are often forgotten but judges will notice them if something goes wrong during the demo.

---

### Days 10–12

**Task 2.14 — Final visual QA**
Test in Chrome and Firefox. Take screenshots of every screen for the deck. Report any visual regressions to the team immediately — no new fixes after day 10 unless it's broken.

**Task 2.15 — Support demo recording**
Be available to run the UI cleanly during recording. Know the click sequence. If something breaks mid-recording, stay calm and restart from the last clean checkpoint.

---

---

## Member 3 — Data & Python Microservice

---

### Days 1–2 · Scaffold & Contracts

**Task 3.1 — Scaffold FastAPI project**

```bash
mkdir auditry-microservice && cd auditry-microservice
python -m venv venv && source venv/bin/activate
pip install fastapi uvicorn pandas fairlearn scikit-learn numpy pytest httpx python-multipart
```

Project structure:

```
main.py
routers/
  process.py
services/
  detect.py
  metrics.py
  correction.py
tests/
  test_metrics.py
  test_detection.py
```

---

**Task 3.2 — Define and share /process endpoint contract**

This is the most critical day-1 task for the whole team. Member 1 cannot build `/api/dataset` until this is agreed.

Define the request and response schema as a Pydantic model AND as a shared JSON document posted in the team group chat. Do not leave this until EOD — do it first thing day 1.

```python
class ProcessRequest(BaseModel):
    filename: str
    rows: list[dict]  # parsed CSV rows
    protected_attributes: list[str]
    outcome_column: str

class MetricResult(BaseModel):
    attribute: str
    metric_name: str
    value: float
    threshold: float
    violated: bool

class CorrectionResult(BaseModel):
    method: str  # 'reweighting' | 'resampling'
    attribute: str
    description: str
    rows_affected: int

class ProcessResponse(BaseModel):
    row_count: int
    protected_attributes: list[str]
    metrics: list[MetricResult]
    corrections: list[CorrectionResult]
    corrected_rows: list[dict]
```

---

### Days 3–4 · Core Pipeline

**Task 3.3 — CSV ingestion pipeline**

Create `services/detect.py`. Handle these cases:

- UTF-8 and Latin-1 encoding
- Missing values — fill numeric with median, categorical with mode, log which columns had fills
- Malformed headers — strip whitespace, lowercase, replace spaces with underscores
- Mixed-type columns — attempt coercion, flag as a warning if ambiguous

Return a cleaned DataFrame plus a list of warnings the frontend can display.

---

**Task 3.4 — Protected attribute auto-detection**

In `services/detect.py`, add a heuristic detector. Check column names against a known list:

```python
PROTECTED_KEYWORDS = {
    'gender': ['gender', 'sex', 'male', 'female'],
    'race': ['race', 'ethnicity', 'ethnic', 'nationality'],
    'age': ['age', 'dob', 'birth_year', 'birth_date'],
    'disability': ['disability', 'disabled', 'handicap'],
    'name': ['name', 'first_name', 'last_name', 'full_name'],
}
```

Return detected attributes with confidence scores. Anything below 0.8 confidence gets flagged for user confirmation — this feeds the confirmation step in Member 2's UI.

---

**Task 3.5 — Fairlearn metrics implementation**

Create `services/metrics.py`. For each protected attribute and outcome column pair, compute:

- Demographic parity difference — threshold 0.1
- Equalized odds difference — threshold 0.1
- Disparate impact ratio — threshold 0.8 (below = violated, above 1.25 = also flagged)

Use `fairlearn.metrics.MetricFrame` for clean per-group computation. Return raw values, not just pass/fail — Member 1's LLM explanation call needs the numbers.

Handle edge cases: if a subgroup has fewer than 30 samples, flag the metric as "insufficient data" rather than computing a potentially unreliable value.

---

### Days 5–6 · Correction & Tests

**Task 3.6 — Reweighting correction**

Create `services/correction.py`. Implement sample reweighting:

Compute the ideal representation for each subgroup (proportional to their share of the positive outcome class). Assign sample weights inversely proportional to their current representation. Output a `sample_weight` column appended to the corrected DataFrame.

This does not change any values in the dataset — it adds weights that a downstream model should use during training. Document this clearly in the diff summary so the user understands what changed.

---

**Task 3.7 — Resampling correction**

In the same file, implement resampling as an alternative correction:

Oversample underrepresented subgroups using random sampling with replacement until all subgroups have equal representation in the positive outcome class. Undersample only as a last resort — oversampling is preferable because it preserves information.

Include in the diff summary: original count per subgroup, final count per subgroup, number of synthetic rows added.

---

**Task 3.8 — Pytest coverage**

Create `tests/test_metrics.py`. Use the Adult Census Income dataset as ground truth — you know this dataset has documented gender and race disparities so your metrics should reproduce known findings.

Write tests for:

- Demographic parity difference returns a value between -1 and 1
- A known-biased dataset returns `violated: true`
- A balanced dataset returns `violated: false`
- Edge case: single-group dataset raises a clear error
- Insufficient data flag triggers correctly at n < 30

Run `pytest` and get to green before day 7.

---

### Days 8–9 · Demo Datasets & Deployment

**Task 3.9 — Load and validate demo datasets**

Prepare three datasets and store them in `data/` in the microservice repo:

`compas.csv` — ProPublica's COMPAS dataset. Protected attributes: race, gender. Outcome: `two_year_recid`. Expected finding: Black defendants scored higher risk despite similar reoffense rates. Brief Member 4 on what the numbers show.

`adult_census.csv` — UCI Adult dataset. Protected attributes: gender, race. Outcome: `income` (>50K). Expected finding: significant gender and race disparities in income classification. Brief Member 4.

`lending.csv` — HMDA mortgage dataset (subset). Protected attributes: race, applicant_sex. Outcome: `action_taken`. Expected finding: racial disparities in loan approval rates.

For each dataset: run the full pipeline, verify metrics match documented findings, confirm corrected output is sensible.

---

**Task 3.10 — Deploy microservice**

Deploy to Railway:

```bash
railway init
railway up
```

Set environment variables in the Railway dashboard. Get the production URL and share it with Member 1 so he can update the Next.js env to point to production.

Add a `/health` endpoint that returns `{"status": "ok"}` — this is your deployment smoke test.

---

**Task 3.11 — Document API endpoints**

Write `README.md` for the microservice repo. Include:

- How to run locally
- All endpoint specs with example request/response JSON
- How to add a new metric
- How to add a new correction method

This feeds into the main repo README and the submission writeup.

---

### Days 10–12

**Task 3.12 — Integration smoke test on production**
Hit the production `/process` endpoint with each demo dataset. Confirm response times are acceptable (under 5 seconds for datasets up to 10,000 rows). Report any issues immediately.

**Task 3.13 — Technical backup during demo**
Be available on day 11 during recording. If Member 2's dataset upload flow breaks, you may need to hit the microservice directly to demonstrate it works.

---

---

## Member 4 — Research, Content & Submission

---

### Days 1–2 · Research & Copy

**Task 4.1 — Research the three anchor bias cases**

These three cases are the emotional backbone of the submission. Know them well enough to narrate them without notes.

COMPAS (2016): ProPublica investigated the COMPAS recidivism algorithm used by US courts to predict reoffending. Black defendants were nearly twice as likely to be falsely flagged as high risk compared to white defendants with identical criminal histories. The algorithm was used to inform bail, sentencing, and parole decisions. Key stat: 44.9% of Black defendants incorrectly flagged as high risk, vs 23.5% of white defendants.

Amazon hiring algorithm (2018): Amazon trained a resume-screening model on 10 years of hiring data — a period when the company hired predominantly men. The model learned to penalise CVs that included the word "women's" (as in "women's chess club") and downgraded graduates of all-women's colleges. Amazon scrapped it when internal auditors discovered it. The model had been in use for an unknown period.

Apple Card (2019): Customers reported that the Apple Card's credit algorithm assigned dramatically different credit limits to husbands and wives with identical finances and shared assets. Steve Wozniak publicly reported his limit was 10x his wife's. Goldman Sachs (the card issuer) was investigated by the New York Department of Financial Services.

Write 2–3 paragraphs on each case. These become slide 1 content, the submission writeup problem definition, and your demo narration opening.

---

**Task 4.2 — Compile regulatory reference doc for Member 1**

Create a Google Doc titled "Auditry Regulatory Reference" and share with the team. For each framework:

EEOC (Equal Employment Opportunity Commission): Governs hiring discrimination in the US. The 4/5ths rule — if the selection rate for a protected group is less than 80% of the rate for the highest-selected group, it is evidence of disparate impact. Applies to: domain = hiring, attributes = gender, race, age, disability.

ECOA (Equal Credit Opportunity Act): Prohibits credit discrimination based on race, color, religion, national origin, sex, marital status, age. A disparate impact ratio below 0.8 in lending outcomes is the standard threshold. Applies to: domain = lending, all protected attributes.

Fair Housing Act: Prohibits discrimination in housing rentals, sales, and financing based on race, color, national origin, religion, sex, familial status, disability. Applies to: domain = housing, all protected attributes.

EU AI Act Article 10: Requires high-risk AI systems (including hiring, credit, and medical AI) to use training data that is "relevant, representative, free of errors and complete" with "appropriate data governance." Requires bias monitoring and documentation. Applies to: domains = hiring, lending, medical, housing.

For each framework include: the triggering threshold, the legal consequence of violation, and one sentence Member 1 can use as the flag description in the UI.

---

**Task 4.3 — Write all UI copy**

Create a Google Doc titled "Auditry UI Copy" with sections matching Member 2's component names. Deliver by EOD day 2.

Required copy:

Landing page:

- Hero headline (one line, under 8 words)
- Hero subline (one sentence, plain English)
- HR Manager card: title, one-line description, button label
- Loan Officer card: title, one-line description, button label
- Hospital Administrator card: title, one-line description, button label
- Dataset link text

Path A input page:

- Page title
- Model description placeholder text (a realistic example for each domain)
- Protected attributes section label
- Submit button label
- Loading messages for each pipeline stage (5 messages)

Path A results page:

- Severity section intro text
- "Decision changed" badge label
- "Consistent" badge label
- Regulatory flags section label
- Causal hypotheses section label
- Verification checklist expand label
- Next steps section copy

Path B page:

- Upload area label
- Column confirmation intro text
- Metrics section label
- Correction summary label
- Download button label
- Diff summary disclaimer text

Report page:

- Footer text
- Copy link button label

Error states:

- API failure message
- Empty dataset message
- No protected attributes detected message

---

### Days 3–4 · Demo Script & Deck Start

**Task 4.4 — Draft the demo script**

The demo is the most important thing you will produce. Write it as a screenplay — not bullet points.

Structure:

1. Opening (20 seconds): one real statistic, one human consequence. "In 2018, Amazon's hiring algorithm penalised every CV that included the word 'women's.' It had been running for years before anyone noticed. Auditry would have caught it on day one."
2. Setup (10 seconds): "We're going to audit a hiring screening system. I'll describe the model in plain English — no code, no model files required."
3. Path A demo (60 seconds): type the model description, hit run, talk through the loading states, land on the counterfactual pairs view — point to a specific pair where the decision changed, name the disparity
4. Audit report (30 seconds): scroll through findings, point to the regulatory flag, open one causal hypothesis and read the first verification step
5. Shareable report (10 seconds): copy the link, mention it as a compliance artifact
6. Close (10 seconds): "Before Auditry, this conversation required an ML engineer, a data scientist, and three weeks. Now an HR manager can do it before lunch."

Total: 2 minutes 20 seconds. Aim for under 2 minutes in practice.

Write the script, then read it aloud and time it. If it runs long, cut from the middle — not the opening and not the close.

---

**Task 4.5 — Begin presentation deck — slides 1–4**

Use Canva. Keep slides minimal — one idea per slide, large text, no bullet point lists.

Slide 1 — The human cost
One image (a courtroom, a job rejection letter, a loan denial — find a royalty-free image). One statistic from your case research. One sentence beneath it.

Slide 2 — Why existing tools fail
Two columns: "What tools like AIF360 require" vs "What Auditry requires." Left column: model files, Python expertise, data access, engineering hours. Right column: a description, a browser, ten minutes.

Slide 3 — How Auditry works
A simple two-path diagram. Path A: describe → generate → detect → report. Path B: upload → detect → measure → correct. No technical jargon on this slide.

Slide 4 — Live demo
Just the Auditry logo and the URL. This is the slide that stays on screen during the demo.

---

### Days 5–6 · Deck Completion & First Rehearsal

**Task 4.6 — Complete presentation deck — slides 5–8**

Slide 5 — Real findings
Screenshot of Auditry's output on COMPAS data. Let the product speak. Add one caption: "Auditry found a 34% decision flip rate on race in the COMPAS dataset — flagged against EEOC disparate impact thresholds."

Slide 6 — Regulatory alignment
A simple table: four frameworks, what they cover, what Auditry checks. No legal jargon. This slide answers "how do you know your flags are accurate?"

Slide 7 — Roadmap
Three items: (1) SDK for direct model integration — the accuracy upgrade path, (2) continuous monitoring via CI/CD hooks, (3) audit history and organisational compliance dashboard. Keep it brief. One sentence per item.

Slide 8 — Team
Four names, four roles. Clean. No photos required unless you want them.

---

**Task 4.7 — First demo rehearsal**

Get Member 1 or 2 to run the app while you narrate from your script. This is not a polish session — you are identifying what breaks the narrative flow. Things to note:

- Where do you lose momentum waiting for the UI?
- Which screens need more explanation than you expected?
- Which copy in the UI doesn't match what you're saying?

Report every friction point to Member 2 as a prioritised list. These become polish tasks for days 8–9.

---

### Days 8–9 · Finalise & Second Rehearsal

**Task 4.8 — Second demo rehearsal**

Run the full demo twice end-to-end on the production deployment. Time both runs. Fix any script awkwardness. Practice the answer to the most likely judge question: "How accurate is this without access to the actual model?"

Prepared answer: "Auditry is designed as a triage tool, not a forensic instrument. It tells you whether you have enough suspicion to warrant a full technical audit — and gives you the exact questions to ask your engineering team. For organisations that want to go deeper, our roadmap includes a direct model integration SDK. The dataset upload path already computes real disparity metrics on actual data."

---

**Task 4.9 — Finalise submission writeup**

Structure for Hack2skill submission:

Problem definition (100 words): open with a human story from your case research. End with the gap Auditry fills.

Solution (150 words): describe both paths. Use plain English. Mention the investigator-not-doctor framing explicitly — it differentiates Auditry from tools that claim false precision.

Technical implementation (100 words): high-level stack only — Next.js 15, Groq, Python/fairlearn, Neon DB. Let Member 1's technical writeup feed into this section.

Impact (100 words): who uses this, what changes for them, what measurable outcome looks like. Reference the real cases. A hiring manager who catches a bias before deployment prevents potential EEOC action. A loan officer who corrects a dataset prevents Fair Housing Act liability.

Future potential (80 words): SDK roadmap, CI/CD integration, compliance dashboard.

---

### Days 10–12 · Submission

**Task 4.10 — Demo video**

90 seconds maximum. Record Member 2 running the UI while you narrate from the script. Use a screen recorder with microphone — OBS or Loom. Do one full take, watch it back, do a second take. Edit out any dead air or fumbled clicks. Export at 1080p.

Upload to YouTube as unlisted. Embed the link in the submission. Do not submit a raw screen recording with audio issues — this is one of the most common submission mistakes.

---

**Task 4.11 — Proofread everything**

Go through in this order:

1. Submission writeup — read aloud. Fix anything that sounds unnatural.
2. Presentation deck — check every slide for typos, inconsistent capitalisation, misaligned elements.
3. App UI — open every page and read every word of copy. Check error states by deliberately breaking things.
4. GitHub README — confirm setup instructions actually work by following them fresh.

---

**Task 4.12 — File the submission**

Do this on day 12, not day 13. Not the night before. Day 12.

Log into Hack2skill with the team account. Fill every field. Attach the demo video link, the GitHub repo, the live deployment URL, and the presentation deck. Read every field after filling it. Submit. Take a screenshot of the confirmation screen. Share it in the team group chat.

You own this. No timezone confusion, no last-minute scramble.

---

## Team sync points

| When      | What                                                   | Who         |
| --------- | ------------------------------------------------------ | ----------- |
| EOD Day 1 | Member 3 shares `/process` endpoint contract           | M3 → M1     |
| EOD Day 2 | Member 1 ships all mock routes                         | M1 → M2, M3 |
| EOD Day 2 | Member 4 delivers UI copy doc and regulatory reference | M4 → M1, M2 |
| Day 7     | Full integration session — all four present            | All         |
| Day 10    | End-to-end demo run on production                      | All         |
| Day 11    | Demo video recorded and signed off                     | M2, M4      |
| Day 12    | Submission filed and confirmed                         | M4          |
