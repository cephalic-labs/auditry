"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { AuditReport } from "@/types";

const MESSAGES = [
  "Generating realistic candidate profiles...",
  "Simulating decisions based on your system...",
  "Detecting bias patterns...",
  "Checking regulatory compliance...",
  "Preparing your audit report..."
];

export default function LoadingPage() {
  const router = useRouter();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cycle through messages using optimistic UI
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        if (prev < MESSAGES.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 1800); // Wait 1.8s per message to simulate the 8s LLM pipeline

    const runAudit = async () => {
      const saved = sessionStorage.getItem("auditry_audit_state");
      const payload = saved
        ? JSON.parse(saved)
        : { domain: "hiring", description: "Demo hiring screen", attributes: ["gender", "race"] };

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            domain: payload.domain,
            modelDescription: payload.description,
            protectedAttributes: payload.attributes,
            numPairs: 4,
          }),
        });

        if (!response.ok) throw new Error("Audit route failed");
        const report = (await response.json()) as AuditReport;
        sessionStorage.setItem(`auditry_report_${report.id}`, JSON.stringify(report));
        router.push(`/report/${report.id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Audit failed");
        router.push("/report/demo");
      }
    };

    const timeout = setTimeout(runAudit, 1200);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [router]);

  return (
    <div
      className="min-h-screen bg-[#070708] flex items-center justify-center p-6 text-[color:var(--ink)] overflow-hidden relative"
      style={
        {
          "--ink": "#f1f1ed",
          "--dim": "rgba(241,241,237,0.58)",
          "--stroke": "rgba(255,255,255,0.14)",
        } as CSSProperties
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 left-[20%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.14),rgba(7,7,8,0))]" />
        <div className="absolute -bottom-40 right-[-120px] h-[480px] w-[520px] bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),rgba(7,7,8,0))]" />
        <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[repeating-linear-gradient(120deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_10px)]" />
        <div className="absolute left-1/2 top-24 h-[620px] w-[620px] -translate-x-1/2 rotate-[10deg] rounded-[48px] border border-white/10" />
        <div className="absolute left-1/2 top-28 h-[560px] w-[560px] -translate-x-1/2 rotate-[10deg] rounded-[46px] border border-white/5" />
      </div>

      <div className="relative max-w-2xl w-full flex flex-col items-center">
        {/* Sleek scanner animation */}
        <div className="relative w-24 h-24 mb-16 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-white/15 border-t-white/80"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full border border-white/10 border-b-white/50"
          />
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
        </div>

        <h1 className="text-3xl font-light tracking-[0.02em] mb-12 font-[var(--font-jura)] text-white">Processing Audit</h1>

        {/* Progress bar line */}
        <div className="w-full max-w-sm h-px bg-white/15 relative overflow-hidden mb-8">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-white transition-all duration-[1800ms] ease-out"
            style={{ width: `${((currentMessageIndex + 1) / MESSAGES.length) * 100}%` }}
          />
        </div>

        <div className="h-8 relative w-full text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMessageIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className="text-sm uppercase tracking-[0.2em] font-light text-[color:var(--dim)] absolute w-full top-0 left-0"
            >
              {MESSAGES[currentMessageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
        {error && (
          <p className="mt-8 text-xs uppercase tracking-[0.18em] text-red-200/80">
            {error}. Opening demo-safe report.
          </p>
        )}
      </div>
    </div>
  );
}
