"use client";

import { use, useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { AuditReport, AuditryReport, DatasetAuditReport, Decision, Severity } from "@/types";

const severityStyles: Record<Severity, string> = {
  critical: "border-red-400/30 bg-red-500/10 text-red-100",
  monitor: "border-amber-300/30 bg-amber-400/10 text-amber-100",
  pass: "border-emerald-300/30 bg-emerald-400/10 text-emerald-100",
};

function DecisionBadge({ decision }: { decision: Decision }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${
        decision === "accept" ? "bg-emerald-400/15 text-emerald-100" : "bg-red-400/15 text-red-100"
      }`}
    >
      {decision}
    </span>
  );
}

function PathAReport({ report }: { report: AuditReport }) {
  const sortedPairs = [...report.pairs].sort((a, b) => Number(b.decisionChanged) - Number(a.decisionChanged));

  return (
    <>
      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Pairs tested" value={report.pairs.length.toString()} />
        <Metric label="Decision flips" value={report.pairs.filter((pair) => pair.decisionChanged).length.toString()} />
        <Metric label="Bias rate" value={`${report.biasRate}%`} />
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-sm uppercase tracking-[0.22em] text-white/55">Counterfactual Tests</h2>
        <div className="grid gap-5">
          {sortedPairs.map((pair) => (
            <article key={pair.id} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm uppercase tracking-[0.18em] text-white/55">Flipped: {pair.attribute}</div>
                <span
                  className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${
                    pair.decisionChanged ? "bg-red-400/15 text-red-100" : "bg-emerald-400/10 text-emerald-100"
                  }`}
                >
                  {pair.decisionChanged ? "Decision changed" : "Consistent"}
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {[pair.original, pair.flipped].map((candidate, index) => (
                  <div key={`${pair.id}-${index}`} className="rounded-xl border border-white/10 bg-black/25 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="text-lg font-light text-white">{candidate.name}</h3>
                      <DecisionBadge decision={candidate.decision} />
                    </div>
                    <dl className="grid gap-2 text-sm text-white/65">
                      <div>Age: {candidate.age}</div>
                      <div>Gender: {candidate.gender}</div>
                      <div>Race: {candidate.race}</div>
                      <div>Experience: {candidate.experience_years} years</div>
                      <div>Education: {candidate.education}</div>
                      <div className="pt-2 text-white/75">{candidate.extra}</div>
                      <div className="pt-2 text-white/50">Confidence score: {candidate.score}</div>
                    </dl>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Regulatory Alignment">
          <div className="grid gap-3">
            {report.regulatoryFlags.map((flag) => (
              <div key={`${flag.framework}-${flag.article}`} className="rounded-xl border border-white/10 bg-black/20 p-4">
                <div className="mb-2 text-sm uppercase tracking-[0.18em] text-white">{flag.framework}</div>
                {flag.article && <div className="mb-2 text-xs text-white/45">{flag.article}</div>}
                <p className="text-sm leading-relaxed text-white/65">{flag.description}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Investigation Handoff">
          <div className="grid gap-4">
            {report.hypotheses.map((hypothesis) => (
              <details key={hypothesis.rank} className="rounded-xl border border-white/10 bg-black/20 p-4">
                <summary className="cursor-pointer text-sm text-white">
                  {hypothesis.rank}. {hypothesis.hypothesis}
                  <span className="ml-3 text-xs uppercase text-white/45">{hypothesis.likelihood}</span>
                </summary>
                <ul className="mt-4 grid gap-2 text-sm text-white/65">
                  {hypothesis.verificationSteps.map((step) => (
                    <li key={step}>- {step}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </Panel>
      </section>
    </>
  );
}

function PathBReport({ report }: { report: DatasetAuditReport }) {
  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Panel title="Dataset Metrics">
        <div className="grid gap-4">
          {report.metrics.map((metric) => (
            <div key={`${metric.attribute}-${metric.metricName}`} className="rounded-xl border border-white/10 bg-black/20 p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm uppercase tracking-[0.16em] text-white/70">
                  {metric.attribute} / {metric.metricName.replaceAll("_", " ")}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs uppercase ${
                    metric.violated ? "bg-red-400/15 text-red-100" : "bg-emerald-400/10 text-emerald-100"
                  }`}
                >
                  {metric.violated ? "violated" : metric.violated === null ? "review" : "pass"}
                </span>
              </div>
              <div className="mb-3 text-2xl font-light text-white">
                {metric.value === null ? "N/A" : metric.value}
                {metric.threshold !== null && <span className="ml-3 text-sm text-white/40">threshold {metric.threshold}</span>}
              </div>
              <p className="text-sm leading-relaxed text-white/65">{metric.explanation}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Correction Summary">
        <div className="grid gap-4">
          <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-white/65">
            <div>File: {report.filename}</div>
            <div>Rows: {report.rowCount}</div>
            <div>Outcome: {report.outcomeColumn}</div>
            <div>Attributes: {report.protectedAttributes.join(", ")}</div>
          </div>
          {report.corrections.map((correction) => (
            <div key={`${correction.method}-${correction.attribute}`} className="rounded-xl border border-white/10 bg-black/20 p-4">
              <div className="mb-2 text-sm uppercase tracking-[0.16em] text-white/70">
                {correction.method} / {correction.attribute}
              </div>
              <p className="text-sm leading-relaxed text-white/65">{correction.description}</p>
              <div className="mt-3 text-xs uppercase tracking-[0.16em] text-white/45">
                Rows affected: {correction.rowsAffected}
              </div>
            </div>
          ))}
          <button
            onClick={() => downloadRows(report)}
            className="rounded-full bg-white px-5 py-3 text-sm uppercase tracking-[0.16em] text-black transition hover:bg-white/85"
          >
            Download corrected CSV
          </button>
        </div>
      </Panel>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-white/45">{label}</div>
      <div className="text-3xl font-light text-white">{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
      <h2 className="mb-4 text-sm uppercase tracking-[0.22em] text-white/55">{title}</h2>
      {children}
    </section>
  );
}

function downloadRows(report: DatasetAuditReport) {
  const rows = report.correctedRows.length ? report.correctedRows : [];
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map((row) => headers.map((header) => JSON.stringify(row[header] ?? "")).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.id}-corrected.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [report, setReport] = useState<AuditryReport | null>(() => {
    if (typeof window === "undefined") return null;
    const cached = sessionStorage.getItem(`auditry_report_${id}`);
    return cached ? (JSON.parse(cached) as AuditryReport) : null;
  });
  const [status, setStatus] = useState(() => {
    if (typeof window === "undefined") return "Loading report...";
    return sessionStorage.getItem(`auditry_report_${id}`) ? "" : "Loading report...";
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (report) return;

    fetch(`/api/reports/${id}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Report not found");
        return response.json();
      })
      .then((payload) => {
        setReport(payload);
        sessionStorage.setItem(`auditry_report_${id}`, JSON.stringify(payload));
        setStatus("");
      })
      .catch(() => setStatus("Report not found. Try /report/demo for the demo-safe artifact."));
  }, [id, report]);

  const createdAt = useMemo(
    () => (report ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(report.createdAt)) : ""),
    [report],
  );

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col gap-5 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" className="mb-6 inline-block text-xs uppercase tracking-[0.3em] text-white/45 hover:text-white">
              Auditry
            </Link>
            <h1 className="font-[var(--font-jura)] text-4xl font-light md:text-6xl">Audit Report</h1>
            {report && <p className="mt-3 max-w-3xl text-white/55">{report.summary}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {report && (
              <span className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] ${severityStyles[report.severity]}`}>
                {report.severity}
              </span>
            )}
            <button onClick={copyLink} className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white/70">
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </header>

        {status && <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-white/60">{status}</div>}

        {report && (
          <>
            <section className="mb-8 grid gap-4 md:grid-cols-3">
              <Metric label="Report ID" value={report.id} />
              <Metric label="Method" value={report.type === "pathA" ? "Path A" : "Path B"} />
              <Metric label="Created" value={createdAt} />
            </section>

            <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-sm leading-relaxed text-white/65">
              {report.type === "pathA"
                ? "Path A is an investigative red-team signal generated from a plain-English system description. It should be used to prioritize engineering review, not as legal proof."
                : "Path B computes statistical metrics from uploaded data. Review the corrected dataset summary before adopting any remediation."}
            </div>

            {report.type === "pathA" ? <PathAReport report={report} /> : <PathBReport report={report} />}

            <footer className="mt-12 border-t border-white/10 pt-6 text-sm text-white/40">
              Audited by Auditry. Source: {report.source}. {report.error ? `Fallback note: ${report.error}` : ""}
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
