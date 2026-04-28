"use client";

import { useState } from "react";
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
    <div className="min-h-screen bg-black text-white selection:bg-white/30 pt-24 pb-20 px-6 font-sans">
      <div className="max-w-3xl mx-auto flex flex-col items-center text-center mt-12 md:mt-24">
        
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
            className="group flex items-center gap-2 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-colors duration-300"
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
          <h1 className="text-4xl md:text-5xl font-extralight tracking-tight mb-4">
            Access an Audit
          </h1>
          <p className="text-white/40 font-light text-lg tracking-wide mb-16">
            Enter a unique report ID to retrieve the machine signature and bias analysis.
          </p>
        </motion.div>

        <motion.form 
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          onSubmit={handleLookup} 
          className="w-full max-w-xl flex flex-col gap-8 items-center"
        >
          <input 
              type="text" 
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
              placeholder="REPORT-ID-XXXX"
              className="w-full bg-transparent border-b border-white/20 text-center text-3xl md:text-4xl font-light tracking-widest py-4 focus:outline-none focus:border-white/60 transition-colors placeholder:text-white/10 uppercase"
              autoFocus
          />
          <button 
            type="submit" 
            disabled={!reportId.trim()}
            className="mt-4 px-12 py-4 text-sm font-medium tracking-[0.1em] uppercase text-black bg-white rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] disabled:hover:shadow-none hover:scale-[1.03] disabled:hover:scale-100 active:scale-[0.98]"
          >
            Retrieve File
          </button>
        </motion.form>

        <motion.div
           custom={3}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
           className="mt-32 opacity-30"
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
