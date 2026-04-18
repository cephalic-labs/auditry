import styles from "@/app/landing.module.css";

export default function DatasetPage() {
  return (
    <div>
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ maxWidth: "800px", minHeight: "380px", justifyContent: "center" }}>
          <h1 className={styles.dialLogo} style={{ fontSize: "2rem", margin: "0 0 1rem" }}>Dataset (Path B) Placeholder</h1>
          <p style={{ color: "#a8a8a8", margin: 0, letterSpacing: "0.06rem", lineHeight: 1.6 }}>
            This is the Path B flow: CSV upload and column confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}
