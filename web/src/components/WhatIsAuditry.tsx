"use client";

import { motion, Variants } from "framer-motion";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut", delay: i * 0.15 },
  }),
};

export default function WhatIsAuditry() {
  return (
    <section className="relative flex items-center justify-center px-6 py-20 sm:py-32 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-[320px] w-[320px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.12),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:72px_72px]" />
        <div className="absolute left-1/2 top-6 h-px w-[55%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)]" />
      </div>

      {/* Subtle top border glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-2xl mx-auto text-center space-y-10">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="text-3xl sm:text-4xl md:text-5xl font-light tracking-[0.01em] text-white leading-tight font-[var(--font-jura)]"
        >
          AI systems make decisions every day.
        </motion.h2>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={1}
          className="text-base sm:text-lg md:text-xl font-light leading-relaxed text-white/60"
        >
          From hiring pipelines to lending algorithms and clinical risk scores,
          automated systems shape outcomes that affect real lives. The decisions
          they make are fast, scalable — and often invisible.
        </motion.p>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={2}
          className="text-base sm:text-lg md:text-xl font-light leading-relaxed text-white/60"
        >
          Bias can emerge from historical patterns in training data, proxy
          variables, or imbalanced representation — compounding inequities at
          scale without anyone noticing.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={3}
          className="pt-4"
        >
          <p className="text-lg sm:text-xl md:text-2xl font-light tracking-wide text-white/90">
            Auditry helps you detect bias before it affects real people.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
