"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "@/app/landing.module.css";
import React from 'react';
import { ModeToggle } from "@/components/mode-toggle";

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
    // In a real implementation this would POST to /api/analyze and then navigate
    // For now we persist to session and push to loading (Step 2)
    router.push("/audit/loading");
  };

  return (
    <div>
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ overflowY: "auto" }}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>
          <div className={styles.dialHeader}>
            <button
                onClick={() => router.push("/")}
                className={styles.backFacet}
                title="Go back"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <h1 className={styles.dialLogo} style={{ fontSize: "2rem", margin: 0 }}>AUDITRY</h1>
            <div className={styles.dialModel}>PATH A : INPUT</div>
          </div>

          <h2 style={{ color: "#eee", fontSize: "1.8rem", marginBottom: "2rem", marginTop: 0 }}>
            Describe your decision system
          </h2>

          <div className={styles.auditGrid}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <label style={{ color: "#9a9a9a", fontSize: "0.75rem", letterSpacing: "0.14rem", textTransform: "uppercase" }}>Domain</label>
                <div className={styles.domainRow}>
                  {DOMAINS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => setDomain(d.id)}
                      className={domain === d.id ? styles.facetButton : styles.facetButtonInverse}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <label style={{ color: "#9a9a9a", fontSize: "0.75rem", letterSpacing: "0.14rem", textTransform: "uppercase" }}>
                  Select attributes to test for bias
                </label>
                <div className={styles.attrGrid}>
                  {ATTRIBUTES.map(attr => (
                    <label
                      key={attr.id}
                      className={`${styles.attrOption} ${attributes.includes(attr.id) ? styles.attrOptionActive : ""}`}
                    >
                      <span className={styles.polygonCheckbox}></span>
                      <span style={{ fontSize: "0.88rem", letterSpacing: "0.08rem" }}>{attr.label}</span>
                      <input
                        type="checkbox"
                        checked={attributes.includes(attr.id)}
                        onChange={() => toggleAttribute(attr.id)}
                        style={{ display: "none" }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", height: "100%" }}>
              <label style={{ color: "#9a9a9a", fontSize: "0.75rem", letterSpacing: "0.14rem", textTransform: "uppercase" }}>System Description</label>
              <textarea
                className={styles.textareaFacet}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Our system screens job applicants based on years of experience, education level, and past company performance ratings. It tends to favour candidates from top-tier universities and those with consistent career growth."
                style={{ flex: 1 }}
              />
            </div>
          </div>

          <div className={styles.instrumentFooter} style={{ justifyContent: "flex-end", marginTop: "3rem" }}>
            <button
                className={styles.drumLever} 
                onClick={handleRunAudit}
                disabled={!description || attributes.length === 0}
                style={{ 
                  padding: "1rem 2.6rem",
                  fontSize: "0.8rem"
                }}
            >
                RUN AUDIT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuditPage() {
  return (
    <React.Suspense fallback={<div style={{ minHeight: "100vh", backgroundColor: "#0a0a0a" }} />}>
      <AuditContent />
    </React.Suspense>
  );
}
