"use client";

import { useRouter } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
import styles from "@/app/landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";
import React from "react";

export default function ReportLookupPage() {
  const router = useRouter();
  const [reportId, setReportId] = React.useState("");

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportId.trim()) {
      router.push(`/report/${reportId}`);
    }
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
            maxWidth: "600px",
            display: "flex",
            flexDirection: "column"
        }}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>

          <div className={styles.dialHeader}>
            <button 
                onClick={() => router.back()}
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
            <div className={styles.dialModel}>REPORT LOOKUP</div>
          </div>

          <div style={{ marginTop: "3rem" }}>
            <h2 style={{ color: "#eee", fontSize: "1.8rem", fontWeight: 300, marginBottom: "1rem" }}>
              Access an Audit
            </h2>
            <p style={{ color: "#aaa", marginBottom: "2.5rem", letterSpacing: "1px" }}>
              Enter a unique report ID to retrieve the machine signature and bias analysis.
            </p>

            <form onSubmit={handleLookup} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <input 
                    type="text" 
                    value={reportId}
                    onChange={(e) => setReportId(e.target.value)}
                    placeholder="REPORT-ID-XXXX"
                    className={styles.tickerTape}
                    style={{ 
                        width: "100%", 
                        fontSize: "1.2rem", 
                        padding: "1rem",
                        textAlign: "center"
                    }}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
                    <button type="submit" className={styles.drumLever} style={{ padding: "1rem 3rem" }}>
                        ACCESS
                    </button>
                </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
