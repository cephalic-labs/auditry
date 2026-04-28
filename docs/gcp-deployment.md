# Auditry GCP Deployment

Auditry is designed for a Google-native hackathon deployment:

- Next.js web app: Firebase App Hosting, or Cloud Run with `web/Dockerfile`
- Python fairness engine: Cloud Run
- LLM: Gemini API
- Persistence: Firestore through the Cloud Run service account
- Secrets: Secret Manager

## 1. Enable APIs

```bash
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  firestore.googleapis.com \
  secretmanager.googleapis.com \
  generativelanguage.googleapis.com
```

Create Firestore in Native mode from the Firebase or Google Cloud console.

## 2. Store Secrets

```bash
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create GEMINI_API_KEY --data-file=-
```

Grant the web runtime service account access to the secret:

```bash
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

## 3. Deploy The Fairness Engine

```bash
cd auditry-microservice
gcloud run deploy auditry-fairness-engine \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated
```

Copy the resulting service URL. It becomes `FAIRNESS_ENGINE_URL` for the web app.

Smoke test:

```bash
curl https://YOUR-ENGINE-URL/healthz
```

After the web app is running, verify that the Next.js runtime can also reach the engine:

```bash
curl https://YOUR-WEB-URL/api/dataset/health
```

If this returns `configured: false`, `FAIRNESS_ENGINE_URL` is not present in the web runtime. If it returns `502`, the variable is present but the web service cannot reach the FastAPI service URL.

## 4. Deploy The Web App

Preferred path: Firebase App Hosting.

1. Connect the GitHub repo in Firebase App Hosting.
2. Set the root directory to `web`.
3. Add environment variables:
   - `FAIRNESS_ENGINE_URL=https://YOUR-ENGINE-URL`
   - `FIRESTORE_PROJECT_ID=YOUR_PROJECT_ID`
   - `GOOGLE_CLOUD_PROJECT=YOUR_PROJECT_ID`
4. Map `GEMINI_API_KEY` to the Secret Manager secret of the same name.
5. Start a rollout from the live branch.

Alternative Cloud Run path:

```bash
cd web
gcloud run deploy auditry-web \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars FAIRNESS_ENGINE_URL=https://YOUR-ENGINE-URL,FIRESTORE_PROJECT_ID=YOUR_PROJECT_ID,GOOGLE_CLOUD_PROJECT=YOUR_PROJECT_ID \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

## 5. Production Smoke Tests

Run these before recording the demo:

```bash
curl -X POST "https://YOUR-WEB-URL/api/analyze?mock=true" \
  -H "content-type: application/json" \
  -d '{"domain":"hiring","modelDescription":"Resume screening model","protectedAttributes":["gender","race"],"numPairs":4}'
```

Then verify in the browser:

- `/`
- `/audit`
- `/dataset`
- `/report/demo`
- One generated Path A report URL
- One generated Path B report URL

The fairness engine is only called by Path B:

- `/api/dataset/detect` forwards to `FAIRNESS_ENGINE_URL/detect`
- `/api/dataset/process` forwards to `FAIRNESS_ENGINE_URL/process`

Path A uses Gemini/local generation and will not produce fairness-engine logs.

## Demo Safety

Every critical route has a fallback:

- Missing `GEMINI_API_KEY` uses deterministic local Path A generation.
- Missing `FAIRNESS_ENGINE_URL` uses local CSV parsing and local fairness metrics.
- Missing Firestore access keeps reports in memory for the current runtime and caches them in browser session storage after generation.
- `?mock=true` forces known-good demo data.
