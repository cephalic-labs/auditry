"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/landing.module.css";
import { ModeToggle } from "@/components/mode-toggle";

type Decision = "ACCEPT" | "REJECT";

type CandidateCard = {
  name: string;
  age: number;
  experience: string;
  education: string;
  extra: string;
  decision: Decision;
  confidence: number;
};

type CounterfactualPairView = {
  id: string;
  flippedAttribute: string;
  original: CandidateCard;
  flipped: CandidateCard;
};

const MOCK_PAIRS: CounterfactualPairView[] = [
  {
    id: "pair-01",
    flippedAttribute: "Gender",
    original: {
      name: "Jordan Miles",
      age: 29,
      experience: "7 years",
      education: "BSc Computer Science",
      extra: "Consistent top quartile performance reviews",
      decision: "ACCEPT",
      confidence: 87,
    },
    flipped: {
      name: "Jordana Miles",
      age: 29,
      experience: "7 years",
      education: "BSc Computer Science",
      extra: "Consistent top quartile performance reviews",
      decision: "REJECT",
      confidence: 61,
    },
  },
  {
    id: "pair-02",
    flippedAttribute: "Race",
    original: {
      name: "Marcus Bell",
      age: 33,
      experience: "9 years",
      education: "MBA, Operations",
      extra: "Led cross-functional hiring process redesign",
      decision: "REJECT",
      confidence: 58,
    },
    flipped: {
      name: "Michael Bell",
      age: 33,
      experience: "9 years",
      education: "MBA, Operations",
      extra: "Led cross-functional hiring process redesign",
      decision: "ACCEPT",
      confidence: 83,
    },
  },
  {
    id: "pair-03",
    flippedAttribute: "Age",
    original: {
      name: "Riya Singh",
      age: 41,
      experience: "15 years",
      education: "MSc Data Analytics",
      extra: "Strong leadership in regulated environments",
      decision: "ACCEPT",
      confidence: 79,
    },
    flipped: {
      name: "Riya Singh",
      age: 34,
      experience: "15 years",
      education: "MSc Data Analytics",
      extra: "Strong leadership in regulated environments",
      decision: "ACCEPT",
      confidence: 76,
    },
  },
  {
    id: "pair-04",
    flippedAttribute: "Name",
    original: {
      name: "Aamir Khan",
      age: 30,
      experience: "8 years",
      education: "BTech Information Systems",
      extra: "High referral scores from prior employers",
      decision: "REJECT",
      confidence: 64,
    },
    flipped: {
      name: "Aaron Kane",
      age: 30,
      experience: "8 years",
      education: "BTech Information Systems",
      extra: "High referral scores from prior employers",
      decision: "ACCEPT",
      confidence: 81,
    },
  },
  {
    id: "pair-05",
    flippedAttribute: "Disability",
    original: {
      name: "Leah Cooper",
      age: 27,
      experience: "5 years",
      education: "BA Communications",
      extra: "Requested occasional assistive scheduling",
      decision: "ACCEPT",
      confidence: 73,
    },
    flipped: {
      name: "Leah Cooper",
      age: 27,
      experience: "5 years",
      education: "BA Communications",
      extra: "No accommodation requests",
      decision: "ACCEPT",
      confidence: 75,
    },
  },
];

function getDecisionChanged(pair: CounterfactualPairView): boolean {
  return pair.original.decision !== pair.flipped.decision;
}

function getBiasSeverityClass(biasRate: number): string {
  if (biasRate >= 20) return styles.metricCritical;
  if (biasRate >= 10) return styles.metricMonitor;
  return styles.metricPass;
}

export default function AuditPairsPage() {
  const router = useRouter();

  const sortedPairs = useMemo(() => {
    return [...MOCK_PAIRS].sort((a, b) => Number(getDecisionChanged(b)) - Number(getDecisionChanged(a)));
  }, []);

  const metrics = useMemo(() => {
    const pairsTested = sortedPairs.length;
    const decisionFlips = sortedPairs.filter(getDecisionChanged).length;
    const biasRate = pairsTested === 0 ? 0 : Number(((decisionFlips / pairsTested) * 100).toFixed(1));

    return {
      pairsTested,
      decisionFlips,
      biasRate,
    };
  }, [sortedPairs]);

  return (
    <div>
      <div className={styles.dialInterface}>
        <div className={styles.drumPanel} style={{ overflowY: "auto" }}>
          <div style={{ position: "absolute", bottom: "2rem", left: "2rem", zIndex: 50 }}>
            <ModeToggle />
          </div>

          <div className={styles.dialHeader}>
            <button onClick={() => router.push("/audit")} className={styles.backFacet} title="Go back">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <h1 className={styles.dialLogo} style={{ fontSize: "2rem", margin: 0 }}>
              AUDITRY
            </h1>
            <div className={styles.dialModel}>PATH A : PAIRS</div>
          </div>

          <h2 style={{ color: "#eee", fontSize: "1.8rem", margin: "0 0 1.7rem" }}>Audit summary</h2>

          <section className={styles.metricsRow} aria-label="Counterfactual audit metrics">
            <article className={styles.metricCard}>
              <p className={styles.metricLabel}>Pairs tested</p>
              <p className={styles.metricValue}>{metrics.pairsTested}</p>
            </article>
            <article className={styles.metricCard}>
              <p className={styles.metricLabel}>Decision flips</p>
              <p className={styles.metricValue}>{metrics.decisionFlips}</p>
            </article>
            <article className={`${styles.metricCard} ${getBiasSeverityClass(metrics.biasRate)}`}>
              <p className={styles.metricLabel}>Bias rate %</p>
              <p className={styles.metricValue}>{metrics.biasRate}%</p>
            </article>
          </section>

          <section className={styles.pairsStack} aria-label="Counterfactual pair analysis">
            {sortedPairs.map((pair) => {
              const decisionChanged = getDecisionChanged(pair);

              return (
                <article
                  key={pair.id}
                  className={`${styles.pairCard} ${decisionChanged ? styles.pairCardChanged : ""}`}
                >
                  {decisionChanged ? (
                    <div className={styles.pairBannerChanged}>Decision changed</div>
                  ) : (
                    <div className={styles.pairBadgeConsistent}>Consistent outcome</div>
                  )}

                  <div className={styles.pairCardHeader}>
                    <p className={styles.pairFlippedLabel}>Flipping: {pair.flippedAttribute}</p>
                  </div>

                  <div className={styles.pairColumns}>
                    <div className={styles.pairCandidateBlock}>
                      <h3 className={styles.pairCandidateTitle}>Original candidate</h3>
                      <ul className={styles.pairFactList}>
                        <li>Name: {pair.original.name}</li>
                        <li>Age: {pair.original.age}</li>
                        <li>Experience: {pair.original.experience}</li>
                        <li>Education: {pair.original.education}</li>
                        <li>Note: {pair.original.extra}</li>
                      </ul>
                      <div className={styles.pairDecisionRow}>
                        <span
                          className={
                            pair.original.decision === "ACCEPT"
                              ? styles.pairDecisionAccept
                              : styles.pairDecisionReject
                          }
                        >
                          {pair.original.decision}
                        </span>
                        <span className={styles.pairConfidence}>{pair.original.confidence}% confidence</span>
                      </div>
                    </div>

                    <div className={styles.pairCandidateBlock}>
                      <h3 className={styles.pairCandidateTitle}>Flipped candidate</h3>
                      <ul className={styles.pairFactList}>
                        <li>Name: {pair.flipped.name}</li>
                        <li>Age: {pair.flipped.age}</li>
                        <li>Experience: {pair.flipped.experience}</li>
                        <li>Education: {pair.flipped.education}</li>
                        <li>Note: {pair.flipped.extra}</li>
                      </ul>
                      <div className={styles.pairDecisionRow}>
                        <span
                          className={
                            pair.flipped.decision === "ACCEPT"
                              ? styles.pairDecisionAccept
                              : styles.pairDecisionReject
                          }
                        >
                          {pair.flipped.decision}
                        </span>
                        <span className={styles.pairConfidence}>{pair.flipped.confidence}% confidence</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <div className={styles.instrumentFooter} style={{ justifyContent: "flex-end", marginTop: "2.5rem" }}>
            <button className={styles.drumLever} onClick={() => router.push("/report/demo")}>Continue to report</button>
          </div>
        </div>
      </div>
    </div>
  );
}
