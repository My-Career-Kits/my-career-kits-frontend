"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import SkeletonCard from "@/components/shared/SkeletonCard";
import ErrorAlert from "@/components/shared/ErrorAlert";
import AtsScorePanel from "@/components/ats-scorer/AtsScorePanel";
import { useResumeAtsScoreDetail } from "@/hooks/useAtsScoreResume";

export default function ResumeAtsScanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scoreId = params.scoreID as string;

  const { data: score, isLoading, isError, refetch } = useResumeAtsScoreDetail(scoreId);

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() =>
            router.push(score?.resume_uuid ? `/ats-scorer/resume/${score.resume_uuid}` : "/ats-scorer/resume")
          }
          className="flex items-center gap-1.5 text-sm text-text-tertiary hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to scan history
        </button>

        {isLoading && <SkeletonCard />}
        {isError && <ErrorAlert message="Failed to load scan" onRetry={() => refetch()} />}

        {score && (
          <div className="rounded-xl border border-border bg-surface p-8">
            {score.resume_title && (
              <p className="text-xs text-text-tertiary mb-4">
                Resume: <span className="text-text-secondary font-medium">{score.resume_title}</span>
              </p>
            )}
            <AtsScorePanel score={score} />

            {score.resume_uuid && (
              <Link
                href={`/ats-scorer/resume/new?resume=${score.resume_uuid}`}
                className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Scan this resume again
              </Link>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}