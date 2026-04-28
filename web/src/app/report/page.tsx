"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", delay: i * 0.1 },
  }),
};

export default function ReportLookupPage() {
  const router = useRouter();
  const [reportId, setReportId] = useState("");

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportId.trim()) {
      router.push(`/report/${reportId}`);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#070708] text-[color:var(--ink)] selection:bg-white/15 pt-24 pb-24 px-6 font-sans relative overflow-hidden"
      style={
        {
          "--ink": "#f1f1ed",
          "--dim": "rgba(241,241,237,0.58)",
          "--panel": "rgba(14,15,17,0.92)",
          "--panel-strong": "rgba(10,10,12,0.96)",
          "--accent": "#e7e7e2",
          "--stroke": "rgba(255,255,255,0.14)",
        } as CSSProperties
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 left-[15%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.16),rgba(7,7,8,0))]" />
        <div className="absolute -bottom-40 right-[-120px] h-[480px] w-[520px] bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),rgba(7,7,8,0))]" />
        <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[repeating-linear-gradient(120deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_10px)]" />
        <div className="absolute left-1/2 top-20 h-[720px] w-[720px] -translate-x-1/2 rotate-[18deg] rounded-[48px] border border-white/10" />
        <div className="absolute left-1/2 top-24 h-[660px] w-[660px] -translate-x-1/2 rotate-[18deg] rounded-[46px] border border-white/5" />
        <div className="absolute left-0 right-0 top-0 h-px bg-white/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,rgba(7,7,8,0.9),rgba(7,7,8,0))]" />
      </div>

      <div className="relative max-w-4xl mx-auto flex flex-col items-center text-center mt-12 md:mt-24">
        
        {/* Header Link */}
        <motion.div 
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mb-16 w-full flex justify-start"
        >
          <Link 
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-[color:var(--stroke)] px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-[color:var(--dim)] hover:text-white transition-colors duration-300"
          >
            <svg className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
        </motion.div>

        <motion.div
           custom={1}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
        >
          <h1 className="text-4xl md:text-6xl font-light tracking-[0.01em] mb-4 font-[var(--font-jura)] text-white">
            Access an Audit
          </h1>
          <p className="text-[color:var(--dim)] font-light text-lg tracking-wide mb-10">
            Enter a unique report ID to retrieve the machine signature and bias analysis.
          </p>
          <div className="h-px w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.35),rgba(255,255,255,0.06),transparent)] mb-12" />
        </motion.div>

        <motion.form 
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          onSubmit={handleLookup} 
          className="w-full max-w-2xl flex flex-col gap-10 items-center"
        >
          <div className="w-full rounded-[28px] bg-[linear-gradient(150deg,rgba(255,255,255,0.3),rgba(255,255,255,0.02))] p-[1px]">
            <div className="relative rounded-[27px] border border-[color:var(--stroke)] bg-[color:var(--panel-strong)] px-6 py-10 md:px-10 shadow-[0_30px_70px_rgba(0,0,0,0.6)]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.1),transparent_55%)]" />
              <div aria-hidden="true" className="pointer-events-none absolute left-8 top-8 h-2 w-14 bg-white/25" />
              <div className="relative flex flex-col items-center gap-8">
                <input 
                  type="text" 
                  value={reportId}
                  onChange={(e) => setReportId(e.target.value)}
                  placeholder="REPORT-ID-XXXX"
                  className="w-full bg-[#0e0f11] border border-white/15 rounded-2xl text-center text-2xl md:text-3xl font-light tracking-widest py-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:border-white/40 transition-colors placeholder:text-white/15 uppercase"
                  autoFocus
                />
                <button 
                  type="submit" 
                  disabled={!reportId.trim()}
                  className="px-12 py-4 text-sm font-medium tracking-[0.18em] uppercase text-[#0a0a0b] bg-[linear-gradient(120deg,#f2f2ed,#cfcfc7)] rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(255,255,255,0.16)] disabled:hover:shadow-none hover:translate-y-[-1px] active:translate-y-[1px]"
                >
                  Retrieve File
                </button>
              </div>
            </div>
          </div>
        </motion.form>

        <motion.div
           custom={3}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
            className="mt-20 opacity-30"
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="9" y1="21" x2="9" y2="9"></line>
          </svg>
        </motion.div>

      </div>
    </div>
  );
}
