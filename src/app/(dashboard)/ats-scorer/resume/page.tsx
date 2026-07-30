"use client";
import Link from "next/link";
import { ScanSearch, FileText, ChevronRight } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import AtsScorerEmptyState from "@/components/ats-scorer/AtsScorerEmptyState";
import { useResumeList } from "@/hooks/useResumeList";

export default function ResumeAtsOverviewPage() {
  const { data: resumes, isLoading } = useResumeList();

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Resume ATS Score</h1>
            <p className="text-sm text-text-secondary mt-1">
              See how your resumes score against job descriptions.
            </p>
          </div>
          <Link
            href="/ats-scorer/resume/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] shrink-0"
          >
            <ScanSearch className="w-4 h-4" /> Generate
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 rounded-xl border border-border bg-surface animate-pulse" />
            ))}
          </div>
        ) : !resumes || resumes.length === 0 ? (
          <AtsScorerEmptyState docType="resume" uploadHref="/resume/upload" generateHref="/resume/generate" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {resumes.map((resume) => (
              <Link
                key={resume.uuid}
                href={`/ats-scorer/resume/${resume.uuid}`}
                className="flex items-center gap-3 p-4 rounded-xl border border-border bg-surface hover:border-border-bright transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text-primary truncate">{resume.title}</p>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    {resume.scan_count > 0
                      ? `${resume.scan_count} ATS scan${resume.scan_count > 1 ? "s" : ""}`
                      : "Not scanned yet"}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}