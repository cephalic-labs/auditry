"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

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
    <div className="min-h-screen bg-black text-white selection:bg-white/30 pt-24 pb-20 px-6 font-sans">
      <div className="max-w-4xl mx-auto">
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
            className="group flex items-center gap-2 text-sm uppercase tracking-widest text-white/40 hover:text-white transition-colors duration-300"
          >
            <svg className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
          <div className="text-xs tracking-[0.3em] font-light text-white/30 uppercase">Path B: Dataset</div>
        </motion.div>

        {/* Title */}
        <motion.div
           custom={1}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
        >
          <h1 className="text-4xl md:text-5xl font-extralight tracking-tight mb-4">
            Upload your dataset
          </h1>
          <p className="text-white/40 font-light text-lg tracking-wide mb-16">
            Provide raw data securely for a deep systemic bias analysis.
          </p>
        </motion.div>

        {/* Upload Dropzone */}
        <motion.div 
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="relative"
        >
          <div 
            className={`
              relative overflow-hidden w-full h-[400px] rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer group
              ${isHovering 
                ? 'border-white/50 bg-white/[0.04]' 
                : 'border-white/10 bg-white/[0.01] hover:border-white/30 hover:bg-white/[0.02]'
              }
            `}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
            onDragLeave={() => setIsHovering(false)}
            onDrop={(e) => { e.preventDefault(); setIsHovering(false); }}
          >
            {/* Background Glow */}
            <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-white/[0.03] opacity-0 transition-opacity duration-300 ${isHovering ? 'opacity-100' : ''}`} />

            <div className="z-10 flex flex-col items-center">
              <div className={`
                w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-300
                ${isHovering ? 'bg-white/10 text-white scale-110' : 'bg-white/[0.03] text-white/40 group-hover:bg-white/[0.05] group-hover:text-white/60'}
              `}>
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="text-xl font-light text-white mb-2">Drag and drop your file here</h3>
              <p className="text-sm font-light text-white/30 uppercase tracking-widest mb-8">CSV, SQL dump, or JSON</p>
              
              <button className="px-8 py-3 rounded-full bg-white/[0.05] border border-white/10 text-sm font-light tracking-widest uppercase hover:bg-white text-white hover:text-black transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                Browse Files
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
