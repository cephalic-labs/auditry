"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

/* ── Config ─────────────────────────────────────────────── */
const LERP = 0.1;

/** Clamp and remap a value from [inMin, inMax] → [outMin, outMax] */
function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
) {
  const t = Math.min(Math.max((value - inMin) / (inMax - inMin), 0), 1);
  return outMin + t * (outMax - outMin);
}

/* ── Scroll phases ──────────────────────────────────────────
   0.00 – 0.05  Title "Auditry" visible from start
   0.05 – 0.18  Tagline fades in
   0.22 – 0.38  Title + tagline fade out
   0.42 – 0.72  Approved / Rejected split (green/red in video)
   0.76 – 0.92  Purpose statement
   0.92 – 1.00  Fade to dark
   ─────────────────────────────────────────────────────────── */

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  const [scrollFraction, setScrollFraction] = useState(0);

  const targetTime = useRef(0);
  const currentTime = useRef(0);
  const loopId = useRef<number | null>(null);
  const fractionRef = useRef(0);

  /* ── rAF loop: lerps video time + throttled state push ── */
  useEffect(() => {
    let lastPush = 0;

    const tick = () => {
      const video = videoRef.current;
      if (video && video.duration) {
        const diff = targetTime.current - currentTime.current;
        if (Math.abs(diff) > 0.016) {
          currentTime.current += diff * LERP;
          video.currentTime = currentTime.current;
        }
      }

      const now = performance.now();
      if (now - lastPush > 33) {
        setScrollFraction(fractionRef.current);
        lastPush = now;
      }

      loopId.current = requestAnimationFrame(tick);
    };

    loopId.current = requestAnimationFrame(tick);
    return () => {
      if (loopId.current) cancelAnimationFrame(loopId.current);
    };
  }, []);

  /* ── Scroll handler ── */
  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      const video = videoRef.current;
      if (!section || !video || !video.duration) return;

      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const f = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      fractionRef.current = f;
      targetTime.current = video.duration * f;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Derived visuals ── */
  const f = scrollFraction;

  // Video zoom
  const videoScale = remap(f, 0, 1, 1.12, 1.0);

  // Overlay arc
  const overlayOpacity =
    f < 0.05
      ? 0.7
      : f < 0.42
        ? remap(f, 0.05, 0.42, 0.7, 0.55)
        : f < 0.72
          ? remap(f, 0.42, 0.72, 0.55, 0.25) // lightest during split reveal
          : remap(f, 0.72, 1, 0.25, 0.85);

  // ── Title "Auditry": visible immediately, fades out 0.25–0.40
  const titleOpacity = f < 0.25 ? 1 : remap(f, 0.25, 0.40, 1, 0);
  const titleY = f < 0.25 ? 0 : remap(f, 0.25, 0.40, 0, -50);
  const titleSpacing = remap(f, 0, 0.35, 0.22, 0.12);

  // ── Tagline: appears 0.06–0.16, holds, fades 0.25–0.40
  const taglineOpacity =
    f < 0.06
      ? 0
      : f < 0.16
        ? remap(f, 0.06, 0.16, 0, 0.7)
        : f < 0.25
          ? 0.7
          : remap(f, 0.25, 0.40, 0.7, 0);
  const taglineY =
    f < 0.06 ? 24 : f < 0.16 ? remap(f, 0.06, 0.16, 24, 0) : f < 0.25 ? 0 : remap(f, 0.25, 0.40, 0, -30);

  // ── Approved / Rejected split: appears 0.42–0.55, holds 0.55–0.72, fades 0.72–0.82
  const splitOpacity =
    f < 0.42
      ? 0
      : f < 0.55
        ? remap(f, 0.42, 0.55, 0, 1)
        : f < 0.72
          ? 1
          : remap(f, 0.72, 0.82, 1, 0);
  const approvedX =
    f < 0.42 ? -60 : f < 0.55 ? remap(f, 0.42, 0.55, -60, 0) : 0;
  const rejectedX =
    f < 0.42 ? 60 : f < 0.55 ? remap(f, 0.42, 0.55, 60, 0) : 0;
  const splitTaglineOpacity =
    f < 0.50
      ? 0
      : f < 0.60
        ? remap(f, 0.50, 0.60, 0, 0.8)
        : f < 0.72
          ? 0.8
          : remap(f, 0.72, 0.82, 0.8, 0);

  // ── Purpose: appears 0.78–0.88, holds, fades 0.92–1.0
  const purposeOpacity =
    f < 0.78
      ? 0
      : f < 0.88
        ? remap(f, 0.78, 0.88, 0, 1)
        : f < 0.92
          ? 1
          : remap(f, 0.92, 1.0, 1, 0);
  const purposeY =
    f < 0.78 ? 30 : f < 0.88 ? remap(f, 0.78, 0.88, 30, 0) : 0;

  // Progress line
  const lineWidth = remap(f, 0, 0.95, 0, 100);

  // Scroll indicator
  const scrollIndicatorOpacity = remap(f, 0, 0.06, 1, 0);

  return (
    <section ref={sectionRef} className="relative h-[500vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Video */}
        <video
          ref={videoRef}
          src="/videos/hero.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ transform: `scale(${videoScale})` }}
        />

        {/* Dynamic overlay */}
        <div
          className="absolute inset-0 will-change-[opacity]"
          style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
        />

        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none z-[5]"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)",
          }}
        />

        {/* ─── LAYER: Title + Tagline ─── */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6">
          <h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extralight text-white select-none will-change-transform"
            style={{
              opacity: titleOpacity,
              transform: `translateY(${titleY}px)`,
              letterSpacing: `${titleSpacing}em`,
            }}
          >
            Auditry
          </h1>

          <p
            className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl font-light tracking-[0.08em] text-white select-none will-change-transform"
            style={{
              opacity: taglineOpacity,
              transform: `translateY(${taglineY}px)`,
            }}
          >
            Audit before it decides.
          </p>
        </div>

        {/* ─── LAYER: Approved / Rejected split ─── */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 pointer-events-none"
          style={{ opacity: splitOpacity }}
        >
          <div className="flex items-start justify-center w-full max-w-4xl gap-8 sm:gap-16 md:gap-32">
            {/* Approved – left / green side */}
            <div
              className="flex flex-col items-center will-change-transform"
              style={{ transform: `translateX(${approvedX}px)` }}
            >
              <span className="text-3xl sm:text-4xl md:text-5xl font-extralight tracking-[0.06em] text-emerald-400/90">
                Approved
              </span>
            </div>

            {/* Rejected – right / red side */}
            <div
              className="flex flex-col items-center will-change-transform"
              style={{ transform: `translateX(${rejectedX}px)` }}
            >
              <span className="text-3xl sm:text-4xl md:text-5xl font-extralight tracking-[0.06em] text-red-400/90">
                Rejected
              </span>
            </div>
          </div>

          {/* Same system. Different outcomes. */}
          <p
            className="mt-8 sm:mt-12 text-base sm:text-lg md:text-xl font-light tracking-[0.15em] text-white/60 text-center will-change-[opacity]"
            style={{ opacity: splitTaglineOpacity }}
          >
            Same system. Different outcomes.
          </p>
        </div>

        {/* ─── LAYER: Purpose statement ─── */}
        <div
          className="absolute inset-0 flex items-center justify-center z-10 px-6 pointer-events-none"
          style={{
            opacity: purposeOpacity,
            transform: `translateY(${purposeY}px)`,
          }}
        >
          <p className="text-center max-w-xl text-xl sm:text-2xl md:text-3xl font-extralight leading-relaxed text-white select-none">
            Detect bias in AI systems —{" "}
            <span className="text-white/60">
              before they affect real people.
            </span>
          </p>
        </div>

        {/* ─── Progress line ─── */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center z-20">
          <div
            className="h-px bg-gradient-to-r from-transparent via-white/40 to-transparent will-change-[width]"
            style={{ width: `${lineWidth}%` }}
          />
        </div>

        {/* ─── Scroll indicator ─── */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
          style={{ opacity: scrollIndicatorOpacity }}
        >
          <span className="text-[11px] uppercase tracking-[0.3em] text-white/30 font-light">
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
