# auditry

### A No-Code Parametric Audit Platform for Algorithmic Fairness

[![Stage](https://img.shields.io/badge/Stage-Hackathon-orange.svg)]()
[![Next.js](https://img.shields.io/badge/Next.js-15+-black.svg)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org)
[![Gemini](https://img.shields.io/badge/LLM-Gemini-4285F4.svg)](https://ai.google.dev)

**auditry** is an AI-driven **algorithmic fairness auditing** platform. The goal is to act as a smoke detector for algorithmic discrimination—detecting hidden biases in hiring, lending, and medical AI systems before they cause harm, and producing shareable compliance artifacts with zero code required.

This repository contains the prototype build for the **Build With AI — Hack2skill** hackathon.

---

## Table of Contents

- [Current Status](#current-status)
- [Problem Statement](#problem-statement)
- [What We Are Building](#what-we-are-building)
- [Target User Experience](#target-user-experience)
- [System Blueprint](#system-blueprint)
- [Core Components](#core-components)
- [Hallucination Defense & Reliability Strategy](#hallucination-defense--reliability-strategy)
- [Technology Stack](#technology-stack)
- [Planned Repository Structure](#planned-repository-structure)
- [Delivery Plan](#delivery-plan)
- [Milestones and Acceptance Criteria](#milestones-and-acceptance-criteria)
- [Planned API Surface](#planned-api-surface)
- [Current Runbook (Implemented)](#current-runbook-implemented)

---

## Current Status

- Product stage: Hackathon MVP.
- Frontend: Next.js 16 app with persona entry, Path A, Path B, loading, and shareable report flows.
- API routes: mock-safe `/api/analyze`, `/api/dataset/detect`, `/api/dataset/process`, and `/api/reports/[id]`.
- LLM path: Gemini API when `GEMINI_API_KEY` is configured; deterministic local fallback otherwise.
- Dataset path: FastAPI fairness engine when `FAIRNESS_ENGINE_URL` is configured; local CSV/metric fallback otherwise.
- Persistence: Firestore on Google Cloud when service-account auth is available; browser session cache and in-memory fallback for local demos.

The MVP is intentionally demo-safe: every critical route can run without external credentials, and `?mock=true` forces known-good sample outputs.

## Problem Statement

Computer programs now make life-changing decisions—who gets a job, who receives a loan, who is prioritised for medical care. When these systems learn from historical data, they often inherit and amplify decades of systemic discrimination.

Existing fairness tools (like IBM AIF360 or Microsoft Fairlearn) are built exclusively for Machine Learning Engineers. They require Python expertise, model access, and significant engineering hours. The compliance officers, HR managers, and loan officers who are legally responsible for these decisions cannot use them.

## What We Are Building

We plan to build a no-code auditing product that:

1. Translates plain-English system descriptions into counterfactual algorithmic testing variables.
2. Extracts and verifies statistical disparity metrics from uploaded historical datasets.
3. Maps discovered bias vectors against legal regimes like ECOA, EEOC, and the EU AI Act.
4. Produces persistent, publicly shareable compliance artifacts.

The intended end state is an accessible "smoke detector" for discrimination that empowers non-technical domain experts to assert accountability.

## Target User Experience

Planned HR / Loan Officer journey:

1. Route to specific persona flow via the Landing Page.
2. Describe the automated decision system in plain English (Path A).
3. Review simulated synthetic candidates and generated causal hypotheses for bias.
4. For empirical evidence, upload a historical decision CSV (Path B).
5. Generate a uniquely hosted compliance report.
6. Share the report with their respective engineering teams for actionable remediation.

## System Blueprint

### Planned Service Decomposition

| Service         | Responsibility                                  | Technology                   |
| --------------- | ----------------------------------------------- | ---------------------------- |
| frontend-web    | Interface and input orchestration               | TypeScript / Next.js         |
| api-analyze     | Gemini prompt orchestration and report assembly | Next.js Route Handlers       |
| api-dataset     | Dataset detection/process gateway               | Next.js Route Handlers       |
| fairness-engine | Empirical dataset disparity metrics             | Python / FastAPI / fairlearn |
| report-store    | Shareable compliance artifact persistence       | Firestore                    |

## Core Components

### 1) Description-Based Red-Teaming (Path A)

- Generates test candidate pairs altering identical records by only a single protected attribute.
- Simulates the algorithmic decision using high-speed LLM inference from system behaviors.
- Calculates dynamic bias rates across the synthetic pool.

### 2) Verified Dataset Auditing (Path B)

- No-code ingestion of past decision data.
- Executes `fairlearn` calculations for Demographic Parity and Equalized Odds.
- Generates intelligent resampling or reweighting dataset corrections.

### 3) Deterministic Regulatory Assessor

Maps detected parity gaps strictly to established legal thresholds:

- EEOC 4/5ths Rule for hiring cases.
- Fair Housing Act disparity checks.
- EU AI Act Article 10 for high-risk medical AI definitions.

## Hallucination Defense & Reliability Strategy

Crisis context:

> Relying purely on generative AI to declare an algorithm "biased" introduces risk of defamation or hallucinated legal liability.

Solution approach:

- **Investigator, not an executioner**: The Path A system explicitly labels its outputs as probabilistic investigations.
- **Deterministic regulatory mapping**: LLMs are NOT allowed to decide if a law is broken. Regulatory tags are applied strictly by deterministic business logic mapping severity ratios directly to actual legal articles.
- **Empirical fallback**: Path B ensures that statistical analysis of real data avoids LLMs entirely, relying instead on Python ML metric standards for empirical fact finding.

## Technology Stack

### Application & API

| Layer         | Technology                         |
| ------------- | ---------------------------------- |
| API Framework | Next.js Route Handlers             |
| Inference     | Gemini API                         |
| Frontend      | Next.js, React                     |
| UI / Styling  | Tailwind, shadcn/ui                |
| Persistence   | Firestore with local demo fallback |
| Hosting       | Firebase App Hosting / Cloud Run   |

### Data Microservice

| Layer         | Technology        |
| ------------- | ----------------- |
| API Framework | FastAPI           |
| Compute       | pandas, fairlearn |
| Hosting       | Cloud Run         |

---

## Planned Repository Structure

The target layout as implementation progresses:

```text
auditry/
|- web/
|  |- app/
|  |- components/
|  |- lib/
|  \- types/
|- microservice/         (Planned)
|  |- routers/
|  |- services/
|  \- tests/
|- docs/
\- README.md
```

---

## Delivery Plan

### Stage 1: MVP Frontend (Current)

- Scaffolding the Next.js dark-themed interface.
- Persona-based routing and landing page.
- Path A system description input forms.

### Stage 2: Engine Integration

- Gemini-backed `api/analyze` implementation with local fallback.
- Firestore-backed persistent shareable URLs when deployed on GCP.

### Stage 3: Data Microservice

- FastAPI service with metric detection.
- Dataset upload UI workflows.
- Local fallback for CSV detection and metric calculation when the microservice is not configured.

---

## Milestones and Acceptance Criteria

| Milestone | Outcome            | Acceptance Criteria                            |
| --------- | ------------------ | ---------------------------------------------- |
| M1        | Shell Ready        | Frontend routing and layout complete           |
| M2        | LLM Pipeline       | Synthetic candidates generated under 8 seconds |
| M3        | Empirical Audits   | CSV uploads yield valid parity charts          |
| M4        | Output Persistence | Reports successfully hydrate from nanoid slugs |

---

## API Surface

These endpoints are implemented for the MVP:

### App Router APIs

- `POST /api/analyze` (Gemini-backed Path A report generation with local/mock fallback)
- `POST /api/dataset/detect` (CSV detection gateway with local/mock fallback)
- `POST /api/dataset/process` (dataset metrics report generation with local/mock fallback)
- `GET /api/reports/[id]` (shareable report retrieval)

### Python Microservice

- `POST /detect` (CSV cleaning and protected-attribute detection)
- `POST /process` (Metrics and Correction JSON generator)

---

## Current Runbook (Implemented)

The repository currently contains the interactive frontend UI prototype for the Auditry platform, including the immersive 3D landing page and the Path A input workflows.

### Local Setup

To run the Auditry frontend locally:

```bash
# Navigate to the frontend directory
cd web

# Install dependencies (requires pnpm)
pnpm install

# Start the development server
pnpm dev
```

Open:

- Frontend UI: [http://localhost:3000](http://localhost:3000)

Optional environment variables live in `web/.env.example`:

```bash
GEMINI_API_KEY=
FAIRNESS_ENGINE_URL=
FIRESTORE_PROJECT_ID=
GOOGLE_CLOUD_PROJECT=
```

Without these variables, the app still runs using deterministic local fallbacks.

### Run the fairness engine locally

```bash
cd auditry-microservice
uv sync
uv run uvicorn main:app --reload --port 8000
```

Then set:

```bash
FAIRNESS_ENGINE_URL=http://localhost:8000
```

### Deployment

See [docs/gcp-deployment.md](docs/gcp-deployment.md) for Google Cloud deployment steps using Firebase App Hosting, Cloud Run, Gemini API, Firestore, and Secret Manager.
