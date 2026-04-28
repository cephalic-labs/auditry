"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";

/* ── SVG Icons ──────────────────────────────────────────── */

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function BankIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="10" width="4" height="8" rx="0.5" />
      <rect x="10" y="10" width="4" height="8" rx="0.5" />
      <rect x="17" y="10" width="4" height="8" rx="0.5" />
      <path d="M2 20h20" />
      <path d="M12 4L2 9h20L12 4z" />
    </svg>
  );
}

function HeartPulseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19.5 12.572l-7.5 7.428l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />
      <path d="M5 12h2l2 3l4-6l2 3h4" />
    </svg>
  );
}

/* ── Persona data ───────────────────────────────────────── */

const PERSONAS = [
  {
    id: "hr",
    title: "HR Manager",
    desc: "Audit hiring decisions for hidden bias before they go live.",
    button: "Start hiring audit",
    route: "/audit?persona=hr",
    Icon: UsersIcon,
  },
  {
    id: "lending",
    title: "Loan Officer",
    desc: "Check lending decisions for compliance and fairness risks.",
    button: "Start lending audit",
    route: "/audit?persona=loan",
    Icon: BankIcon,
  },
  {
    id: "medical",
    title: "Hospital Administrator",
    desc: "Ensure AI systems treat patients fairly and safely.",
    button: "Start medical audit",
    route: "/audit?persona=medical",
    Icon: HeartPulseIcon,
  },
] as const;

/* ── Animation variants ─────────────────────────────────── */

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

/* ── Component ──────────────────────────────────────────── */

export default function PersonaCards() {
  return (
    <section className="relative flex flex-col items-center justify-center px-6 py-20 sm:py-32">
      {/* Top divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[40%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Heading */}
      <motion.h2
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="text-3xl sm:text-4xl md:text-5xl font-extralight tracking-tight text-white mb-16 sm:mb-20 text-center"
      >
        Choose your domain
      </motion.h2>

      {/* Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-5xl w-full"
      >
        {PERSONAS.map((p) => (
          <motion.div
            key={p.id}
            variants={cardVariants}
            className="group relative flex flex-col rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8 sm:p-10 transition-colors duration-300 hover:border-white/[0.12] hover:bg-white/[0.04]"
          >
            {/* Icon */}
            <p.Icon className="w-8 h-8 text-white/40 mb-6 transition-colors duration-300 group-hover:text-white/70" />

            {/* Title */}
            <h3 className="text-lg sm:text-xl font-normal tracking-wide text-white mb-3">
              {p.title}
            </h3>

            {/* Description */}
            <p className="text-sm sm:text-base font-light leading-relaxed text-white/45 mb-8 flex-1">
              {p.desc}
            </p>

            {/* Button */}
            <Link
              href={p.route}
              id={`cta-${p.id}-audit`}
              className="inline-flex items-center justify-center w-full px-6 py-3.5 text-xs sm:text-sm font-medium tracking-[0.1em] uppercase text-black bg-white rounded-full transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.12)] hover:scale-[1.03] active:scale-[0.98]"
            >
              {p.button}
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Dataset upload link */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        className="mt-12 sm:mt-16"
      >
        <Link
          href="/dataset"
          id="cta-upload-dataset"
          className="text-sm sm:text-base font-light tracking-[0.04em] text-white/35 transition-colors duration-300 hover:text-white/70"
        >
          Or upload a dataset directly →
        </Link>
      </motion.div>
    </section>
  );
}
