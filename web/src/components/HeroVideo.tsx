"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";

/* Lerp factor: higher = snappier, lower = smoother trail.
   0.08–0.12 feels cinematic; 0.06 feels dreamy. */
const LERP = 0.1;

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  /* Mutable refs for the animation loop — no re-renders needed */
  const targetTime = useRef(0);
  const currentTime = useRef(0);
  const loopId = useRef<number | null>(null);

  /* ── Continuous rAF loop: lerps currentTime toward targetTime ── */
  useEffect(() => {
    const tick = () => {
      const video = videoRef.current;
      if (video && video.duration) {
        const diff = targetTime.current - currentTime.current;

        /* Only seek when the delta is meaningful (>1 frame ≈ 33 ms) */
        if (Math.abs(diff) > 0.033) {
          currentTime.current += diff * LERP;
          video.currentTime = currentTime.current;
        }
      }
      loopId.current = requestAnimationFrame(tick);
    };

    loopId.current = requestAnimationFrame(tick);
    return () => {
      if (loopId.current) cancelAnimationFrame(loopId.current);
    };
  }, []);

  /* ── Scroll handler: only updates the target, never touches video ── */
  useEffect(() => {
    const onScroll = () => {
      const section = sectionRef.current;
      const video = videoRef.current;
      if (!section || !video || !video.duration) return;

      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const fraction = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      targetTime.current = video.duration * fraction;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[300vh]">
      {/* Sticky viewport container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Video */}
        <video
          ref={videoRef}
          src="/videos/hero.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/60" />

        {/* Centered text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extralight tracking-[0.15em] text-white select-none"
          >
            Auditry
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.6 }}
            className="mt-4 sm:mt-6 text-lg sm:text-xl md:text-2xl font-light tracking-[0.08em] text-white/70 select-none"
          >
            Audit before it decides.
          </motion.p>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.4 }}
            className="absolute bottom-10 flex flex-col items-center gap-2"
          >
            <span className="text-[11px] uppercase tracking-[0.3em] text-white/30 font-light">
              Scroll
            </span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
