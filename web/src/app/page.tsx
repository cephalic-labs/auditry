"use client";

import { useRouter } from "next/navigation";
import styles from "./landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";
import Link from "next/link";


const PERSONAS = [
  { 
    id: "hr", 
    title: "HR Manager", 
    desc: "Audit hiring decisions for hidden bias before they go live.",
    route: "/audit?persona=hr",
    buttonText: "Start hiring audit"
  },
  { 
    id: "lending", 
    title: "Loan Officer", 
    desc: "Check lending decisions for compliance and fairness risks.",
    route: "/audit?persona=loan", 
    buttonText: "Start lending audit"
  },
  { 
    id: "medical", 
    title: "Hospital Administrator", 
    desc: "Ensure AI systems treat patients fairly and safely.",
    route: "/audit?persona=medical",
    buttonText: "Start medical audit"
  }
];

export default function Home() {
  const router = useRouter();

  return (
    <div>
      <div className={styles.dialInterface}>
        <div className={`${styles.drumPanel} ${styles.landingPanel}`}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>

          <section className={styles.heroAsym}>
            <div className={styles.heroCopyBlock}>
              <h1 className={styles.dialLogo} style={{ fontSize: "3.25rem", margin: 0 }}>AUDITRY</h1>
            </div>
          </section>

          <section className={styles.personaGrid}>
            {PERSONAS.map((p) => (
              <div key={p.id} className={styles.tileOblique}>
                <h3 className={styles.personaTitle}>{p.title}</h3>
                <p className={styles.personaDesc}>{p.desc}</p>
                <button
                  className={styles.facetButton}
                  style={{ width: "100%", marginTop: "0.8rem" }}
                  onClick={() => router.push(p.route)}
                >
                  {p.buttonText}
                </button>
              </div>
            ))}
          </section>

          <div className={styles.homeFooterActions}>
            <Link href="/dataset" className={styles.linkFractal}>
              Or upload a dataset directly →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}