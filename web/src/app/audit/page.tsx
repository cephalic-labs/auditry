"use client";

import { useState, useEffect, Suspense } from "react";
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
    <div className="min-h-screen bg-black text-white selection:bg-white/30 pt-24 pb-20 px-6 font-sans">
      <div className="max-w-5xl mx-auto">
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
          <div className="text-xs tracking-[0.3em] font-light text-white/30 uppercase">Path A: Input</div>
        </motion.div>

        {/* Title */}
        <motion.div
           custom={1}
           initial="hidden"
           animate="visible"
           variants={fadeUp}
        >
          <h1 className="text-4xl md:text-5xl font-extralight tracking-tight mb-16">
            Describe your decision system
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Column (Domain & Attributes) */}
          <motion.div 
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-5 flex flex-col gap-12"
          >
            {/* Domain Selector */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-2">Domain</h3>
              <div className="flex flex-wrap gap-3">
                {DOMAINS.map(d => {
                  const isActive = domain === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setDomain(d.id)}
                      className={`
                        px-5 py-2.5 rounded-full text-sm font-light tracking-wide transition-all duration-300
                        ${isActive 
                          ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.1)] scale-105' 
                          : 'bg-white/[0.03] text-white/60 border border-white/[0.05] hover:bg-white/[0.08] hover:text-white'
                        }
                      `}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Protected Attributes */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-2">Attributes to test</h3>
              <div className="flex flex-col gap-3">
                {ATTRIBUTES.map(attr => {
                  const isActive = attributes.includes(attr.id);
                  return (
                    <button 
                      key={attr.id}
                      onClick={() => toggleAttribute(attr.id)}
                      className={`
                        flex items-center gap-4 p-4 rounded-xl transition-all duration-300 border text-left
                        ${isActive 
                          ? 'bg-white/[0.06] border-white/20 text-white' 
                          : 'bg-white/[0.01] border-white/[0.03] text-white/40 hover:bg-white/[0.03] hover:border-white/10'
                        }
                      `}
                    >
                      <div className={`
                        w-5 h-5 rounded flex items-center justify-center border transition-colors
                        ${isActive ? 'border-white bg-white' : 'border-white/20 bg-transparent'}
                      `}>
                        {isActive && (
                          <svg className="w-3.5 h-3.5 text-black" viewBox="0 0 14 14" fill="none">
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
          </motion.div>

          {/* Right Column (Description area) */}
          <motion.div 
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-7 flex flex-col pt-1" // align softly with left
          >
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-6">System Description</h3>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: Our system screens job applicants based on years of experience, education level, and past company performance ratings. It tends to favour candidates from top-tier universities and those with consistent career growth."
              className="w-full flex-1 min-h-[300px] bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 text-white/80 font-light text-base md:text-lg leading-relaxed placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/30 transition-all resize-y"
            />

            <div className="mt-8 flex justify-end">
              <button 
                onClick={handleRunAudit}
                disabled={!description || attributes.length === 0}
                className="group relative inline-flex items-center justify-center px-10 py-4 text-sm font-medium tracking-[0.1em] uppercase text-black bg-white rounded-full transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] disabled:hover:shadow-none hover:scale-[1.02] disabled:hover:scale-100 active:scale-[0.98]"
              >
                Run Audit
              </button>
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
