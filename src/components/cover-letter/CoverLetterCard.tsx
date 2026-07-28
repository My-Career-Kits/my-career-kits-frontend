"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, BarChart3, Pencil, Trash2, Check, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { CoverLetterListItem } from "@/types";
import { useUpdateCoverLetter } from "@/hooks/useUpdateCoverLetter";
import { useDeleteCoverLetter } from "@/hooks/useDeleteCoverLetter";
import DeleteConfirmModal from "@/components/shared/DeleteConfirmModal";
import { queryClient } from "@/lib/queryClient";

interface CoverLetterCardProps {
  coverLetter: CoverLetterListItem;
  /** Position in the grid — drives the stagger delay on mount. */
  index?: number;
}

function initials(label: string) {
  return label
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function CoverLetterCard({ coverLetter, index = 0 }: CoverLetterCardProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(coverLetter.title);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const updateCoverLetter = useUpdateCoverLetter();
  const deleteCoverLetter = useDeleteCoverLetter();

  const handleSaveTitle = async () => {
    if (editTitle.trim() && editTitle !== coverLetter.title) {
      try {
        await updateCoverLetter.mutateAsync({
          uuid: coverLetter.uuid,
          data: {
            title: editTitle.trim(),
            company_name: coverLetter.company_name,
            job_title: coverLetter.job_title,
          },
        });
      } catch {
        setEditTitle(coverLetter.title);
        return;
      }
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    // Optimistically remove the card from the list immediately
    const previousData = queryClient.getQueryData<CoverLetterListItem[]>(["coverLetters"]);
    queryClient.setQueryData<CoverLetterListItem[]>(["coverLetters"], (old) =>
      old?.filter((c) => c.uuid !== coverLetter.uuid) ?? []
    );
    try {
      await deleteCoverLetter.mutateAsync(coverLetter.uuid);
    } catch {
      // Toast handled by hook's onError; roll back the optimistic removal
      queryClient.setQueryData(["coverLetters"], previousData);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -2 }}
        className="group rounded-xl border border-border bg-surface p-5 hover:border-border-bright hover:shadow-[0_0_30px_rgba(0,194,255,0.08)] transition-all duration-200"
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-[11px] font-bold text-accent">
            {initials(coverLetter.company_name || coverLetter.title)}
          </div>
          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle();
                    if (e.key === "Escape") {
                      setEditTitle(coverLetter.title);
                      setIsEditing(false);
                    }
                  }}
                  onBlur={handleSaveTitle}
                  autoFocus
                  className="flex-1 bg-background border border-border rounded px-2 py-1 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
                <button onClick={handleSaveTitle} className="text-success">
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setEditTitle(coverLetter.title);
                    setIsEditing(false);
                  }}
                  className="text-text-tertiary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/cover-letter/${coverLetter.uuid}`}
                  className="text-sm font-semibold text-text-primary hover:text-accent transition-colors line-clamp-1"
                >
                  {coverLetter.title}
                </Link>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary shrink-0">
                  {coverLetter.source === "uploaded" ? "Uploaded" : "AI Generated"}
                </span>
                <button
                  onClick={() => setIsEditing(true)}
                  className="opacity-0 group-hover:opacity-100 text-text-tertiary hover:text-text-secondary transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-[11px] text-text-tertiary mb-4">
          <span>Updated {formatDistanceToNow(new Date(coverLetter.updated_at), { addSuffix: true })}</span>
          <span className="mx-1.5">·</span>
          <span className="inline-flex items-center gap-1">
            <BarChart3 className="w-3 h-3" />
            {coverLetter.scan_count > 0
              ? `${coverLetter.scan_count} ATS scan${coverLetter.scan_count > 1 ? "s" : ""}`
              : "Not scanned yet"}
          </span>
        </p>

        <div className="flex items-center gap-2 border-t border-border pt-3.5">
          <Link
            href={`/cover-letter/${coverLetter.uuid}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </Link>
          <button
            onClick={() => router.push(`/ats-scorer/cover-letter?coverLetter=${coverLetter.uuid}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all"
            >
            <BarChart3 className="w-3.5 h-3.5" />
            ATS Score
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-danger hover:bg-danger/10 transition-all ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title={coverLetter.title}
      />
    </>
  );
}