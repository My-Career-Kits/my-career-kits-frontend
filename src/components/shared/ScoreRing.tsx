"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export default function ScoreRing({ score, size = 160, strokeWidth = 10, showLabel = true }: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedScore / 100) * circumference;

  let token: "danger" | "warning" | "accent" | "success" = "danger";
  let label = "Needs Work";
  if (score >= 90) {
    token = "success";
    label = "Exceptional";
  } else if (score >= 75) {
    token = "accent";
    label = "Strong";
  } else if (score >= 60) {
    token = "warning";
    label = "Average";
  }
  const color = `var(--${token})`;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  // Scale inner text relative to ring size instead of hardcoding text-4xl/text-xs —
  // at small sizes (e.g. compact list rows) the old fixed sizes overflowed the ring.
  const scoreFontSize = Math.max(10, Math.round(size * 0.225));
  const suffixFontSize = Math.max(7, Math.round(size * 0.075));
  const compact = size < 64; // below this, drop the "/100" suffix entirely

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="font-bold text-text-primary" style={{ fontSize: scoreFontSize }}>
            {animatedScore}
          </span>
          {!compact && (
            <span className="text-text-secondary mt-1" style={{ fontSize: suffixFontSize }}>
              / 100
            </span>
          )}
        </div>
      </div>
      {showLabel && (
        <span
          className="text-sm font-semibold px-3 py-1 rounded-full"
          style={{ color, backgroundColor: `var(--${token}-bg)` }}
        >
          {label}
        </span>
      )}
    </div>
  );
}