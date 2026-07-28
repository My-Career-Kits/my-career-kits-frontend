"use client";
import { Suspense, useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Building2, Calendar, ScanSearch } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import ErrorAlert from "@/components/shared/ErrorAlert";
import SkeletonList from "@/components/shared/SkeletonList";
import ScoreRing from "@/components/shared/ScoreRing";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import DocumentSelect from "@/components/shared/DocumentSelect";
import DocumentScanSummaryList from "@/components/ats-scorer/DocumentScanSummaryList";
import AtsScorerEmptyState from "@/components/ats-scorer/AtsScorerEmptyState";
import EmptyState from "@/components/shared/EmptyState";
import { useCoverLetterList } from "@/hooks/useCoverLetterList";
import { useCoverLetterAtsScoreList, useCreateCoverLetterAtsScore } from "@/hooks/useAtsScoreCoverLetter";

const AI_STAGES = [
  "Reading the job description...",
  "Extracting required keywords...",
  "Comparing against your cover letter...",
  "Checking ATS formatting...",
];

function CoverLetterAtsScorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselected = searchParams.get("coverLetter") ?? "";
  const newScanRef = useRef<HTMLDivElement>(null);

  const { data: coverLetters, isLoading: coverLettersLoading } = useCoverLetterList();
  const [page, setPage] = useState(1);
  const { data: scoreData, isLoading: scoresLoading, isError, refetch } = useCoverLetterAtsScoreList(page, 10);
  const createScore = useCreateCoverLetterAtsScore();

  const [selectedCoverLetter, setSelectedCoverLetter] = useState(preselected);
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const canSubmit = !!selectedCoverLetter && jobTitle.trim().length > 0 && jobDescription.trim().length > 30;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    try {
      const result = await createScore.mutateAsync({
        coverLetterUuid: selectedCoverLetter,
        job_title: jobTitle.trim(),
        company_name: companyName.trim() || undefined,
        job_description: jobDescription.trim(),
      });
      router.push(`/ats-scorer/cover-letter/scan/${result.id}`);
    } catch {
      // Toast handled by hook's onError
    }
  };

  const handleSelectFromSummary = (uuid: string) => {
    setSelectedCoverLetter(uuid);
    newScanRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Cover Letter ATS Score</h1>
        <p className="text-sm text-text-secondary mt-1">Score any of your cover letters against a job description.</p>
      </div>

      {/* New Scan */}
      <div ref={newScanRef}>
      {coverLettersLoading ? (
        <div className="h-64 rounded-xl border border-border bg-surface animate-pulse" />
      ) : !coverLetters || coverLetters.length === 0 ? (
        <AtsScorerEmptyState docType="cover letter" uploadHref="/cover-letter/upload" generateHref="/cover-letter/generate" />
      ) : createScore.isPending ? (
        <div className="rounded-xl border border-border bg-surface p-8 min-h-[280px] relative overflow-hidden">
          <AIProcessingIndicator stages={AI_STAGES} isVisible />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-6 space-y-5">
          <h3 className="text-sm font-semibold text-text-primary">New Scan</h3>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Cover Letter <span className="text-danger">*</span>
            </label>
            <DocumentSelect
              items={coverLetters}
              placeholder="Select a cover letter..."
              value={selectedCoverLetter}
              onChange={(e) => setSelectedCoverLetter(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Job Title <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Company <span className="text-text-tertiary">(optional)</span>
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Job Description <span className="text-danger">*</span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={10}
              className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none resize-none"
            />
            <p className="text-xs text-text-tertiary mt-1">
              {jobDescription.trim().length} characters
              {jobDescription.trim().length < 30 && " — paste the full posting for an accurate score"}
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] disabled:opacity-50 disabled:pointer-events-none"
          >
            <ScanSearch className="w-4 h-4" /> Run ATS Scan
          </button>
        </div>
      )}
      </div>

      {!coverLettersLoading && coverLetters && coverLetters.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-text-primary mb-4">Your Cover Letters</h2>
          <DocumentScanSummaryList
            items={coverLetters}
            selectedUuid={selectedCoverLetter}
            onSelect={handleSelectFromSummary}
          />
        </div>
      )}

      {/* History — across ALL cover letters */}
      <div>
        <h2 className="text-base font-semibold text-text-primary mb-4">
          Scan History {scoreData && `(${scoreData.pagination.total_results})`}
        </h2>

        {isError && <ErrorAlert message="Failed to load scan history" onRetry={() => refetch()} />}
        {scoresLoading && <SkeletonList count={5} columns={2} />}

        {!scoresLoading && !isError && scoreData?.results.length === 0 && (
          <EmptyState title="No Scans Yet" description="Run your first scan above to see results here." />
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
                      <span className="text-xs text-text-tertiary truncate">{score.cover_letter_title}</span>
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
    </div>
  );
}

export default function CoverLetterAtsScorerPage() {
  return (
    <PageTransition>
      <Suspense fallback={<div className="max-w-3xl mx-auto h-96 animate-pulse" />}>
        <CoverLetterAtsScorerContent />
      </Suspense>
    </PageTransition>
  );
}