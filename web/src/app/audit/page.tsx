"use client";

import { useState, useEffect, Suspense, type CSSProperties } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, Variants } from "framer-motion";
import Link from "next/link";

const DOMAINS = [
  { id: "hiring", label: "Hiring", persona: "hr" },
  { id: "lending", label: "Lending", persona: "loan" },
  { id: "medical", label: "Medical", persona: "medical" },
  { id: "housing", label: "Housing", persona: "housing" },
];

const ATTRIBUTES = [
  { id: "gender", label: "Gender" },
  { id: "race", label: "Race" },
  { id: "age", label: "Age" },
  { id: "disability", label: "Disability" },
  { id: "name", label: "Name Proxy" },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", delay: i * 0.1 },
  }),
};

function AuditContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const persona = searchParams.get("persona");

  const [domain, setDomain] = useState("hiring");
  const [description, setDescription] = useState("");
  const [attributes, setAttributes] = useState<string[]>(["gender", "race"]);

  // Load from session storage or persona
  useEffect(() => {
    let newDomain = "hiring";
    let isDomainOverridden = false;
    
    if (persona) {
      const match = DOMAINS.find(d => d.persona === persona);
      if (match) {
        newDomain = match.id;
        isDomainOverridden = true;
      }
    }

    const saved = sessionStorage.getItem("auditry_audit_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (parsed.description) setDescription(parsed.description);
        if (parsed.attributes) setAttributes(parsed.attributes);
        // Only load domain from session if we didn't just arrive via a persona link
        if (!isDomainOverridden && parsed.domain) {
          newDomain = parsed.domain;
        }
      } catch {
        // Ignore json parse error
      }
    }
    
    setDomain(newDomain);
  }, [persona]);

  // Save to session storage
  useEffect(() => {
    sessionStorage.setItem("auditry_audit_state", JSON.stringify({
      domain,
      description,
      attributes
    }));
  }, [domain, description, attributes]);

  const toggleAttribute = (attr: string) => {
    setAttributes(prev => 
      prev.includes(attr) 
        ? prev.filter(a => a !== attr)
        : [...prev, attr]
    );
  };

  const handleRunAudit = async () => {
    router.push("/audit/loading");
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
          "--accent-2": "#bfbfb8",
          "--stroke": "rgba(255,255,255,0.14)",
        } as CSSProperties
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 left-[15%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.16),rgba(7,7,8,0))]" />
        <div className="absolute -bottom-40 right-[-120px] h-[480px] w-[520px] bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),rgba(7,7,8,0))]" />
        <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle,rgba(255,255,255,0.25)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[repeating-linear-gradient(120deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_10px)]" />
        <div className="absolute left-1/2 top-20 h-[720px] w-[720px] -translate-x-1/2 rotate-[18deg] rounded-[48px] border border-white/10" />
        <div className="absolute left-1/2 top-24 h-[660px] w-[660px] -translate-x-1/2 rotate-[18deg] rounded-[46px] border border-white/5" />
        <div className="absolute left-1/2 top-10 h-[860px] w-[860px] -translate-x-1/2 rotate-[4deg] rounded-[56px] border border-white/8" />
        <div className="absolute inset-0">
          <div className="absolute left-0 top-1/2 h-px w-full bg-white/6" />
          <div className="absolute top-0 left-1/2 h-full w-px bg-white/6" />
        </div>
        <div className="absolute left-0 right-0 top-0 h-px bg-white/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,rgba(7,7,8,0.9),rgba(7,7,8,0))]" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div aria-hidden="true" className="pointer-events-none absolute -inset-6 hidden lg:block">
          <div className="absolute left-0 top-0 h-6 w-6 border-l border-t border-white/20" />
          <div className="absolute right-0 top-0 h-6 w-6 border-r border-t border-white/20" />
          <div className="absolute left-0 bottom-0 h-6 w-6 border-l border-b border-white/20" />
          <div className="absolute right-0 bottom-0 h-6 w-6 border-r border-b border-white/20" />
          <div className="absolute left-3 top-24 bottom-24 w-px bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.35),transparent)]" />
          <div className="absolute right-3 top-24 bottom-24 w-px bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.2),transparent)]" />
          <div className="absolute left-1/2 top-10 h-px w-[60%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)]" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute left-[-22px] top-32 hidden lg:flex flex-col gap-6">
          <span className="h-px w-6 bg-white/35" />
          <span className="h-px w-4 bg-white/20" />
          <span className="h-px w-8 bg-white/25" />
          <span className="h-px w-5 bg-white/18" />
          <span className="h-px w-7 bg-white/22" />
          <span className="h-px w-4 bg-white/16" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute right-[-18px] top-40 hidden lg:flex flex-col gap-5">
          <span className="h-px w-5 bg-white/20" />
          <span className="h-px w-7 bg-white/24" />
          <span className="h-px w-4 bg-white/18" />
          <span className="h-px w-6 bg-white/22" />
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
          <div className="rounded-full border border-[color:var(--stroke)] px-4 py-2 text-[10px] tracking-[0.35em] uppercase text-[color:var(--dim)]">Path A: Input</div>
        </motion.div>

        {/* Title */}
        <motion.div
           custom={1}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
        >
          <div className="relative">
            <div aria-hidden="true" className="absolute -left-10 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-white/10 blur-3xl" />
            <h1 className="text-4xl md:text-6xl font-light tracking-[0.01em] mb-6 font-[var(--font-jura)] text-white drop-shadow-[0_25px_50px_rgba(255,255,255,0.08)]">
              Describe your decision system
            </h1>
          </div>
          <div className="h-px w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.45),rgba(255,255,255,0.08),transparent)] mb-14" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Column (Domain & Attributes) */}
          <motion.div 
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-5 flex flex-col gap-8"
          >
            {/* Domain Selector */}
            <div className="rounded-[22px] bg-[linear-gradient(135deg,rgba(255,255,255,0.28),rgba(255,255,255,0.02))] p-[1px]">
              <div className="relative flex flex-col gap-4 rounded-[21px] border border-[color:var(--stroke)] bg-[color:var(--panel)] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-xl">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),transparent_60%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-8 h-24 w-24 rounded-full border border-white/10" />
                <div aria-hidden="true" className="pointer-events-none absolute left-5 top-5 h-1 w-14 bg-white/30" />
                <div className="relative">
                  <h3 className="text-xs uppercase tracking-[0.3em] text-[color:var(--dim)]">Domain</h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {DOMAINS.map(d => {
                      const isActive = domain === d.id;
                      return (
                        <button
                          key={d.id}
                          onClick={() => setDomain(d.id)}
                          className={`
                            px-5 py-2.5 rounded-full text-sm font-light tracking-[0.12em] transition-all duration-300 border
                            ${isActive 
                              ? 'bg-[color:var(--accent)] text-[#0a0a0b] border-transparent shadow-[0_16px_30px_rgba(255,255,255,0.18)] translate-y-[-1px]' 
                              : 'bg-[#0e0f11] text-[color:var(--dim)] border-white/10 hover:bg-white/[0.06] hover:text-white'
                            }
                          `}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Protected Attributes */}
            <div className="rounded-[22px] bg-[linear-gradient(135deg,rgba(255,255,255,0.28),rgba(255,255,255,0.02))] p-[1px]">
              <div className="relative flex flex-col gap-4 rounded-[21px] border border-[color:var(--stroke)] bg-[color:var(--panel)] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-xl">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.06),transparent_60%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute -left-10 bottom-6 h-28 w-28 rounded-full border border-white/10" />
                <div aria-hidden="true" className="pointer-events-none absolute left-5 top-5 h-1 w-12 bg-white/25" />
                <div className="relative">
                  <h3 className="text-xs uppercase tracking-[0.3em] text-[color:var(--dim)]">Attributes to test</h3>
                  <div className="mt-4 flex flex-col gap-3">
                    {ATTRIBUTES.map(attr => {
                      const isActive = attributes.includes(attr.id);
                      return (
                        <button 
                          key={attr.id}
                          onClick={() => toggleAttribute(attr.id)}
                          className={`
                            relative flex items-center gap-4 p-4 rounded-xl transition-all duration-300 border text-left overflow-hidden
                            ${isActive 
                              ? 'bg-white/[0.08] border-white/40 text-white shadow-[0_10px_24px_rgba(0,0,0,0.45)]' 
                              : 'bg-[#0e0f11] border-white/10 text-[color:var(--dim)] hover:bg-white/[0.05] hover:text-white'
                            }
                          `}
                        >
                          <span aria-hidden="true" className={`absolute left-0 top-0 h-full w-[2px] ${isActive ? "bg-white" : "bg-white/10"}`} />
                          <div className={`
                            w-5 h-5 rounded flex items-center justify-center border transition-colors
                            ${isActive ? 'border-white bg-white' : 'border-white/20 bg-transparent'}
                          `}>
                            {isActive && (
                              <svg className="w-3.5 h-3.5 text-[#0a0a0b]" viewBox="0 0 14 14" fill="none">
                                <path d="M3 7.5L5.5 10L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                          <span className="text-sm tracking-wide font-light">{attr.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column (Description area) */}
          <motion.div 
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-7 flex flex-col"
          >
            <div className="rounded-[28px] bg-[linear-gradient(150deg,rgba(255,255,255,0.3),rgba(255,255,255,0.02))] p-[1px]">
              <div className="relative rounded-[27px] border border-[color:var(--stroke)] bg-[color:var(--panel-strong)] p-7 md:p-9 shadow-[0_32px_70px_rgba(0,0,0,0.55)] overflow-hidden backdrop-blur-2xl">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.1),transparent_55%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_50%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-10 h-32 w-32 rounded-full border border-white/10" />
                <div aria-hidden="true" className="pointer-events-none absolute left-8 top-8 h-3 w-3 rounded-full bg-white/30" />
                <div aria-hidden="true" className="pointer-events-none absolute left-0 top-16 h-px w-full bg-white/8" />
                <div aria-hidden="true" className="pointer-events-none absolute right-8 bottom-10 h-10 w-10 rounded-[8px] border border-white/15 rotate-12" />
                <div className="relative">
                  <h3 className="text-xs uppercase tracking-[0.3em] text-[color:var(--dim)] mb-6">System Description</h3>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Example: Our system screens job applicants based on years of experience, education level, and past company performance ratings. It tends to favour candidates from top-tier universities and those with consistent career growth."
                    className="w-full min-h-[320px] bg-[#0e0f11] border border-white/10 rounded-2xl p-6 text-white/90 font-light text-base md:text-lg leading-relaxed placeholder:text-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:border-white/40 transition-all resize-y"
                  />

                  <div className="mt-8 flex items-center justify-between gap-4">
                    <div className="h-px flex-1 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)]" />
                    <button 
                      onClick={handleRunAudit}
                      disabled={!description || attributes.length === 0}
                      className="group relative inline-flex items-center justify-center px-10 py-4 text-sm font-medium tracking-[0.18em] uppercase text-[#0a0a0b] bg-[linear-gradient(120deg,#f2f2ed,#cfcfc7)] rounded-full transition-all duration-300 border border-white/10 ring-1 ring-white/20 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_20px_40px_rgba(255,255,255,0.18)] disabled:hover:shadow-none hover:translate-y-[-1px] active:translate-y-[1px]"
                    >
                      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.5),transparent_55%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="relative">Run Audit</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}

export default function AuditPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AuditContent />
    </Suspense>
  );
}
