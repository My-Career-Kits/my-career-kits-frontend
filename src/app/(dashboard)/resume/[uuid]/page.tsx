"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
import { Pencil, Download, BarChart3, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PageTransition from "@/components/shared/PageTransition";
import ResumePreview from "@/components/resume/ResumePreview";
import ResumeEditForm from "@/components/resume/ResumeEditForm";
import ResumeRawTextEditForm from "@/components/resume/ResumeRawTextEditForm";
import SkeletonCard from "@/components/shared/SkeletonCard";
import ErrorAlert from "@/components/shared/ErrorAlert";
import DeleteConfirmModal from "@/components/shared/DeleteConfirmModal";
import { exportResumeToPdf } from "@/lib/exportPdf";
import { useResumeDetail } from "@/hooks/useResumeDetail";
import { useUpdateResume } from "@/hooks/useUpdateResume";
import { useDeleteResume } from "@/hooks/useDeleteResume";
import { useAuth } from "@/hooks/useAuth";
import type { ResumeContent } from "@/types";
import {
  cardTightCls,
  cardSmCls,
  btnGhostSmCls,
  btnAccentGhostSmCls,
  btnPrimaryCls,
  btnDangerOutlineCls,
  badgeMutedXsCls,
} from "@/lib/documentToolUi";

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

  const { data: resume, isPending, isError, refetch } = useResumeDetail(uuid);

  const updateResume = useUpdateResume();
  const deleteResume = useDeleteResume();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const fallbackUser = { name: user?.name, email: user?.email };

  const handleSave = async (content: ResumeContent) => {
    try {
      await updateResume.mutateAsync({ uuid, data: { content } });
      setIsEditing(false);
    } catch {
      // Toast handled by hook's onError
    }
  };

  const handleSaveRawText = async (rawText: string) => {
    try {
      await updateResume.mutateAsync({ uuid, data: { raw_text: rawText } });
      setIsEditing(false);
    } catch {
      // Toast handled by hook's onError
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

  // Manual resumes are edited in the builder (it already knows how to load
  // and save ManualResumeData via useResumeBuilderDraft's edit mode).
  // ResumeEditForm only understands the AI-generated ResumeContent shape
  // (personal_info, skills: string[], experience[].bullet_points, etc.) —
  // feeding it ManualResumeData throws (e.g. "skills.map is not a
  // function", since manual skills is a comma-separated string).
  const handleEditClick = () => {
    if (!resume) return;
    if (resume.source === "manual") {
      router.push(`/resume/new?edit=${uuid}`);
      return;
    }
    setIsEditing(true);
  };

  if (isPending || !resume) {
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
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          {/* Left - Preview (60%) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-3"
          >
            <div className={`${cardTightCls} min-h-[90vh]`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-text-primary">{resume.title}</h2>
                  <span className={badgeMutedXsCls}>
                    {resume.source === "uploaded" ? "Uploaded" : resume.source === "manual" ? "Manual" : "AI Generated"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <>
                      <button
                        onClick={handleEditClick}
                        className={btnGhostSmCls}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={handleDownloadPDF}
                        disabled={isDownloading}
                        className={`${btnAccentGhostSmCls} disabled:opacity-50 disabled:pointer-events-none`}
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
                resume.source === "uploaded" ? (
                  <ResumeRawTextEditForm
                    rawText={resume.raw_text ?? ""}
                    onSave={handleSaveRawText}
                    onCancel={() => setIsEditing(false)}
                  />
                ) : (
                  <ResumeEditForm
                    content={resume.content}
                    onSave={handleSave}
                    onCancel={() => setIsEditing(false)}
                  />
                )
              ) : (
                <ResumePreview resume={resume} currentUser={fallbackUser} embedded />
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
              className={cardSmCls}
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

            <motion.div
              custom={1}
              initial="hidden"
              animate="show"
              variants={sidebarPanel}
              className={`${cardSmCls} space-y-3`}
            >
              <button
                onClick={() => router.push(`/ats-scorer/resume/new?resume=${uuid}`)}
                className={`w-full flex items-center justify-center gap-2 ${btnPrimaryCls}`}
              >
                <BarChart3 className="w-4 h-4" />
                Get ATS Score
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                disabled={isDeleting}
                className={`w-full ${btnDangerOutlineCls}`}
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