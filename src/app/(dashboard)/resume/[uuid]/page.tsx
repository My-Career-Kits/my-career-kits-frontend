"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Pencil, Download, BarChart3, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PageTransition from "@/components/shared/PageTransition";
import ResumePreview from "@/components/resume/ResumePreview";
import ResumeEditForm from "@/components/resume/ResumeEditForm";
import ScoreRing from "@/components/shared/ScoreRing";
import SkeletonCard from "@/components/shared/SkeletonCard";
import ErrorAlert from "@/components/shared/ErrorAlert";
import DeleteConfirmModal from "@/components/shared/DeleteConfirmModal";
import { exportResumeToPdf } from "@/lib/exportPdf";
import { useResumeDetail } from "@/hooks/useResumeDetail";
import { useUpdateResume } from "@/hooks/useUpdateResume";
import { useDeleteResume } from "@/hooks/useDeleteResume";
import { useAuth } from "@/hooks/useAuth";
import type { ResumeContent } from "@/types";

const sidebarPanel: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function ResumeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const uuid = params.uuid as string;

  // `isPending` (not `isLoading`) is what we want here. In TanStack Query v5,
  // isLoading = isPending && isFetching, which can briefly be `false` while
  // the query is disabled/not-yet-enabled (e.g. uuid not resolved yet on
  // first render). isPending stays `true` for the entire window where there
  // is no data yet, regardless of fetch/enabled state — so it can never
  // slip through and let `resume` reach the UI as undefined.
  const { data: resume, isPending, isError, refetch } = useResumeDetail(uuid);

  const updateResume = useUpdateResume();
  const deleteResume = useDeleteResume();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Single source of truth passed down to both the on-screen preview and the
  // PDF export, so if a resume (generated or uploaded) has no name/email of
  // its own, both fall back to the logged-in account's real name/email
  // instead of showing "Untitled".
  //
  // NOTE: if useAuth() returns the user object under a different shape than
  // `user.name` / `user.email` (e.g. `user.full_name`), update the two
  // fields below to match.
  const fallbackUser = { name: user?.name, email: user?.email };

  const handleSave = async (content: ResumeContent) => {
    try {
      await updateResume.mutateAsync({ uuid, data: { content } });
      setIsEditing(false);
    } catch {
      // Toast handled by hook's onError; keep editor open so user doesn't lose their changes
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteResume.mutateAsync(uuid);
      router.push("/resume");
    } catch {
      setIsDeleting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!resume) return;
    setIsDownloading(true);
    try {
      await exportResumeToPdf(resume, `${resume.title || "resume"}.pdf`, fallbackUser);
    } catch {
      toast.error("Couldn't generate the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Covers: initial load, uuid not yet resolved, query briefly disabled.
  // Checking `!resume` alongside isPending means we never fall through to
  // the main render with no data, even if query flags are momentarily
  // inconsistent with each other.
  if (isPending || !resume) {
    // isError can technically be true at the same time as isPending in some
    // edge cases (e.g. retry logic) — show the error state in that case
    // instead of a skeleton that never resolves.
    if (isError) {
      return (
        <PageTransition>
          <div className="max-w-6xl mx-auto">
            <ErrorAlert message="Failed to load resume" onRetry={refetch} />
          </div>
        </PageTransition>
      );
    }
    return (
      <PageTransition>
        <div className="max-w-6xl mx-auto">
          <SkeletonCard />
        </div>
      </PageTransition>
    );
  }

  if (isError) {
    return (
      <PageTransition>
        <div className="max-w-6xl mx-auto">
          <ErrorAlert message="Failed to load resume" onRetry={refetch} />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left - Preview (60%) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-3"
          >
            <div className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-text-primary">{resume.title}</h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary">
                    {resume.source === "uploaded" ? "Uploaded" : "AI Generated"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={handleDownloadPDF}
                        disabled={isDownloading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all disabled:opacity-50 disabled:pointer-events-none"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        PDF
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isEditing ? (
                <ResumeEditForm
                  content={resume.content}
                  onSave={handleSave}
                  onCancel={() => setIsEditing(false)}
                />
              ) : (
                <ResumePreview resume={resume} currentUser={fallbackUser} />
              )}
            </div>
          </motion.div>

          {/* Right - Sidebar (40%) */}
          <div className="lg:col-span-2 space-y-4">
            <motion.div
              custom={0}
              initial="hidden"
              animate="show"
              variants={sidebarPanel}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <h3 className="text-sm font-semibold text-text-primary mb-4">Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-text-tertiary">Title</p>
                  <p className="text-sm text-text-primary">{resume.title}</p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">Source</p>
                  <p className="text-sm text-text-primary">
                    {resume.source === "uploaded" ? "Uploaded File" : "AI Generated"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">Created</p>
                  <p className="text-sm text-text-primary">
                    {new Date(resume.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-tertiary">Updated</p>
                  <p className="text-sm text-text-primary">
                    {new Date(resume.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.div>

            {resume.analysis && (
              <motion.div
                custom={1}
                initial="hidden"
                animate="show"
                variants={sidebarPanel}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <h3 className="text-sm font-semibold text-text-primary mb-4">Latest Analysis</h3>
                <div className="flex justify-center mb-4">
                  <ScoreRing score={resume.analysis.score} size={120} strokeWidth={8} />
                </div>
                {resume.analysis.improvements.slice(0, 2).map((imp, i) => (
                  <p key={i} className="text-xs text-text-secondary mb-1">
                    • {imp}
                  </p>
                ))}
              </motion.div>
            )}

            <motion.div
              custom={2}
              initial="hidden"
              animate="show"
              variants={sidebarPanel}
              className="rounded-xl border border-border bg-surface p-5 space-y-3"
            >
              <button
                onClick={() => router.push(`/resume/${uuid}/analysis`)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
              >
                <BarChart3 className="w-4 h-4" />
                {resume.analysis ? "Re-analyze" : "Run ATS Analysis"}
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                disabled={isDeleting}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-danger/40 hover:bg-danger/10 text-danger text-sm font-medium transition-all disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {isDeleting ? "Deleting..." : "Delete Resume"}
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title={resume.title}
      />
    </PageTransition>
  );
}