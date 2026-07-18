"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

interface AIProcessingIndicatorProps {
  stages: string[];
  isVisible: boolean;
}

export default function AIProcessingIndicator({ stages, isVisible }: AIProcessingIndicatorProps) {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setCurrentStage(0);
      return;
    }
    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev + 1) % stages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [isVisible, stages.length]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          // rounded-[inherit] instead of a hardcoded rounded-xl — this was
          // previously mismatched against callers using rounded-2xl, leaving
          // square corners poking out from a rounded card.
          // bg-background/85 instead of a flat bg-black/40 — the old value
          // was fine in dark theme but washed out light-theme text contrast.
          className="absolute inset-0 z-50 flex items-center justify-center rounded-[inherit] bg-background/85 backdrop-blur-md"
        >
          <div className="flex flex-col items-center gap-5 p-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/25 bg-accent/10"
            >
              <Sparkles className="w-5 h-5 text-accent" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.p
                key={currentStage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="text-sm font-medium text-text-primary"
              >
                {stages[currentStage]}
              </motion.p>
            </AnimatePresence>

            <div className="w-56 h-1 bg-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-accent to-accent-dark rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: `${((currentStage + 1) / stages.length) * 90}%` }}
                transition={{ duration: 2.5, ease: "easeInOut" }}
              />
            </div>

            <div className="flex gap-1.5">
              {stages.map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                    i <= currentStage ? "bg-accent" : "bg-border"
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
