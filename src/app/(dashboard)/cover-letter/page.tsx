"use client";
import Link from "next/link";
import { Plus, UploadCloud, FileText, Sparkles, FolderOpen } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/shared/PageTransition";
import CoverLetterCard from "@/components/cover-letter/CoverLetterCard";
import SkeletonList from "@/components/shared/SkeletonList";
import EmptyState from "@/components/shared/EmptyState";
import ErrorAlert from "@/components/shared/ErrorAlert";
import StatsCard from "@/components/dashboard/StatsCard";
import { useCoverLetterList } from "@/hooks/useCoverLetterList";
import { useRouter } from "next/navigation";

export default function CoverLetterListPage() {
  const router = useRouter();
  const { data: coverLetters, isLoading, isError, refetch } = useCoverLetterList();

  const total = coverLetters?.length ?? 0;
  const aiGenerated = coverLetters?.filter((c) => c.source !== "uploaded").length ?? 0;
  const uploaded = coverLetters?.filter((c) => c.source === "uploaded").length ?? 0;

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">My Cover Letters</h1>
            <p className="text-text-secondary mt-1 text-sm">
              Manage and generate your cover letters
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/cover-letter/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-background text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm font-semibold"
            >
              <UploadCloud className="w-4 h-4" />
              Upload File
            </Link>
            <Link
              href="/cover-letter/generate"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
            >
              <Plus className="w-4 h-4" />
              Generate New
            </Link>
          </div>
        </div>

        {isError && <ErrorAlert message="Failed to load cover letters" onRetry={refetch} />}

        {!isLoading && !isError && total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-3 gap-4"
          >
            <StatsCard icon={FolderOpen} title="Total letters" value={total} />
            <StatsCard icon={Sparkles} title="AI generated" value={aiGenerated} />
            <StatsCard icon={FileText} title="Uploaded" value={uploaded} />
          </motion.div>
        )}

        {isLoading ? (
          <SkeletonList count={6} />
        ) : coverLetters && coverLetters.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coverLetters.map((cl, i) => (
              <CoverLetterCard key={cl.uuid} coverLetter={cl} index={i} />
            ))}
          </div>
        ) : (
          !isError && (
            <EmptyState
              title="No cover letters yet"
              description="Get started by generating your first AI-powered cover letter, or upload one you already have."
              action={{
                label: "Generate your first cover letter",
                onClick: () => router.push("/cover-letter/generate"),
              }}
            />
          )
        )}
      </div>
    </PageTransition>
  );
}