"use client";
import Link from "next/link";
import { Plus, UploadCloud, FolderOpen, Sparkles, FileText } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/shared/PageTransition";
import ResumeCard from "@/components/resume/ResumeCard";
import SkeletonList from "@/components/shared/SkeletonList";
import EmptyState from "@/components/shared/EmptyState";
import ErrorAlert from "@/components/shared/ErrorAlert";
import StatsCard from "@/components/dashboard/StatsCard";
import { useResumeList } from "@/hooks/useResumeList";
import { useRouter } from "next/navigation";
import { queryClient } from "@/lib/queryClient";
import { fetchResumeDetail } from "@/hooks/useResumeDetail";
import { pageHeaderCls, pageSubCls, btnPrimaryCls, btnSecondaryCls } from "@/lib/documentToolUi";

export default function ResumeListPage() {
  const router = useRouter();
  const { data: resumes, isLoading, isError, refetch } = useResumeList();
  const total = resumes?.length ?? 0;
  const aiGenerated = resumes?.filter((r) => r.source !== "uploaded").length ?? 0;
  const uploaded = resumes?.filter((r) => r.source === "uploaded").length ?? 0;

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className={pageHeaderCls}>My Resumes</h1>
            <p className={pageSubCls}>
              Manage and generate your resumes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
                href="/resume/new"
                className={`inline-flex items-center gap-2 ${btnSecondaryCls}`}
                >
                <FileText className="w-4 h-4" />
                Build Manually
            </Link>
            <Link
              href="/resume/upload"
              className={`inline-flex items-center gap-2 ${btnSecondaryCls}`}
            >
              <UploadCloud className="w-4 h-4" />
              Upload File
            </Link>
            <Link
              href="/resume/generate"
              className={`inline-flex items-center gap-2 ${btnPrimaryCls}`}
            >
              <Plus className="w-4 h-4" />
              Generate with AI
            </Link>
          </div>
        </div>

        {isError && <ErrorAlert message="Failed to load resumes" onRetry={refetch} />}

        {!isLoading && !isError && total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-3 gap-4"
          >
            <StatsCard icon={FolderOpen} title="Total resumes" value={total} />
            <StatsCard icon={Sparkles} title="AI generated" value={aiGenerated} />
            <StatsCard icon={FileText} title="Uploaded" value={uploaded} />
          </motion.div>
        )}

        {isLoading ? (
          <SkeletonList count={6} />
        ) : resumes && resumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.map((resume, i) => (
              <ResumeCard
                key={resume.uuid}
                resume={resume}
                index={i}
                onMouseEnter={() => {
                  queryClient.prefetchQuery({
                    queryKey: ["resume", resume.uuid],
                    queryFn: () => fetchResumeDetail(resume.uuid),
                    staleTime: 30 * 1000,
                  });
                }}
              />
            ))}
          </div>
        ) : (
          !isError && (
            <EmptyState
              title="No resumes yet"
              description="Get started by generating your first AI-powered resume, or upload an existing one."
              action={{
                label: "Generate your first resume",
                onClick: () => router.push("/resume/generate"),
              }}
            />
          )
        )}
      </div>
    </PageTransition>
  );
}