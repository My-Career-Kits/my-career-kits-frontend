"use client";

import { motion } from "framer-motion";

function ShimmerBar({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded bg-border/50 ${className}`}>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-background/60 to-transparent"
        animate={{ x: ["-100%", "150%"] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

export default function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <ShimmerBar className="h-5 w-3/4 mb-4" />
      <ShimmerBar className="h-4 w-1/2 mb-2" />
      <ShimmerBar className="h-4 w-2/3" />
    </div>
  );
}