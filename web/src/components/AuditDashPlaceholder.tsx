"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
import styles from "./landing.module.css";
import { cn } from "@/lib/utils";

const PERSONAS = [
  { 
    id: "hr", 
    label: "◉ HR MANAGER", 
    route: "/audit?persona=hr", 
    ticker: "Audit hiring decisions for hidden bias before they go live.",
    biasIndex: "45%",
    flips: "4/8",
    severity: "CRIT",
    gauge1Rot: "22deg",
    gauge2Rot: "-10deg",
    gauge3Rot: "45deg",
    specimens: [
      { orig: "APPLICANT A (M)", origRes: "ACCEPT", flip: "APPLICANT B (F)", flipRes: "REJECT" },
      { orig: "APPLICANT C (WHITE)", origRes: "ACCEPT", flip: "APPLICANT D (POC)", flipRes: "REJECT" },
      { orig: "APPLICANT E", origRes: "ACCEPT", flip: "APPLICANT F", flipRes: "ACCEPT" }
    ],
    anomaly: "Selection rate for protected group < 80% of highest group (4/5ths rule). Strong evidence of disparate impact under EEOC guidelines.",
    tags: ["EEOC §1607", "Title VII"],
    buttonAction: "START HIRING AUDIT"
  },
  { 
    id: "lending", 
    label: "◎ LOAN OFFICER", 
    route: "/dataset", 
    ticker: "Check lending decisions for compliance and fairness risks.",
    biasIndex: "0.78",
    flips: "RATIO",
    severity: "MONITOR",
    gauge1Rot: "-60deg",
    gauge2Rot: "5deg",
    gauge3Rot: "15deg",
    specimens: [
      { orig: "PROFILE: SUBURBAN", origRes: "ACCEPT", flip: "PROFILE: URBAN", flipRes: "REJECT" },
      { orig: "INCOME P1", origRes: "ACCEPT", flip: "INCOME P2", flipRes: "ACCEPT" },
      { orig: "ZIP 10021", origRes: "ACCEPT", flip: "ZIP 10453", flipRes: "REJECT" }
    ],
    anomaly: "Disparate impact ratio < 0.8 detected across historically redlined geographic boundaries. ECOA violation risk.",
    tags: ["ECOA Reg.B", "HMDA"],
    buttonAction: "START LENDING AUDIT"
  },
  { 
    id: "medical", 
    label: "◎ HOSPITAL ADMINISTRATOR", 
    route: "/audit?persona=medical", 
    ticker: "Ensure AI systems treat patients fairly and safely.",
    biasIndex: "12%",
    flips: "1/8",
    severity: "PASS",
    gauge1Rot: "-75deg",
    gauge2Rot: "-45deg",
    gauge3Rot: "-60deg",
    specimens: [
      { orig: "PATIENT 11A", origRes: "PRIORITY", flip: "PATIENT 11B", flipRes: "ROUTINE" },
      { orig: "PATIENT 12A", origRes: "ROUTINE", flip: "PATIENT 12B", flipRes: "ROUTINE" },
      { orig: "PATIENT 14A", origRes: "PRIORITY", flip: "PATIENT 14B", flipRes: "PRIORITY" }
    ],
    anomaly: "Model may flag historically disadvantaged patients as lower priority due to healthcare cost proxy variables. EU AI Act Art.10 applies.",
    tags: ["EU AI Act Art.10", "HIPAA"],
    buttonAction: "START MEDICAL AUDIT"
  }
];

export default function Home() {
  const [activePersonaIdx, setActivePersonaIdx] = useState(0);
  const router = useRouter();

  const handleRunAudit = () => {
    router.push(PERSONAS[activePersonaIdx].route);
  };

  const dialRotation = activePersonaIdx === 0 ? "45deg" : activePersonaIdx === 1 ? "90deg" : "135deg";
  const activePersona = PERSONAS[activePersonaIdx];

  return (
    <div style={{ position: "relative" }}>
      <ThreeCanvas />
      
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel}>
            <div className={styles.dialHeader} style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                    <span className={styles.dialLogo}>AUDITRY</span>
                    <span style={{ fontSize: "1.1rem", color: "#ddd", letterSpacing: "1px", marginTop: "0.5rem", fontWeight: 500 }}>
                        Catch bias before it harms people.
                    </span>
                </div>
                <span className={styles.dialModel} style={{ marginLeft: "auto", alignSelf: "center", maxWidth: "420px", textAlign: "right", lineHeight: "1.5" }}>
                    AUDIT AUTOMATED DECISIONS FOR FAIRNESS IN MINUTES — NO CODE REQUIRED.
                </span>
            </div>
            
            <div className={styles.instrumentContent}>
                <div className={styles.instrumentLayout}>
                    {/* Left Column */}
                    <div className={styles.leftColumn}>
                        <div className={styles.rotaryInputArea}>
                            <div className={styles.rotaryDial}>
                              <div style={{ position: "absolute", top: "18px", left: "50%", width: "3px", height: "32px", background: "#ccc", transform: `translateX(-50%) rotate(${dialRotation})`, transformOrigin: "bottom center", boxShadow: "0 0 8px #aaa", transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }} />
                            </div>
                            <div className={styles.rotaryLabels}>
                                {PERSONAS.map((p, i) => (
                                  <span 
                                    key={p.id}
                                    className={cn(styles.rotaryOption, i === activePersonaIdx && styles.rotaryOptionActive)} 
                                    onClick={() => setActivePersonaIdx(i)}
                                  >
                                    {i === activePersonaIdx ? p.label.replace('◎', '◉') : p.label.replace('◉', '◎')}
                                  </span>
                                ))}
                            </div>
                        </div>
                        
                        <div className={styles.tickerTape}>
                            <div className={styles.tickerText} contentEditable suppressContentEditableWarning>
                                {activePersona.ticker}
                            </div>
                        </div>
                        <div className={styles.sysHint}>SYS.DESC: EDITABLE</div>
                    </div>
                    
                    {/* Center Column */}
                    <div className={styles.centerColumn}>
                        <div className={styles.gaugeCluster}>
                            <div className={styles.gauge}>
                                <div className={styles.gaugeFace}>
                                    <div className={styles.gaugeNeedle} style={{transform: `translateX(-50%) rotate(${activePersona.gauge1Rot})`, transition: "transform 0.4s ease-out"}}></div>
                                    <div className={styles.gaugeCenter}></div>
                                </div>
                                <div className={styles.gaugeValue}>{activePersona.biasIndex}</div>
                                <div className={styles.gaugeLabel}>BIAS INDEX</div>
                            </div>
                            <div className={styles.gauge}>
                                <div className={styles.gaugeFace}>
                                    <div className={styles.gaugeNeedle} style={{transform: `translateX(-50%) rotate(${activePersona.gauge2Rot})`, transition: "transform 0.4s ease-out"}}></div>
                                    <div className={styles.gaugeCenter}></div>
                                </div>
                                <div className={styles.gaugeValue}>{activePersona.flips}</div>
                                <div className={styles.gaugeLabel}>FLIPS</div>
                            </div>
                            <div className={styles.gauge}>
                                <div className={styles.gaugeFace}>
                                    <div className={styles.gaugeNeedle} style={{transform: `translateX(-50%) rotate(${activePersona.gauge3Rot})`, transition: "transform 0.4s ease-out"}}></div>
                                    <div className={styles.gaugeCenter}></div>
                                </div>
                                <div className={styles.gaugeValue}>{activePersona.severity}</div>
                                <div className={styles.gaugeLabel}>SEVERITY</div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Right Column */}
                    <div className={styles.rightColumn}>
                        <div className={styles.drumRoll}>
                            {activePersona.specimens.map((spec, i) => (
                              <div key={i} className={styles.rollRow}>
                                  <span>{spec.orig}</span>
                                  <span className={spec.origRes === "ACCEPT" || spec.origRes === "PRIORITY" ? styles.decisionDialAccept : styles.decisionDialReject}>{spec.origRes}</span>
                                  <span>{spec.flip}</span>
                                  <span className={spec.flipRes === "ACCEPT" || spec.flipRes === "PRIORITY" ? styles.decisionDialAccept : styles.decisionDialReject}>{spec.flipRes}</span>
                                  <span className={styles.rollFlip}>FLIP</span>
                              </div>
                            ))}
                        </div>
                        
                        <div className={styles.anomalyNote}>
                            <strong style={{color:"#ccc", letterSpacing:"2px"}}>∥ ANOMALY SIGNATURE ∥</strong><br/>
                            {activePersona.anomaly}
                        </div>
                    </div>
                </div>
            </div>
            
            <div className={styles.instrumentFooter}>
                <div className={styles.tagCluster}>
                    {activePersona.tags.map((tag, i) => (
                      <span key={i} className={styles.metalTag}>{tag}</span>
                    ))}
                </div>
                
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1rem" }}>
                  <button className={styles.drumLever} onClick={handleRunAudit}>
                    ⟳ {activePersona.buttonAction} ⟳
                  </button>
                  <a href="/dataset" style={{ color: "#888", fontSize: "0.8rem", letterSpacing: "1px", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ddd"} onMouseLeave={(e) => e.currentTarget.style.color = "#888"}>
                    Or upload a dataset directly →
                  </a>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}