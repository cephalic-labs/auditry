"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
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
    <div style={{ position: "relative" }}>
      <ThreeCanvas />
      
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ 
            position: 'relative',
            margin: "0 auto",
            padding: "3.5rem 4rem",
            justifyContent: "flex-start",
            maxHeight: "calc(100vh - 4rem)",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column"
        }}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>
          <div className={styles.dialHeader}>
            <button 
                onClick={() => router.push('/')}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#888",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.5rem",
                  transition: "color 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = "#eee"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#888"}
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

          <h2 style={{ color: "#eee", fontSize: "1.8rem", fontWeight: 300, marginBottom: "2.5rem", marginTop: 0 }}>
            Describe your decision system
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "4rem", flex: 1 }}>
            {/* Left Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
              {/* Domain Selector */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <label style={{ color: "#888", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase" }}>Domain</label>
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  {DOMAINS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => setDomain(d.id)}
                      style={{
                        background: domain === d.id ? "linear-gradient(145deg, #3a3a3a, #222)" : "rgba(0,0,0,0.4)",
                        border: `1px solid ${domain === d.id ? '#555' : '#2a2a2a'}`,
                        borderRadius: "8px",
                        padding: "0.8rem 1.5rem",
                        color: domain === d.id ? "#fff" : "#777",
                        cursor: "pointer",
                        boxShadow: domain === d.id ? "0 4px 10px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.1)" : "none",
                        transition: "all 0.2s",
                        fontFamily: "var(--font-jura), sans-serif",
                        letterSpacing: "1px"
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Protected Attributes */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <label style={{ color: "#888", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase" }}>
                  Select attributes to test for bias
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem" }}>
                  {ATTRIBUTES.map(attr => (
                    <label 
                      key={attr.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        padding: "1rem",
                        background: attributes.includes(attr.id) ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.3)",
                        border: `1px solid ${attributes.includes(attr.id) ? '#4a4a4a' : '#2a2a2a'}`,
                        borderRadius: "8px",
                        cursor: "pointer",
                        color: attributes.includes(attr.id) ? "#ddd" : "#777",
                        transition: "all 0.2s",
                        boxShadow: attributes.includes(attr.id) ? "inset 0 1px 3px rgba(0,0,0,0.5)" : "none",
                      }}
                    >
                      <div style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "4px",
                        border: `1px solid ${attributes.includes(attr.id) ? '#888' : '#444'}`,
                        background: attributes.includes(attr.id) ? '#444' : 'transparent',
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0
                      }}>
                        {attributes.includes(attr.id) && (
                          <div style={{ width: "10px", height: "10px", background: "#fff", borderRadius: "2px" }} />
                        )}
                      </div>
                      <span style={{ fontSize: "0.95rem", letterSpacing: "1px" }}>{attr.label}</span>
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

            {/* Right Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", height: "100%" }}>
              <label style={{ color: "#888", fontSize: "0.85rem", letterSpacing: "2px", textTransform: "uppercase" }}>System Description</label>
              <textarea
                className={styles.tickerTape}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: Our system screens job applicants based on years of experience, education level, and past company performance ratings. It tends to favour candidates from top-tier universities and those with consistent career growth."
                style={{
                  color: "#eee",
                  fontFamily: "var(--font-jura), sans-serif",
                  fontSize: "1rem",
                  flex: 1, // Let it fill the height of the column
                  resize: "vertical",
                  width: "100%",
                }}
              />
            </div>
            
          </div>

          <div className={styles.instrumentFooter} style={{ justifyContent: "flex-end", marginTop: "3rem" }}>
            <button 
                className={styles.drumLever} 
                onClick={handleRunAudit}
                disabled={!description || attributes.length === 0}
                style={{ 
                  opacity: (!description || attributes.length === 0) ? 0.5 : 1,
                  cursor: (!description || attributes.length === 0) ? "not-allowed" : "pointer",
                  padding: "1.2rem 3rem", 
                  fontSize: "1rem" 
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
