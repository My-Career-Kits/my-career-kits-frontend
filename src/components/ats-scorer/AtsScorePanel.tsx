"use client";
import { CheckCircle2, XCircle, AlertTriangle, Target } from "lucide-react";
import ScoreRing from "@/components/shared/ScoreRing";
import type { AtsScore } from "@/types";
interface AtsScorePanelProps {
  score: AtsScore;
}
export default function AtsScorePanel({ score }: AtsScorePanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 pb-2">
        <ScoreRing score={score.score} size={140} strokeWidth={10} />
        <div className="text-center">
          <p className="text-sm font-semibold text-text-primary">{score.job_title}</p>
          {score.company_name && <p className="text-xs text-text-tertiary">{score.company_name}</p>}
        </div>
      </div>
      {score.strengths?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2">
            <CheckCircle2 className="w-4 h-4 text-success" /> Strengths
          </h4>
          <ul className="space-y-1.5">
            {score.strengths.map((s, i) => (
              <li key={i} className="text-sm text-text-secondary">• {s}</li>
            ))}
          </ul>
        </div>
      )}
      {score.improvements?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2">
            <Target className="w-4 h-4 text-accent" /> Improvements
          </h4>
          <ul className="space-y-1.5">
            {score.improvements.map((s, i) => (
              <li key={i} className="text-sm text-text-secondary">• {s}</li>
            ))}
          </ul>
        </div>
      )}
      {score.formatting_issues?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-2">
            <AlertTriangle className="w-4 h-4 text-warning" /> Formatting Issues
          </h4>
          <ul className="space-y-1.5">
            {score.formatting_issues.map((s, i) => (
              <li key={i} className="text-sm text-text-secondary">• {s}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {score.matched_keywords?.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-2">
              Matched Keywords
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {score.matched_keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2 py-1 rounded-full text-xs text-success border"
                  style={{ backgroundColor: "var(--success-bg)", borderColor: "var(--success-border)" }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}
        {score.missing_keywords?.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-text-tertiary mb-2">
              Missing Keywords
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {score.missing_keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2 py-1 rounded-full text-xs text-danger border flex items-center gap-1"
                  style={{ backgroundColor: "var(--danger-bg)", borderColor: "var(--danger-border)" }}
                >
                  <XCircle className="w-3 h-3" /> {kw}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-text-tertiary pt-2 border-t border-border">
        Scanned {new Date(score.created_at).toLocaleDateString()}
      </p>
    </div>
  );
}