"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Building2, Calendar, ScanSearch } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import ErrorAlert from "@/components/shared/ErrorAlert";
import SkeletonList from "@/components/shared/SkeletonList";
import ScoreRing from "@/components/shared/ScoreRing";
import EmptyState from "@/components/shared/EmptyState";
import { useCoverLetterDetail } from "@/hooks/useCoverLetterDetail";
import { useCoverLetterAtsScoreList } from "@/hooks/useAtsScoreCoverLetter";

export default function CoverLetterAtsScansPage() {
  const params = useParams();
  const router = useRouter();
  const coverLetterUuid = params.uuid as string;
  const [page, setPage] = useState(1);

  const { data: coverLetter, isLoading: coverLetterLoading } = useCoverLetterDetail(coverLetterUuid);
  const { data: scoreData, isLoading: scoresLoading, isError, refetch } = useCoverLetterAtsScoreList(
    page,
    10,
    coverLetterUuid
  );

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/ats-scorer/cover-letter"
          className="flex items-center gap-1.5 text-sm text-text-tertiary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to cover letters
        </Link>

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              {coverLetterLoading ? "Loading..." : coverLetter?.title ?? "Cover Letter"}
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              {scoreData
                ? `${scoreData.pagination.total_results} ATS scan${scoreData.pagination.total_results !== 1 ? "s" : ""}`
                : "ATS scan history"}
            </p>
          </div>
          <button
            onClick={() => router.push(`/ats-scorer/cover-letter/new?coverLetter=${coverLetterUuid}`)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] shrink-0"
          >
            <ScanSearch className="w-4 h-4" /> Generate
          </button>
        </div>

        {isError && <ErrorAlert message="Failed to load scan history" onRetry={() => refetch()} />}
        {scoresLoading && <SkeletonList count={5} columns={2} />}

        {!scoresLoading && !isError && scoreData?.results.length === 0 && (
          <EmptyState title="No Scans Yet" description="Generate your first ATS score for this cover letter." />
        )}

        {!scoresLoading && !isError && scoreData && scoreData.results.length > 0 && (
          <>
            <div className="space-y-3">
              {scoreData.results.map((score) => (
                <Link
                  key={score.id}
                  href={`/ats-scorer/cover-letter/scan/${score.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border bg-surface hover:border-border-bright transition-all group"
                >
                  <ScoreRing score={score.score} size={48} strokeWidth={5} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{score.job_title}</p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {score.company_name && (
                        <span className="flex items-center gap-1 text-xs text-text-tertiary">
                          <Building2 className="w-3 h-3" /> {score.company_name}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-text-tertiary">
                        <Calendar className="w-3 h-3" /> {new Date(score.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </Link>
              ))}
            </div>

            {scoreData.pagination.total_pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!scoreData.pagination.has_previous}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="text-xs text-text-tertiary">
                  Page {scoreData.pagination.current_page} of {scoreData.pagination.total_pages}
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!scoreData.pagination.has_next}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:pointer-events-none"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  );
}