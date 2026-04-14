"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThreeCanvas from "@/components/ThreeCanvas";
import styles from "@/app/landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";

const MESSAGES = [
  "Generating realistic candidate profiles...",
  "Simulating decisions based on your system...",
  "Detecting bias patterns...",
  "Checking regulatory compliance...",
  "Preparing your audit report..."
];

export default function LoadingPage() {
  const router = useRouter();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    // Cycle through messages using optimistic UI
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        if (prev < MESSAGES.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 1800); // Wait 1.8s per message to simulate the 8s LLM pipeline

    // Approximate total time 8-9 seconds, then route to the next step
    const timeout = setTimeout(() => {
       // Temporary redirect. During actual API integration, this will redirect to /report/[id]
       router.push("/report/demo");
    }, (MESSAGES.length * 1800) + 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [router]);

  return (
    <div style={{ position: "relative" }}>
      <ThreeCanvas />
      
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ 
            position: 'relative',
            maxWidth: "640px", 
            margin: "0 auto",
            padding: "5rem 4rem",
            alignItems: "center",
            justifyContent: "center",
            display: "flex",
            flexDirection: "column",
            gap: "3rem",
            textAlign: "center"
        }}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>
          <h1 className={`${styles.dialLogo} ${styles.dialLogoShine}`} style={{ 
              fontSize: "2.5rem", 
              margin: 0,
              opacity: 0.8
          }}>
            AUDITRY
          </h1>
          
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ 
                  height: "3px", 
                  width: "100%", 
                  background: "#1a1a1a", 
                  borderRadius: "2px", 
                  overflow: "hidden",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.8)"
              }}>
                <div style={{ 
                    height: "100%", 
                    background: "linear-gradient(90deg, #555, #ddd)", 
                    width: `${((currentMessageIndex + 1) / MESSAGES.length) * 100}%`,
                    transition: "width 1.8s cubic-bezier(0.4, 0, 0.2, 1)",
                    borderRadius: "2px"
                }}></div>
              </div>

              <div style={{ height: "2rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <p style={{ 
                    color: "#aaa", 
                    fontSize: "1rem", 
                    fontFamily: "var(--font-jura), sans-serif", 
                    letterSpacing: "2px", 
                    margin: 0,
                    textTransform: "uppercase",
                    minHeight: "1.5em", // Prevent jumping
                    transition: "opacity 0.3s ease"
                }}>
                  {MESSAGES[currentMessageIndex]}
                </p>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
