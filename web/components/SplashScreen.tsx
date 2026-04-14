"use client";

import { useEffect, useState } from "react";
import styles from "./SplashScreen.module.css";

export default function SplashScreen() {
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(true);
  const [isFast, setIsFast] = useState(false);

  useEffect(() => {
    setMounted(true);
    let speedFast = false;
    
    // Check if this is a reload within the same tab session
    const hasSeen = sessionStorage.getItem("hasSeenSplash");
    if (hasSeen) {
      speedFast = true;
      setIsFast(true);
    } else {
      sessionStorage.setItem("hasSeenSplash", "true");
    }

    const timeoutDur = speedFast ? 1800 : 3600;

    const timer = setTimeout(() => {
      setShow(false);
    }, timeoutDur); 

    return () => clearTimeout(timer);
  }, []);

  if (!mounted || !show) return null;

  const animationVars = isFast
    ? {
        "--fade-in": "0.3s",
        "--shine-dur": "1.25s",
        "--shine-delay": "0.2s",
        "--out-delay": "1.5s",
        "--out-dur": "0.3s",
      }
    : {};

  return (
    <div className={styles.container} style={animationVars as React.CSSProperties}>
      <div className={styles.dialLogo}>AUDITRY</div>
    </div>
  );
}
