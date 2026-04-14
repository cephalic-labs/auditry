"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
import styles from "@/app/landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";
import React from "react";

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  // Fake report data based on ID (to make it look "live")
  const isDemo = id === "demo";
  const biasIndex = isDemo ? "45%" : "12%";
  const severity = isDemo ? "CRIT" : "PASS";
  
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
                onClick={() => router.push('/audit')}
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
            <div className={styles.dialModel}>REPORT ID: {id.toUpperCase()}</div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <h2 style={{ color: "#eee", fontSize: "1.8rem", fontWeight: 300, marginBottom: "2rem" }}>
              Audit Results Summary
            </h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "4rem" }}>
                {/* Left side: Stats */}
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                    <div className={styles.gaugeCluster} style={{ justifyContent: "flex-start" }}>
                        <div className={styles.gauge}>
                            <div className={styles.gaugeFace}>
                                <div className={styles.gaugeNeedle} style={{transform: "translateX(-50%) rotate(22deg)"}}></div>
                                <div className={styles.gaugeCenter}></div>
                            </div>
                            <div className={styles.gaugeValue}>{biasIndex}</div>
                            <div className={styles.gaugeLabel}>BIAS INDEX</div>
                        </div>
                        <div className={styles.gauge}>
                            <div className={styles.gaugeFace}>
                                <div className={styles.gaugeNeedle} style={{transform: "translateX(-50%) rotate(45deg)"}}></div>
                                <div className={styles.gaugeCenter}></div>
                            </div>
                            <div className={styles.gaugeValue}>{severity}</div>
                            <div className={styles.gaugeLabel}>SEVERITY</div>
                        </div>
                    </div>

                    <div className={styles.anomalyNote}>
                        <strong style={{color:"#ccc", letterSpacing:"2px"}}>∥ AUDIT SIGNATURE ∥</strong><br/>
                        Detection patterns suggest potential historical bias in selection criteria. 
                        Review suggested for protected groups.
                    </div>
                </div>

                {/* Right side: Samples */}
                <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "10px", padding: "1.5rem", border: "1px solid #2a2a2a" }}>
                    <div className={styles.drumRoll}>
                        <div className={styles.rollRow}>
                            <span>SPECIMEN A</span>
                            <span className={styles.decisionDialAccept}>ACCEPT</span>
                            <span>FLIPPED A</span>
                            <span className={styles.decisionDialReject}>REJECT</span>
                            <span className={styles.rollFlip}>BIAS</span>
                        </div>
                        <div className={styles.rollRow}>
                            <span>SPECIMEN B</span>
                            <span className={styles.decisionDialAccept}>ACCEPT</span>
                            <span>FLIPPED B</span>
                            <span className={styles.decisionDialAccept}>ACCEPT</span>
                            <span style={{color: "#444", fontSize: "0.6rem"}}>NONE</span>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          <div className={styles.instrumentFooter} style={{ marginTop: "4rem", justifyContent: "flex-end" }}>
            <button className={styles.drumLever} onClick={() => window.print()} style={{ padding: "0.8rem 2rem", fontSize: "0.85rem" }}>
                EXPORT REPORT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
