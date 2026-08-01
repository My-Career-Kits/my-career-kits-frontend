"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ScanSearch } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import DocumentSelect from "@/components/shared/DocumentSelect";
import AtsScorerEmptyState from "@/components/ats-scorer/AtsScorerEmptyState";
import { useCoverLetterList } from "@/hooks/useCoverLetterList";
import { useCreateCoverLetterAtsScore } from "@/hooks/useAtsScoreCoverLetter";

const AI_STAGES = [
  "Reading the job description...",
  "Extracting required keywords...",
  "Comparing against your cover letter...",
  "Checking ATS formatting...",
];

function NewCoverLetterAtsScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselected = searchParams.get("coverLetter") ?? "";

  const { data: coverLetters, isLoading: coverLettersLoading } = useCoverLetterList();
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/ats-scorer/cover-letter"
        className="flex items-center gap-1.5 text-sm text-text-tertiary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to cover letters
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-text-primary">New ATS Scan</h1>
        <p className="text-sm text-text-secondary mt-1">Score a cover letter against a job description.</p>
      </div>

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
              {jobDescription.trim().length < 30 && (
              <span className="text-danger"> — must be greater than 30 characters</span>
              )}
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
  );
}

export default function NewCoverLetterAtsScanPage() {
  return (
    <PageTransition>
      <Suspense fallback={<div className="max-w-3xl mx-auto h-96 animate-pulse" />}>
        <NewCoverLetterAtsScanContent />
      </Suspense>
    </PageTransition>
  );
}