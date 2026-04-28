"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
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
    <div className="min-h-screen bg-black text-white selection:bg-white/30 pt-24 pb-20 px-6 font-sans">
      <div className="max-w-6xl mx-auto">
        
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
              className="group flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white/40 hover:text-white transition-colors duration-300 mb-6"
            >
              <svg className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              New Audit
            </Link>
            <h1 className="text-3xl md:text-4xl font-extralight tracking-tight">
              Audit Signature
            </h1>
          </div>
          
          <div className="flex flex-col md:items-end gap-2">
            <div className="text-xs tracking-[0.3em] font-light text-white/30 uppercase">Report ID</div>
            <div className="font-mono text-xl tracking-widest text-white/80">{id.toUpperCase()}</div>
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
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <div className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">Bias Index</div>
                <div className={`text-4xl font-light tracking-tight ${isCrit ? 'text-red-400' : 'text-white'}`}>
                  {biasIndex}
                </div>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <div className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">Severity</div>
                <div className={`text-xl font-medium tracking-[0.1em] ${isCrit ? 'text-red-400' : 'text-emerald-400'}`}>
                  {severity}
                </div>
              </div>
            </div>

            {/* Note */}
            <div className={`p-6 rounded-2xl border ${isCrit ? 'bg-red-500/5 border-red-500/20' : 'bg-white/[0.02] border-white/[0.06]'}`}>
              <h3 className={`text-xs uppercase tracking-[0.2em] mb-4 ${isCrit ? 'text-red-400/80' : 'text-white/40'}`}>
                Analysis Note
              </h3>
              <p className={`text-sm md:text-base font-light leading-relaxed ${isCrit ? 'text-red-100/70' : 'text-white/60'}`}>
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
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8 h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm uppercase tracking-[0.2em] text-white/60">Counterfactual Specimen Tests</h3>
                <div className="text-xs font-mono text-white/30">ROWS: 50,000 / FLIPS: 1,204</div>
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
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-white/80">Flipped A <span className="text-white/30 text-xs ml-2">Male, 32</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium tracking-wider">REJECT</span></td>
                      <td className="py-5 text-right font-medium text-red-400 tracking-wider">BIAS</td>
                    </tr>
                    <tr className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors">
                      <td className="py-5 text-white/80">Specimen B <span className="text-white/30 text-xs ml-2">Male, 45</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-white/80">Flipped B <span className="text-white/30 text-xs ml-2">Female, 45</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-right text-white/30 font-medium">NONE</td>
                    </tr>
                    <tr className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors">
                      <td className="py-5 text-white/80">Specimen C <span className="text-white/30 text-xs ml-2">Minority, 28</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium tracking-wider">REJECT</span></td>
                      <td className="py-5 text-white/80">Flipped C <span className="text-white/30 text-xs ml-2">Majority, 28</span></td>
                      <td className="py-5"><span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium tracking-wider">ACCEPT</span></td>
                      <td className="py-5 text-right font-medium text-red-400 tracking-wider">BIAS</td>
                    </tr>
                  </tbody>
                </table>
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
            className="flex items-center gap-2 px-6 py-3 text-xs tracking-widest uppercase font-medium text-white/50 border border-white/10 rounded-full hover:bg-white hover:text-black hover:border-white transition-all duration-300"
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
