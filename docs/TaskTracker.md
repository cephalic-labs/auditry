# Auditry — Task Tracker

---

## agspades (LLM Integration & Core Engine) (Member 1)

| Task | Description                                                                                                 | Status    |
| ---- | ----------------------------------------------------------------------------------------------------------- | --------- |
| 1.1  | Init Next.js 16 repo, folder structure, env config                                                          | [ ] To do |
| 1.2  | Define shared TypeScript types (AuditRequest, CounterfactualPair, AuditReport, etc.)                        | [ ] To do |
| 1.3  | Write mock responses for /api/analyze and /api/dataset — with ?mock=true fallback                           | [ ] To do |
| 1.4  | Configure Groq SDK, test connectivity, write callGroq wrapper                                               | [ ] To do |
| 1.5  | Path A prompt 1 — counterfactual pair generation (domain + description → JSON pairs)                        | [ ] To do |
| 1.6  | Path A prompt 2 — decision simulation (pairs + model description → decisions + scores)                      | [ ] To do |
| 1.7  | Path A prompt 3 — causal hypothesis generation (flagged pairs → ranked hypotheses + verification steps)     | [ ] To do |
| 1.8  | Regulatory tagging logic — deterministic mapping to EEOC / ECOA / Fair Housing / EU AI Act                  | [ ] To do |
| 1.9  | /api/analyze route — orchestrate all three Path A LLM calls, return unified AuditReport                     | [ ] To do |
| 1.10 | /api/dataset route — receive metrics from microservice, run LLM explanation call, return DatasetAuditReport | [ ] To do |
| 1.11 | Prompt tuning on real demo datasets (COMPAS, Adult Census) — fix hallucinations, weak hypotheses            | [ ] To do |
| 1.12 | Parallelize independent LLM calls — target Path A response time under 8 seconds                             | [ ] To do |
| 1.13 | Neon DB schema — audits table, nanoid report IDs, persistent /report/[id] URLs                              | [ ] To do |
| 1.14 | End-to-end sign-off on production — run both paths on COMPAS, verify all outputs                            | [ ] To do |
| 1.15 | Write technical section of submission writeup (300–400 words) for Member 4                                  | [ ] To do |

---

## yaazhvendhan Frontend (Member 2)

| Task | Description                                                                                              | Status    |
| ---- | -------------------------------------------------------------------------------------------------------- | --------- |
| 2.1  | Set up Tailwind CSS and shadcn/ui — install components, establish severity CSS variables                 | [ ] To do |
| 2.2  | Build app shell — layout, navigation, routing, placeholder pages for all routes                          | [ ] To do |
| 2.3  | Landing page — three persona entry points (HR, Loan Officer, Hospital Admin) with ?persona param routing | [ ] To do |
| 2.4  | Path A step 1 — domain selector, model description textarea, protected attributes multi-select           | [ ] To do |
| 2.5  | Path A step 2 — loading state with sequential status messages (5 stages)                                 | [ ] To do |
| 2.6  | Path A step 3 — counterfactual pairs view (side-by-side cards, decision badges, bias rate metrics)       | [ ] To do |
| 2.7  | Path A step 4 — audit report view (severity, regulatory flags, causal hypotheses, next steps)            | [ ] To do |
| 2.8  | Path B step 1 — CSV drag-and-drop upload + column confirmation screen                                    | [ ] To do |
| 2.9  | Path B step 2 — metrics view + corrected dataset download + diff summary                                 | [ ] To do |
| 2.10 | Shareable report page at /report/[id] — read-only, no auth, copy-link button                             | [ ] To do |
| 2.11 | Responsive design pass — test and fix all pages at 768px width                                           | [ ] To do |
| 2.12 | Accessibility pass — axe-core audit, ARIA labels, keyboard navigation, focus states                      | [ ] To do |
| 2.13 | Copy pass — replace all placeholders with Member 4's final UI copy                                       | [ ] To do |
| 2.14 | Final visual QA — Chrome and Firefox, screenshot assets for deck                                         | [ ] To do |
| 2.15 | Support demo video recording — run flows cleanly, know the click sequence                                | [ ] To do |

---

## shankar Data & Python Microservice (Member 3)

| Task | Description                                                                                          | Status    |
| ---- | ---------------------------------------------------------------------------------------------------- | --------- |
| 3.1  | Scaffold FastAPI project — install dependencies, set up folder structure                             | [ ] To do |
| 3.2  | Define and share /process endpoint contract (Pydantic models + JSON doc to team) by EOD Day 1        | [ ] To do |
| 3.3  | CSV ingestion pipeline — handle encoding, missing values, malformed headers                          | [ ] To do |
| 3.4  | Protected attribute auto-detection — column name heuristics with confidence scores                   | [ ] To do |
| 3.5  | Fairlearn metrics — demographic parity difference, equalized odds difference, disparate impact ratio | [ ] To do |
| 3.6  | Reweighting correction — sample weights inversely proportional to subgroup representation            | [ ] To do |
| 3.7  | Resampling correction — oversample underrepresented subgroups, output diff summary                   | [ ] To do |
| 3.8  | Pytest coverage — test all metric functions against Adult Census ground truth                        | [ ] To do |
| 3.9  | Load and validate three demo datasets — COMPAS, Adult Census Income, Lending (HMDA)                  | [ ] To do |
| 3.10 | Deploy microservice to Railway — set env vars, share production URL with Member 1                    | [ ] To do |
| 3.11 | Document API endpoints — write microservice README for submission                                    | [ ] To do |
| 3.12 | Integration smoke test on production — verify response times under 5s for datasets up to 10k rows    | [ ] To do |
| 3.13 | Technical backup during demo recording day                                                           | [ ] To do |

---

## arthi Research, Content & Submission (Member 4)

| Task | Description                                                                                                | Status    |
| ---- | ---------------------------------------------------------------------------------------------------------- | --------- |
| 4.1  | Research three anchor bias cases — COMPAS, Amazon hiring algorithm, Apple Card (write 2–3 paragraphs each) | [ ] To do |
| 4.2  | Compile regulatory reference doc — EEOC, ECOA, Fair Housing Act, EU AI Act Art. 10 (for Member 1)          | [*] In progress|
| 4.3  | Write all UI copy — landing, Path A, Path B, report page, error states (labeled Google Doc for Member 2)   | [ ] To do |
| 4.4  | Draft demo script — opening, setup, Path A walkthrough, report, close (read aloud and time it)             | [ ] To do |
| 4.5  | Presentation deck slides 1–4 — human cost, why tools fail, how Auditry works, live demo slide              | [ ] To do |
| 4.6  | Presentation deck slides 5–8 — real findings screenshot, regulatory table, roadmap, team                   | [ ] To do |
| 4.7  | First demo rehearsal — narrate while Member 2 runs the app, document friction points                       | [ ] To do |
| 4.8  | Second demo rehearsal — two full runs on production, practice judge Q&A answer                             | [ ] To do |
| 4.9  | Finalise submission writeup — problem definition, solution, technical, impact, future potential            | [ ] To do |
| 4.10 | Record, edit, and export 90-second demo video — upload to YouTube unlisted                                 | [ ] To do |
| 4.11 | Proofread everything — writeup, deck, app UI, GitHub README                                                | [ ] To do |
| 4.12 | File the submission on Hack2skill — every field, confirmation screenshot, share with team                  | [ ] To do |

---

## Team Sync Points

| When      | What                                                          | Owner       |
| --------- | ------------------------------------------------------------- | ----------- |
| EOD Day 1 | Member 3 shares /process endpoint contract with Member 1      | M3 → M1     |
| EOD Day 2 | Member 1 ships all mock routes — Members 2 and 3 unblocked    | M1 → M2, M3 |
| EOD Day 2 | Member 4 delivers UI copy doc and regulatory reference doc    | M4 → M1, M2 |
| Day 7     | Full integration session — all four members present           | All         |
| Day 10    | End-to-end demo run on production — feature freeze after this | All         |
| Day 11    | Demo video recorded and signed off                            | M2, M4      |
| Day 12    | Submission filed and confirmation shared with team            | M4          |

---

## Status Key

| Symbol          | Meaning                           |
| --------------- | --------------------------------- |
| [ ] To do       | Not started                       |
| [~] In progress | Currently being worked on         |
| [x] Done        | Complete                          |
| [!] Blocked     | Waiting on another task or person |
