"use client";
import { motion, type Variants } from "framer-motion";
import { CheckCircle, AlertTriangle } from "lucide-react";
import type { CoverLetterAnalysis } from "@/types";
import ScoreRing from "@/components/shared/ScoreRing";
import BadgePill from "@/components/shared/BadgePill";

interface CoverLetterAnalysisPanelProps {
  analysis: CoverLetterAnalysis;
}

const section: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function CoverLetterAnalysisPanel({ analysis }: CoverLetterAnalysisPanelProps) {
  // Defensive guard: if analysis is undefined/incomplete (e.g. during refetch), render nothing
  if (!analysis) return null;
  let sectionIndex = 0;
  return (
    <div className="space-y-8">
      <motion.div
        custom={sectionIndex++}
        initial="hidden"
        animate="show"
        variants={section}
        className="flex justify-center"
      >
        <ScoreRing score={analysis.score} />
      </motion.div>
      {analysis.strengths?.length > 0 && (
        <motion.div custom={sectionIndex++} initial="hidden" animate="show" variants={section}>
          <h3 className="text-sm font-semibold text-success mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Strengths
          </h3>
          <ul className="space-y-2">
            {analysis.strengths.map((strength, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                {strength}
              </li>
            ))}
          </ul>
        </motion.div>
      )}
      {analysis.improvements?.length > 0 && (
        <motion.div custom={sectionIndex++} initial="hidden" animate="show" variants={section}>
          <h3 className="text-sm font-semibold text-warning mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Improvements
          </h3>
          <ul className="space-y-2">
            {analysis.improvements.map((improvement, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                {improvement}
              </li>
            ))}
          </ul>
        </motion.div>
      )}
      {analysis.keywords?.length > 0 && (
        <motion.div custom={sectionIndex++} initial="hidden" animate="show" variants={section}>
          <h3 className="text-sm font-semibold text-accent mb-3">Keywords Found</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.keywords.map((keyword, i) => (
              <BadgePill key={i} label={keyword} variant="accent" />
            ))}
          </div>
        </motion.div>
      )}
      {analysis.missing_keywords?.length > 0 && (
        <motion.div custom={sectionIndex++} initial="hidden" animate="show" variants={section}>
          <h3 className="text-sm font-semibold text-danger mb-3">Missing Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.missing_keywords.map((keyword, i) => (
              <BadgePill key={i} label={keyword} variant="danger" />
            ))}
          </div>
        </motion.div>
      )}
      <p className="text-xs text-text-tertiary">
        Analyzed {new Date(analysis.created_at).toLocaleDateString()}
      </p>
    </div>
  );
}