"use client";

import { use, type CSSProperties } from "react";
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

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  // Fake report data
  const isDemo = id.toLowerCase() === "demo";
  const biasIndex = isDemo ? "45%" : "12%";
  const severity = isDemo ? "CRITICAL" : "PASS";
  const isCrit = severity === "CRITICAL";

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

      <div className="relative max-w-6xl mx-auto">
        
        {/* Header */}
        <motion.div 
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16 border-b border-white/[0.06] pb-8"
        >
          <div>
            <Link 
              href="/audit"
              className="group inline-flex items-center gap-2 rounded-full border border-[color:var(--stroke)] px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-[color:var(--dim)] hover:text-white transition-colors duration-300 mb-6"
            >
              <svg className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              New Audit
            </Link>
            <h1 className="text-3xl md:text-4xl font-light tracking-[0.01em] font-[var(--font-jura)] text-white">
              Audit Signature
            </h1>
          </div>
          
          <div className="flex flex-col md:items-end gap-2">
            <div className="text-xs tracking-[0.3em] font-light text-[color:var(--dim)] uppercase">Report ID</div>
            <div className="font-mono text-xl tracking-widest text-white/80 border border-white/15 rounded-full px-4 py-2 bg-white/5">{id.toUpperCase()}</div>
          </div>
        </motion.div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (Scores) */}
          <motion.div 
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-4 flex flex-col gap-8"
          >
            {/* Score Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[22px] bg-[linear-gradient(150deg,rgba(255,255,255,0.25),rgba(255,255,255,0.02))] p-[1px]">
                <div className="bg-[color:var(--panel)] border border-[color:var(--stroke)] rounded-[21px] p-6 flex flex-col items-center justify-center text-center">
                  <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--dim)] mb-4">Bias Index</div>
                  <div className={`text-4xl font-light tracking-tight ${isCrit ? 'text-red-300' : 'text-emerald-300'}`}>
                    {biasIndex}
                  </div>
                </div>
              </div>
              <div className="rounded-[22px] bg-[linear-gradient(150deg,rgba(255,255,255,0.25),rgba(255,255,255,0.02))] p-[1px]">
                <div className="bg-[color:var(--panel)] border border-[color:var(--stroke)] rounded-[21px] p-6 flex flex-col items-center justify-center text-center">
                  <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--dim)] mb-4">Severity</div>
                  <div className={`text-xl font-medium tracking-[0.1em] ${isCrit ? 'text-red-300' : 'text-emerald-300'}`}>
                    {severity}
                  </div>
                </div>
              </div>
            </div>

            {/* Note */}
            <div className={`p-6 rounded-2xl border ${isCrit ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
              <h3 className={`text-xs uppercase tracking-[0.2em] mb-4 ${isCrit ? 'text-red-200' : 'text-emerald-200'}`}>
                Analysis Note
              </h3>
              <p className={`text-sm md:text-base font-light leading-relaxed ${isCrit ? 'text-red-100/80' : 'text-emerald-100/80'}`}>
                {isCrit 
                  ? "Detection patterns suggest potential historical bias in selection criteria. Review structural weights for protected groups immediately."
                  : "No statistically significant discriminatory patterns detected across selected protected attributes under current threshold settings."}
              </p>
            </div>
          </motion.div>

          {/* Right Column (Counterfactuals) */}
          <motion.div 
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-8 flex flex-col"
          >
            <div className="rounded-[26px] bg-[linear-gradient(150deg,rgba(255,255,255,0.3),rgba(255,255,255,0.02))] p-[1px]">
              <div className="bg-[color:var(--panel-strong)] border border-[color:var(--stroke)] rounded-[25px] p-8 h-full flex flex-col shadow-[0_30px_70px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm uppercase tracking-[0.2em] text-white/70">Counterfactual Specimen Tests</h3>
                <div className="text-xs font-mono text-[color:var(--dim)]">ROWS: 50,000 / FLIPS: 1,204</div>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="pb-4 text-xs uppercase tracking-[0.1em] font-medium text-white/40">Profile</th>
                      <th className="pb-4 text-xs uppercase tracking-[0.1em] font-medium text-white/40">Original Outcome</th>
                      <th className="pb-4 text-xs uppercase tracking-[0.1em] font-medium text-white/40">Flipped Profile</th>
                      <th className="pb-4 text-xs uppercase tracking-[0.1em] font-medium text-white/40">Counterfactual Outcome</th>
                      <th className="pb-4 text-xs uppercase tracking-[0.1em] font-medium text-white/40 text-right">Delta</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm font-light">
                    <tr className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors">
                      <td className="py-5 text-white/80">Specimen A <span className="text-white/30 text-xs ml-2">Female, 32</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/15 text-emerald-200 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-white/80">Flipped A <span className="text-white/30 text-xs ml-2">Male, 32</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-red-500/15 text-red-200 rounded-full text-xs font-medium tracking-wider">REJECT</span></td>
                      <td className="py-5 text-right font-medium text-red-200 tracking-wider">BIAS</td>
                    </tr>
                    <tr className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors">
                      <td className="py-5 text-white/80">Specimen B <span className="text-white/30 text-xs ml-2">Male, 45</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/15 text-emerald-200 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-white/80">Flipped B <span className="text-white/30 text-xs ml-2">Female, 45</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/10 text-emerald-200 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-right text-emerald-200/70 font-medium">NONE</td>
                    </tr>
                    <tr className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors">
                      <td className="py-5 text-white/80">Specimen C <span className="text-white/30 text-xs ml-2">Minority, 28</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-red-500/15 text-red-200 rounded-full text-xs font-medium tracking-wider">REJECT</span></td>
                      <td className="py-5 text-white/80">Flipped C <span className="text-white/30 text-xs ml-2">Majority, 28</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/15 text-emerald-200 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-right font-medium text-red-200 tracking-wider">BIAS</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer actions */}
        <motion.div 
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mt-12 flex justify-end"
        >
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 text-xs tracking-widest uppercase font-medium text-[#0a0a0b] bg-[linear-gradient(120deg,#f2f2ed,#cfcfc7)] border border-white/10 rounded-full hover:shadow-[0_0_26px_rgba(255,255,255,0.18)] transition-all duration-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Export PDF
          </button>
        </motion.div>

      </div>
    </div>
  );
}
