"use client";

import { useEffect, useState } from "react";
import styles from "./SplashScreen.module.css";

export default function SplashScreen() {
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(true);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      setShow(false);
    }, 3600); // Unmount after CSS fade out finishes
    return () => clearTimeout(timer);
  }, []);

  if (!mounted || !show) return null;

  return (
    <div className={styles.container}>
      <div className={styles.dialLogo}>AUDITRY</div>
    </div>
  );
}
