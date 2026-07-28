"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";

interface AtsScorerEmptyStateProps {
  docType: "resume" | "cover letter";
  uploadHref: string;
  generateHref: string;
}

export default function AtsScorerEmptyState({ docType, uploadHref, generateHref }: AtsScorerEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-xl border border-border bg-surface"
    >
      <div className="w-16 h-16 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center mb-4">
        <BarChart3 className="w-8 h-8 text-text-tertiary" />
      </div>
      <h3 className="text-base font-semibold text-text-primary mb-2">No {docType} yet</h3>
      <p className="text-sm text-text-secondary max-w-sm mb-6">
        Upload or generate a {docType} to get its ATS score.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href={uploadHref}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"
        >
          Upload {docType}
        </Link>
        <Link
          href={generateHref}
          className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
        >
          Generate {docType}
        </Link>
      </div>
    </motion.div>
  );
}