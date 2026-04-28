"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut", delay: i * 0.12 },
  }),
};

export default function EntrySection() {
  return (
    <section className="relative flex items-center justify-center px-6 py-20 sm:py-32 mb-20 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -bottom-24 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:80px_80px]" />
      </div>

      {/* Subtle top border glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="text-center space-y-12">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.01em] text-white font-[var(--font-jura)]"
        >
          Start your audit
        </motion.h2>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={1}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          {/* Primary button */}
          <Link
            href="/audit"
            id="cta-describe-system"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-sm sm:text-base font-medium tracking-[0.14em] uppercase text-[#0a0a0b] bg-[linear-gradient(120deg,#f2f2ed,#cfcfc7)] rounded-full overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(255,255,255,0.18)] hover:translate-y-[-1px] active:translate-y-[1px]"
          >
            <span className="relative z-10">Describe your system</span>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.5),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>

          {/* Secondary button */}
          <Link
            href="/dataset"
            id="cta-upload-dataset"
            className="inline-flex items-center justify-center px-8 py-4 text-sm sm:text-base font-medium tracking-[0.14em] uppercase text-white/80 border border-white/30 rounded-full transition-all duration-300 hover:border-white/60 hover:text-white hover:shadow-[0_0_30px_rgba(255,255,255,0.08)] hover:translate-y-[-1px] active:translate-y-[1px]"
          >
            Upload dataset
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
