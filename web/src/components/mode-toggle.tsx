"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import styles from "./mode-toggle.module.css";

export function ModeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={styles.roundButtonContainer}>
        <div className={styles.roundButton}>
          <span className={styles.icon}>◐</span>
        </div>
      </div>
    );
  }

  const currentTheme = resolvedTheme ?? theme;
  const isDark = currentTheme === "dark";

  return (
    <div className={styles.roundButtonContainer}>
      <button 
        className={styles.roundButton} 
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label="Toggle theme"
      >
        <span className={styles.icon}>
          {isDark ? "◐" : "◑"}
        </span>
      </button>
      <div className={styles.buttonTooltip}>
        {isDark ? "Light Mode" : "Dark Mode"}
      </div>
    </div>
  );
}
