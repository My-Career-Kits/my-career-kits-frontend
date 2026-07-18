"use client";

import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, Sparkles } from "lucide-react";
import { toast } from "sonner";
import PageTransition from "@/components/shared/PageTransition";
import ResumeAnalysisPanel from "@/components/resume/ResumeAnalysisPanel";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import EmptyState from "@/components/shared/EmptyState";
import ErrorAlert from "@/components/shared/ErrorAlert";
import SkeletonCard from "@/components/shared/SkeletonCard";
import { useResumeAnalysis } from "@/hooks/useResumeAnalysis";
import { useResumeDetail } from "@/hooks/useResumeDetail";
import type { ResumeAnalysis } from "@/types";

const AI_STAGES = [
  "Scanning your resume...",
  "Evaluating ATS compatibility...",
  "Checking keyword density...",
  "Generating feedback...",
];

export default function ResumeAnalysisPage() {
  const params = useParams();
  const uuid = params.uuid as string;
  const { query, mutation } = useResumeAnalysis(uuid);
  const { data: resume } = useResumeDetail(uuid);

  const handleAnalyze = async () => {
    try {
      const result = (await mutation.mutateAsync(uuid)) as ResumeAnalysis & { cached?: boolean };
      if (result.cached) {
        toast.info(
          "Your resume hasn't changed since the last analysis. Edit your resume first to get fresh results.",
          { duration: 6000 }
        );
      }
    } catch (err) {
      const status = (err as { response?: { status: number } }).response?.status;
      if (status === 503) {
        toast.error("The AI is currently overloaded. Please wait a moment and try again.", { duration: 6000 });
      } else if (status === 502) {
        toast.error("Couldn't reach the AI service. Please check your connection and try again.", {
          duration: 6000,
        });
      } else {
        toast.error("Something went wrong. Please try again.", { duration: 5000 });
      }
    }
  };

  const isInitialLoading = query.isLoading;
  const isAnalyzing = mutation.isPending;
  const analysis = query.data;
  const hasAnalysis = !!analysis;

  const is404 =
    query.isError && (query.error as { response?: { status: number } }).response?.status === 404;
  const isRealError = query.isError && !is404;

  // Four clean states: initial load → real error → empty (never analyzed) → result.
  // Mirrors CoverLetterAnalysisPage's logic, which doesn't have the blank/stray-box bug.
  const showEmptyState = !isInitialLoading && !isRealError && !hasAnalysis && !isAnalyzing;
  const showPanelCard = !isInitialLoading && !isRealError && (hasAnalysis || isAnalyzing);

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">ATS Analysis</h1>
        {resume?.title && (
            <p className="text-base text-text-secondary mt-1">
            for <span className="text-text-primary font-semibold">{resume.title}</span>
            </p>
        )}
      </div>

        {isRealError && <ErrorAlert message="Failed to load analysis" onRetry={() => query.refetch()} />}

        {isInitialLoading && <SkeletonCard />}

        {showEmptyState && (
          <EmptyState
            title="No Analysis Yet"
            description="Run an ATS analysis to get insights on your resume's performance."
            action={{
              label: "Run Analysis",
              onClick: handleAnalyze,
            }}
          />
        )}

        {showPanelCard && (
          <div className="relative overflow-hidden rounded-xl border border-border bg-surface p-8 min-h-[400px]">
            {/* First-run analysis — nothing to show yet, so the processing
                indicator owns the whole card. */}
            {isAnalyzing && !hasAnalysis && <AIProcessingIndicator stages={AI_STAGES} isVisible />}

            {hasAnalysis && analysis && (
              <div className="relative">
                {/* Re-analyzing an existing result: keep it visible and
                    legible, just dimmed — not blanked to invisible. */}
                <AnimatePresence>
                  {isAnalyzing && (
                    <div className="absolute inset-x-0 -top-8 h-[2px] overflow-hidden">
                      <motion.div
                        className="h-full w-1/3 bg-accent"
                        initial={{ x: "-100%" }}
                        animate={{ x: "300%" }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                      />
                    </div>
                  )}
                </AnimatePresence>

                <div
                  className={`space-y-6 transition-opacity duration-300 ${
                    isAnalyzing ? "opacity-40 pointer-events-none" : "opacity-100"
                  }`}
                >
                  <ResumeAnalysisPanel analysis={analysis} />
                  <div className="pt-6 border-t border-border">
                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] disabled:opacity-50 disabled:pointer-events-none"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isAnalyzing ? (
                          <motion.span
                            key="pending"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <Sparkles className="w-4 h-4 animate-pulse" />
                            Re-analyzing...
                          </motion.span>
                        ) : (
                          <motion.span
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2"
                          >
                            <BarChart3 className="w-4 h-4" />
                            Re-analyze
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}