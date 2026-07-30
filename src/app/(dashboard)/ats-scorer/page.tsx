"use client";
import Link from "next/link";
import { FileText, Mail, Building2, Calendar, ChevronRight } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import ScoreRing from "@/components/shared/ScoreRing";
import StatsCard from "@/components/dashboard/StatsCard";
import { useResumeAtsScoreList } from "@/hooks/useAtsScoreResume";
import { useCoverLetterAtsScoreList } from "@/hooks/useAtsScoreCoverLetter";

const AVG_SAMPLE_SIZE = 50;

function average(scores: number[]) {
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

export default function AtsScorerPage() {
  const { data: resumeData, isLoading: resumeLoading } = useResumeAtsScoreList(1, AVG_SAMPLE_SIZE);
  const { data: coverLetterData, isLoading: coverLetterLoading } = useCoverLetterAtsScoreList(1, AVG_SAMPLE_SIZE);

  const resumeScores = resumeData?.results ?? [];
  const coverLetterScores = coverLetterData?.results ?? [];

  const resumeAvg = average(resumeScores.map((s) => s.score));
  const coverLetterAvg = average(coverLetterScores.map((s) => s.score));

  const totalResumeScans = resumeData?.pagination.total_results ?? 0;
  const totalCLScans = coverLetterData?.pagination.total_results ?? 0;

  const resumeLatest = resumeScores[0];
  const coverLetterLatest = coverLetterScores[0];

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">ATS Scorer</h1>
          <p className="text-sm text-text-secondary mt-1">
            Check how well your resume or cover letter matches a specific job.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/ats-scorer/resume">
            <StatsCard
              icon={FileText}
              title="Resume Avg Score"
              value={resumeLoading ? "…" : resumeAvg !== null ? `${resumeAvg}/100` : "—"}
              trend={totalResumeScans ? `${totalResumeScans} scan${totalResumeScans !== 1 ? "s" : ""}` : "No scans yet"}
              trendUp={totalResumeScans > 0}
            />
          </Link>

          <Link href="/ats-scorer/cover-letter">
            <StatsCard
              icon={Mail}
              title="Cover Letter Avg Score"
              value={coverLetterLoading ? "…" : coverLetterAvg !== null ? `${coverLetterAvg}/100` : "—"}
              trend={totalCLScans ? `${totalCLScans} scan${totalCLScans !== 1 ? "s" : ""}` : "No scans yet"}
              trendUp={totalCLScans > 0}
            />
          </Link>
        </div>

        {/* Latest scans — separate from the avg cards above */}
        {!resumeLoading && !coverLetterLoading && (resumeLatest || coverLetterLatest) && (
          <div>
            <h2 className="text-sm font-semibold text-text-secondary mb-3">Latest Scans</h2>
            <div className="space-y-2">
              {resumeLatest && (
                <Link
                  href={`/ats-scorer/resume/scan/${resumeLatest.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border bg-surface hover:border-border-bright transition-all group"
                >
                  <ScoreRing score={resumeLatest.score} size={40} strokeWidth={4} showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">
                      {resumeLatest.job_title}{" "}
                      <span className="text-xs font-normal text-text-tertiary">· Resume</span>
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {resumeLatest.company_name && (
                        <span className="flex items-center gap-1 text-xs text-text-tertiary">
                          <Building2 className="w-3 h-3" /> {resumeLatest.company_name}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-text-tertiary">
                        <Calendar className="w-3 h-3" /> {new Date(resumeLatest.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </Link>
              )}

              {coverLetterLatest && (
                <Link
                  href={`/ats-scorer/cover-letter/scan/${coverLetterLatest.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border bg-surface hover:border-border-bright transition-all group"
                >
                  <ScoreRing score={coverLetterLatest.score} size={40} strokeWidth={4} showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">
                      {coverLetterLatest.job_title}{" "}
                      <span className="text-xs font-normal text-text-tertiary">· Cover Letter</span>
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {coverLetterLatest.company_name && (
                        <span className="flex items-center gap-1 text-xs text-text-tertiary">
                          <Building2 className="w-3 h-3" /> {coverLetterLatest.company_name}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-text-tertiary">
                        <Calendar className="w-3 h-3" /> {new Date(coverLetterLatest.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}