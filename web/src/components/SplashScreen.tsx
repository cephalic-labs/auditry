"use client";

import { useEffect, useState } from "react";
import styles from "./SplashScreen.module.css";

export default function SplashScreen() {
  const [show, setShow] = useState(true);
  const [isFast, setIsFast] = useState(false);

  useEffect(() => {
    let speedFast = false;

    // Check if this is a reload within the same tab session
    const hasSeen = sessionStorage.getItem("hasSeenSplash");
    if (hasSeen) {
      speedFast = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsFast(true);
    } else {
      sessionStorage.setItem("hasSeenSplash", "true");
    }

    const timeoutDur = speedFast ? 1900 : 4000;

    const timer = setTimeout(() => {
      setShow(false);
    }, timeoutDur);

    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  const animationVars = isFast
    ? {
      "--fade-in": "0.3s",
      "--shine-dur": "1.25s",
      "--shine-delay": "0.2s",
      "--logo-out-delay": "1.1s",
      "--logo-out-dur": "0.3s",
      "--out-delay": "1.4s",
      "--out-dur": "0.4s",
    }
    : {};

  return (
    <div className={`${styles.container} transition-[filter] duration-700 dark:invert-0 invert dark:hue-rotate-0 hue-rotate-180`} style={animationVars as React.CSSProperties}>
      <div className={styles.dialLogo}>AUDITRY</div>
    </div>
  );
}
