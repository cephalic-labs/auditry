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
    <section className="relative flex items-center justify-center px-6 py-20 sm:py-32 mb-20">
      {/* Subtle top border glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="text-center space-y-12">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="text-3xl sm:text-4xl md:text-5xl font-extralight tracking-tight text-white"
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
            className="group relative inline-flex items-center justify-center px-8 py-4 text-sm sm:text-base font-medium tracking-[0.1em] uppercase text-black bg-white rounded-full overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="relative z-10">Describe your system</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-200 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>

          {/* Secondary button */}
          <Link
            href="/dataset"
            id="cta-upload-dataset"
            className="inline-flex items-center justify-center px-8 py-4 text-sm sm:text-base font-medium tracking-[0.1em] uppercase text-white/80 border border-white/20 rounded-full transition-all duration-300 hover:border-white/50 hover:text-white hover:shadow-[0_0_30px_rgba(255,255,255,0.06)] hover:scale-[1.03] active:scale-[0.98]"
          >
            Upload dataset
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
