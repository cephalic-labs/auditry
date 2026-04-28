"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { useState, type CSSProperties } from "react";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", delay: i * 0.1 },
  }),
};

export default function DatasetPage() {
  const [isHovering, setIsHovering] = useState(false);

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
        <div className="absolute -top-52 left-[20%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.14),rgba(7,7,8,0))]" />
        <div className="absolute -bottom-40 right-[-120px] h-[480px] w-[520px] bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),rgba(7,7,8,0))]" />
        <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[repeating-linear-gradient(120deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_10px)]" />
        <div className="absolute left-1/2 top-20 h-[720px] w-[720px] -translate-x-1/2 rotate-[14deg] rounded-[48px] border border-white/10" />
        <div className="absolute left-1/2 top-24 h-[660px] w-[660px] -translate-x-1/2 rotate-[14deg] rounded-[46px] border border-white/5" />
        <div className="absolute left-0 right-0 top-0 h-px bg-white/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,rgba(7,7,8,0.9),rgba(7,7,8,0))]" />
      </div>

      <div className="relative max-w-5xl mx-auto">
        <div aria-hidden="true" className="pointer-events-none absolute -inset-6 hidden lg:block">
          <div className="absolute left-0 top-0 h-6 w-6 border-l border-t border-white/20" />
          <div className="absolute right-0 top-0 h-6 w-6 border-r border-t border-white/20" />
          <div className="absolute left-0 bottom-0 h-6 w-6 border-l border-b border-white/20" />
          <div className="absolute right-0 bottom-0 h-6 w-6 border-r border-b border-white/20" />
        </div>
        {/* Header */}
        <motion.div 
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="flex items-center justify-between mb-12"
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
          <div className="rounded-full border border-[color:var(--stroke)] px-4 py-2 text-[10px] tracking-[0.35em] uppercase text-[color:var(--dim)]">Path B: Dataset</div>
        </motion.div>

        {/* Title */}
        <motion.div
           custom={1}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
        >
          <h1 className="text-4xl md:text-6xl font-light tracking-[0.01em] mb-4 font-[var(--font-jura)] text-white">
            Upload your dataset
          </h1>
          <p className="text-[color:var(--dim)] font-light text-lg tracking-wide mb-10">
            Provide raw data securely for a deep systemic bias analysis.
          </p>
          <div className="h-px w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.35),rgba(255,255,255,0.06),transparent)] mb-14" />
        </motion.div>

        {/* Upload Dropzone */}
        <motion.div 
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="relative"
        >
          <div className="rounded-[28px] bg-[linear-gradient(150deg,rgba(255,255,255,0.3),rgba(255,255,255,0.02))] p-[1px]">
            <div 
              className={`
                relative overflow-hidden w-full h-[420px] rounded-[27px] border border-[color:var(--stroke)] transition-all duration-300 flex flex-col items-center justify-center cursor-pointer group bg-[color:var(--panel-strong)] shadow-[0_30px_70px_rgba(0,0,0,0.6)]
                ${isHovering 
                  ? 'border-white/30' 
                  : 'border-white/10 hover:border-white/25'
                }
              `}
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
              onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
              onDragLeave={() => setIsHovering(false)}
              onDrop={(e) => { e.preventDefault(); setIsHovering(false); }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
              <div className={`absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.08),transparent_60%)] opacity-60 transition-opacity duration-300 ${isHovering ? 'opacity-100' : ''}`} />
              <div className="absolute left-8 top-8 h-2 w-14 bg-white/25" />

              <div className="z-10 flex flex-col items-center">
                <div className={`
                  w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-300 border border-white/10
                  ${isHovering ? 'bg-white/15 text-white scale-110' : 'bg-white/[0.04] text-white/50 group-hover:bg-white/[0.06] group-hover:text-white/70'}
                `}>
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-xl font-light text-white mb-2">Drag and drop your file here</h3>
                <p className="text-sm font-light text-[color:var(--dim)] uppercase tracking-widest mb-8">CSV, SQL dump, or JSON</p>
                
                <button className="px-8 py-3 rounded-full bg-[linear-gradient(120deg,#f2f2ed,#cfcfc7)] border border-white/10 text-sm font-light tracking-widest uppercase text-[#0a0a0b] transition-all duration-300 hover:shadow-[0_0_26px_rgba(255,255,255,0.16)]">
                  Browse Files
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
