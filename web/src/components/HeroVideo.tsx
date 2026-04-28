"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";

/* ── Config ─────────────────────────────────────────────── */
const LERP = 0.1;

/* Scroll phases (fraction of total scroll through the hero section):
   0.00 – 0.20  Title fades in, video begins
   0.20 – 0.45  Title holds, tagline fades in
   0.45 – 0.70  Both fade out, purpose statement fades in, overlay lightens
   0.70 – 0.90  Purpose holds, overlay re-darkens
   0.90 – 1.00  Everything fades out for transition to next section */

/** Clamp and remap a value from [inMin, inMax] to [outMin, outMax] */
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

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  /* Scroll fraction exposed to React for text/overlay rendering */
  const [scrollFraction, setScrollFraction] = useState(0);

  /* Mutable refs for the video lerp loop */
  const targetTime = useRef(0);
  const currentTime = useRef(0);
  const loopId = useRef<number | null>(null);
  const fractionRef = useRef(0);

  /* ── Continuous rAF loop: lerps video + pushes fraction to state ── */
  useEffect(() => {
    let lastFractionPush = 0;

    const tick = () => {
      const video = videoRef.current;
      if (video && video.duration) {
        const diff = targetTime.current - currentTime.current;
        if (Math.abs(diff) > 0.016) {
          currentTime.current += diff * LERP;
          video.currentTime = currentTime.current;
        }
      }

      /* Throttle React state updates to ~30fps to avoid over-rendering */
      const now = performance.now();
      if (now - lastFractionPush > 33) {
        setScrollFraction(fractionRef.current);
        lastFractionPush = now;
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

  /* ── Derived visual values from scroll fraction ── */
  const f = scrollFraction;

  // Video zoom: 1.15 → 1.0
  const videoScale = remap(f, 0, 1, 1.15, 1.0);

  // Overlay: dark → reveals → dark → full dark at exit
  const overlayOpacity =
    f < 0.2
      ? remap(f, 0, 0.2, 0.75, 0.6)
      : f < 0.5
        ? remap(f, 0.2, 0.5, 0.6, 0.35)
        : f < 0.75
          ? remap(f, 0.5, 0.75, 0.35, 0.6)
          : remap(f, 0.75, 1, 0.6, 0.9);

  // Title: appears 0–0.15, holds 0.15–0.35, exits 0.35–0.50
  const titleOpacity =
    f < 0.15 ? remap(f, 0, 0.15, 0, 1) : f < 0.35 ? 1 : remap(f, 0.35, 0.5, 1, 0);
  const titleY = f < 0.15 ? remap(f, 0, 0.15, 30, 0) : f < 0.35 ? 0 : remap(f, 0.35, 0.5, 0, -40);
  const titleSpacing = remap(f, 0, 0.4, 0.25, 0.12);

  // Tagline: appears 0.18–0.30, holds 0.30–0.40, exits 0.40–0.55
  const taglineOpacity =
    f < 0.18 ? 0 : f < 0.3 ? remap(f, 0.18, 0.3, 0, 0.7) : f < 0.4 ? 0.7 : remap(f, 0.4, 0.55, 0.7, 0);
  const taglineY =
    f < 0.18 ? 20 : f < 0.3 ? remap(f, 0.18, 0.3, 20, 0) : f < 0.4 ? 0 : remap(f, 0.4, 0.55, 0, -30);

  // Purpose: appears 0.50–0.65, holds 0.65–0.82, exits 0.82–0.95
  const purposeOpacity =
    f < 0.5 ? 0 : f < 0.65 ? remap(f, 0.5, 0.65, 0, 1) : f < 0.82 ? 1 : remap(f, 0.82, 0.95, 1, 0);
  const purposeY =
    f < 0.5 ? 30 : f < 0.65 ? remap(f, 0.5, 0.65, 30, 0) : f < 0.82 ? 0 : remap(f, 0.82, 0.95, 0, -20);

  // Progress line: grows from 0% to 100% width
  const lineWidth = remap(f, 0, 0.95, 0, 100);

  // Scroll indicator: fades out as you start scrolling
  const scrollIndicatorOpacity = remap(f, 0, 0.08, 1, 0);

  return (
    <section ref={sectionRef} className="relative h-[500vh]">
      {/* Sticky viewport container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Video with zoom */}
        <video
          ref={videoRef}
          src="/videos/hero.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            transform: `scale(${videoScale})`,
            transition: "none",
          }}
        />

        {/* Dynamic overlay */}
        <div
          className="absolute inset-0 will-change-[opacity]"
          style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
        />

        {/* ── Text layers ── */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6">
          {/* Title */}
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

          {/* Tagline */}
          <p
            className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl font-light tracking-[0.08em] text-white select-none will-change-transform"
            style={{
              opacity: taglineOpacity,
              transform: `translateY(${taglineY}px)`,
            }}
          >
            Audit before it decides.
          </p>

          {/* Purpose statement */}
          <p
            className="absolute text-center max-w-xl text-xl sm:text-2xl md:text-3xl font-extralight leading-relaxed text-white select-none will-change-transform"
            style={{
              opacity: purposeOpacity,
              transform: `translateY(${purposeY}px)`,
            }}
          >
            Detect bias in AI systems —{" "}
            <span className="text-white/60">before they affect real people.</span>
          </p>
        </div>

        {/* ── Progress line ── */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-center z-20">
          <div
            className="h-px bg-gradient-to-r from-transparent via-white/40 to-transparent will-change-[width]"
            style={{ width: `${lineWidth}%` }}
          />
        </div>

        {/* ── Scroll indicator (fades on scroll) ── */}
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

        {/* ── Vignette overlay ── */}
        <div
          className="absolute inset-0 pointer-events-none z-[5]"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)",
          }}
        />
      </div>
    </section>
  );
}
