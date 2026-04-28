"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { DatasetAuditReport, DatasetDetectResponse } from "@/types";

export default function DatasetPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [detection, setDetection] = useState<DatasetDetectResponse | null>(null);
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([]);
  const [outcomeColumn, setOutcomeColumn] = useState("");
  const [status, setStatus] = useState("");

  const columns = useMemo(() => detection?.columns ?? [], [detection]);
  const likelyOutcome = useMemo(
    () => columns.find((column) => /approved|accepted|decision|outcome|target|income|recid/i.test(column)) ?? columns[columns.length - 1] ?? "",
    [columns],
  );

  const selectFile = (nextFile: File | null) => {
    if (!nextFile) return;
    setFile(nextFile);
    setDetection(null);
    setSelectedAttributes([]);
    setOutcomeColumn("");
  };

  const detectAttributes = async () => {
    setStatus("Reading dataset and detecting protected columns...");
    const formData = new FormData();
    if (file) formData.append("file", file);
    const response = await fetch("/api/dataset/detect", { method: "POST", body: formData });
    const payload = (await response.json()) as DatasetDetectResponse;
    setDetection(payload);
    setSelectedAttributes(payload.detections.filter((item) => item.confidence >= 0.7).map((item) => item.column));
    setOutcomeColumn(payload.columns.find((column) => /approved|accepted|decision|outcome|target|income|recid/i.test(column)) ?? payload.columns[payload.columns.length - 1] ?? "");
    setStatus("");
  };

  const toggleAttribute = (column: string) => {
    setSelectedAttributes((current) =>
      current.includes(column) ? current.filter((item) => item !== column) : [...current, column],
    );
  };

  const runAnalysis = async () => {
    if (!detection || !selectedAttributes.length || !outcomeColumn) return;
    setStatus("Computing disparity metrics and building report...");
    const response = await fetch("/api/dataset/process", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        filename: detection.filename,
        rows: detection.rows,
        protectedAttributes: selectedAttributes,
        outcomeColumn,
        domain: "lending",
      }),
    });
    const report = (await response.json()) as DatasetAuditReport;
    sessionStorage.setItem(`auditry_report_${report.id}`, JSON.stringify(report));
    router.push(`/report/${report.id}`);
  };

  return (
    <main
      className="min-h-screen bg-[#070708] px-6 py-20 text-white"
      style={
        {
          "--ink": "#f1f1ed",
          "--dim": "rgba(241,241,237,0.58)",
        } as CSSProperties
      }
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-center justify-between gap-4">
          <Link href="/" className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/50 hover:text-white">
            Back
          </Link>
          <span className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white/50">
            Path B: Dataset
          </span>
        </header>

        <section className="mb-10">
          <h1 className="font-[var(--font-jura)] text-4xl font-light md:text-6xl">Upload your dataset</h1>
          <p className="mt-4 max-w-2xl text-white/55">
            Run statistical fairness checks on historical decisions, confirm the columns yourself, and generate a shareable audit artifact.
          </p>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              selectFile(event.dataTransfer.files.item(0));
            }}
            className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/20 p-8 text-center transition hover:border-white/40"
          >
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(event) => selectFile(event.target.files?.item(0) ?? null)}
            />
            <div className="mb-4 text-5xl font-light text-white/70">CSV</div>
            <div className="text-lg text-white">{file?.name ?? "Drop a CSV or browse files"}</div>
            <div className="mt-2 text-sm text-white/45">Demo-safe fallback is available if no file is selected.</div>
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              onClick={detectAttributes}
              className="rounded-full bg-white px-6 py-3 text-sm uppercase tracking-[0.16em] text-black transition hover:bg-white/85"
            >
              Detect attributes
            </button>
            {status && <p className="text-sm text-white/55">{status}</p>}
          </div>
        </section>

        {detection && (
          <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
              <h2 className="mb-4 text-sm uppercase tracking-[0.22em] text-white/55">Confirm Protected Columns</h2>
              <div className="mb-5 text-sm text-white/45">
                {detection.filename} / {detection.rowCount} rows / source: {detection.source}
              </div>
              <div className="grid gap-3">
                {columns.map((column) => {
                  const detected = detection.detections.find((item) => item.column === column);
                  const active = selectedAttributes.includes(column);
                  return (
                    <button
                      key={column}
                      onClick={() => toggleAttribute(column)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active ? "border-white/45 bg-white/10 text-white" : "border-white/10 bg-black/20 text-white/55"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span>{column}</span>
                        {detected && <span className="text-xs uppercase text-white/40">{Math.round(detected.confidence * 100)}% match</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
              <h2 className="mb-4 text-sm uppercase tracking-[0.22em] text-white/55">Outcome Column</h2>
              <select
                value={outcomeColumn || likelyOutcome}
                onChange={(event) => setOutcomeColumn(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-black/40 p-4 text-white"
              >
                {columns.map((column) => (
                  <option key={column} value={column}>
                    {column}
                  </option>
                ))}
              </select>
              <button
                onClick={runAnalysis}
                disabled={!selectedAttributes.length || !outcomeColumn}
                className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm uppercase tracking-[0.16em] text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Run analysis
              </button>
              <p className="mt-5 text-sm leading-relaxed text-white/50">
                You stay in control: Auditry suggests likely protected attributes, but the confirmed columns determine what gets analyzed.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
