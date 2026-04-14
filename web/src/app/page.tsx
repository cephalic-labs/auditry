"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
import styles from "./landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";


const PERSONAS = [
  { 
    id: "hr", 
    title: "HR MANAGER", 
    desc: "Audit hiring decisions for hidden bias before they go live.",
    route: "/audit?persona=hr",
    buttonText: "START HIRING AUDIT"
  },
  { 
    id: "lending", 
    title: "LOAN OFFICER", 
    desc: "Check lending decisions for compliance and fairness risks.",
    route: "/audit?persona=loan", 
    buttonText: "START LENDING AUDIT"
  },
  { 
    id: "medical", 
    title: "HOSPITAL ADMINISTRATOR", 
    desc: "Ensure AI systems treat patients fairly and safely.",
    route: "/audit?persona=medical",
    buttonText: "START MEDICAL AUDIT"
  }
];

export default function Home() {
  const router = useRouter();

  return (
    <div style={{ position: "relative" }}>
      <ThreeCanvas />
      
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ position: 'relative', alignItems: 'center', justifyContent: 'center', gap: '3.5rem', padding: '4rem' }}>
            <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
              <ModeToggle />
            </div>
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "1.2rem", marginBottom: "1rem" }}>
                <h1 className={styles.dialLogo} style={{ fontSize: "3.5rem", margin: 0 }}>AUDITRY</h1>
                <h2 style={{ color: "#eee", fontSize: "2rem", fontWeight: 300, margin: 0 }}>Catch bias before it harms people.</h2>
                <p style={{ color: "#aaa", fontSize: "1.1rem", letterSpacing: "1px", fontWeight: 400, margin: 0 }}>
                    Audit automated decisions for fairness in minutes — no code required.
                </p>
            </div>
            
            <div style={{ display: "flex", gap: "2rem", width: "100%", justifyContent: "center", flexWrap: "wrap", zIndex: 10 }}>
                {PERSONAS.map((p) => (
                    <div key={p.id} style={{ 
                        background: "rgba(0,0,0,0.45)", 
                        border: "1px solid #2a2a2a", 
                        borderRadius: "30px", 
                        padding: "2.5rem 2rem", 
                        width: "340px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "1.5rem",
                        boxShadow: "inset 0 2px 10px rgba(0,0,0,0.8), 0 10px 30px rgba(0,0,0,0.6)",
                        backdropFilter: "blur(4px)"
                    }}>
                        <h3 style={{ color: "#ddd", fontSize: "1.1rem", letterSpacing: "3px", borderBottom: "2px solid #333", paddingBottom: "1.2rem", margin: 0 }}>
                            {p.title}
                        </h3>
                        <p style={{ color: "#999", fontSize: "0.95rem", lineHeight: "1.6", flex: 1, margin: 0 }}>
                            {p.desc}
                        </p>
                        <button 
                            className={styles.drumLever} 
                            style={{ padding: "1rem", fontSize: "0.75rem", width: "100%", marginTop: "1rem" }}
                            onClick={() => router.push(p.route)}
                        >
                            {p.buttonText}
                        </button>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: "1.5rem", zIndex: 10 }}>
                <Link href="/dataset" style={{ color: "#777", fontSize: "0.9rem", letterSpacing: "1px", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ddd"} onMouseLeave={(e) => e.currentTarget.style.color = "#777"}>
                    Or upload a dataset directly →
                </Link>
            </div>
        </div>
      </div>
    </div>
  );
}