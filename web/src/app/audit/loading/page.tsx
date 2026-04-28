"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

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
    <div className="min-h-screen bg-black flex items-center justify-center p-6 text-white overflow-hidden">
      <div className="max-w-2xl w-full flex flex-col items-center">
        {/* Sleek scanner animation */}
        <div className="relative w-24 h-24 mb-16 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-white/10 border-t-white/80"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full border border-white/10 border-b-white/50"
          />
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
        </div>

        <h1 className="text-3xl font-extralight tracking-tight mb-12">Processing Audit</h1>

        {/* Progress bar line */}
        <div className="w-full max-w-sm h-px bg-white/10 relative overflow-hidden mb-8">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-white transition-all duration-[1800ms] ease-out"
            style={{ width: `${((currentMessageIndex + 1) / MESSAGES.length) * 100}%` }}
          />
        </div>

        <div className="h-8 relative w-full text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMessageIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className="text-sm uppercase tracking-[0.2em] font-light text-white/50 absolute w-full top-0 left-0"
            >
              {MESSAGES[currentMessageIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
