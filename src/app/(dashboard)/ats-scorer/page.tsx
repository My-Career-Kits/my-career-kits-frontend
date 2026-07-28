"use client";
import Link from "next/link";
import { FileText, Mail, ArrowRight } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import ScoreRing from "@/components/shared/ScoreRing";
import { useResumeAtsScoreList } from "@/hooks/useAtsScoreResume";
import { useCoverLetterAtsScoreList } from "@/hooks/useAtsScoreCoverLetter";

export default function AtsScorerPage() {
  const { data: resumeData, isLoading: resumeLoading } = useResumeAtsScoreList(1, 1);
  const { data: coverLetterData, isLoading: coverLetterLoading } = useCoverLetterAtsScoreList(1, 1);

  const resumeLatest = resumeData?.results?.[0];
  const coverLetterLatest = coverLetterData?.results?.[0];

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
          <Link
            href="/ats-scorer/resume"
            className="rounded-xl border border-border bg-surface p-6 hover:border-border-bright transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <h2 className="text-base font-semibold text-text-primary">Resume</h2>
              </div>
              <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
            </div>

            {resumeLoading ? (
              <div className="h-16 bg-white/[0.04] rounded-lg animate-pulse" />
            ) : resumeData && resumeData.pagination.total_results > 0 && resumeLatest ? (
              <div className="flex items-center gap-4">
                <ScoreRing score={resumeLatest.score} size={56} strokeWidth={6} />
                <div className="min-w-0">
                  <p className="text-xs text-text-tertiary mb-0.5">
                    {resumeData.pagination.total_results} total scan{resumeData.pagination.total_results !== 1 ? "s" : ""}
                  </p>
                  <p className="text-sm font-medium text-text-primary truncate">{resumeLatest.resume_title}</p>
                  <p className="text-xs text-text-tertiary truncate">vs {resumeLatest.job_title}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-text-tertiary">No scans yet — click to run your first one.</p>
            )}
          </Link>

          <Link
            href="/ats-scorer/cover-letter"
            className="rounded-xl border border-border bg-surface p-6 hover:border-border-bright transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-accent" />
                </div>
                <h2 className="text-base font-semibold text-text-primary">Cover Letter</h2>
              </div>
              <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
            </div>

            {coverLetterLoading ? (
              <div className="h-16 bg-white/[0.04] rounded-lg animate-pulse" />
            ) : coverLetterData && coverLetterData.pagination.total_results > 0 && coverLetterLatest ? (
              <div className="flex items-center gap-4">
                <ScoreRing score={coverLetterLatest.score} size={56} strokeWidth={6} />
                <div className="min-w-0">
                  <p className="text-xs text-text-tertiary mb-0.5">
                    {coverLetterData.pagination.total_results} total scan{coverLetterData.pagination.total_results !== 1 ? "s" : ""}
                  </p>
                  <p className="text-sm font-medium text-text-primary truncate">{coverLetterLatest.cover_letter_title}</p>
                  <p className="text-xs text-text-tertiary truncate">vs {coverLetterLatest.job_title}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-text-tertiary">No scans yet — click to run your first one.</p>
            )}
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}