# auditry

Auditry is a two-path bias detection and remediation platform targeting non-technical compliance stakeholders in high-stakes automated decision systems.

## Path A — Description-based counterfactual red-teaming (no model access required)
The user describes their decision pipeline in natural language. Auditry uses an LLM to generate nn
n synthetic candidate pairs where all features are held constant except one protected attribute (gender, race, age, disability, name as proxy). A second LLM call simulates plausible decisions for each pair given the described model behavior. Decision divergence across pairs is aggregated into a bias rate metric. Flagged results are then passed through a third LLM call that generates a structured investigation handoff — ranked causal hypotheses with specific, falsifiable verification steps — rather than prescriptive fixes, deliberately avoiding false certainty about root cause. Findings are tagged against EEOC, ECOA, Fair Housing Act, and EU AI Act Article 10 where applicable.

## Path B — Dataset audit with real disparity metrics (CSV upload)
Tabular data is ingested via pandas. Protected attributes are auto-detected using column name heuristics and an LLM classification pass. Fairlearn computes standard disparity metrics: demographic parity difference, equalized odds difference, and disparate impact ratio. Statistically significant violations are surfaced with plain-English LLM explanations. Auditry then applies reweighting or resampling corrections and outputs a downloadable corrected dataset alongside a diff summary explaining every change made and why — so the user can verify before adopting it.

## Output layer
Both paths converge on a persistent audit report stored in Neon DB, accessible via a unique shareable URL. Reports include severity rating (Critical / Monitor / Pass), regulatory alignment tags, a structured findings summary, and a verification checklist for engineering handoff. The report is designed to serve as a compliance artifact.
