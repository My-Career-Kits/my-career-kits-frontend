"use client";
import { motion } from "framer-motion";

export function Shimmer({ className = "" }: { className?: string }) {
  return (
    // Previously hardcoded `rounded-full` here, appended before the
    // caller's className. Tailwind's compiled CSS order isn't determined by
    // string position, so this could silently outrank a caller's own
    // `rounded-lg`/`rounded-xl`/`rounded` — every Shimmer placeholder in the
    // app was one build away from rendering as a pill regardless of what was
    // requested. Shape is now entirely the caller's responsibility.
    <div className={`relative overflow-hidden bg-border ${className}`}>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-background/60 to-transparent"
        animate={{ x: ["-100%", "150%"] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}