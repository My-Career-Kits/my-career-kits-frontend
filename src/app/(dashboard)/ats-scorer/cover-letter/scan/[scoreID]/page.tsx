"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import SkeletonCard from "@/components/shared/SkeletonCard";
import ErrorAlert from "@/components/shared/ErrorAlert";
import AtsScorePanel from "@/components/ats-scorer/AtsScorePanel";
import { useCoverLetterAtsScoreDetail } from "@/hooks/useAtsScoreCoverLetter";

export default function CoverLetterAtsScanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scoreId = params.scoreId as string;

  const { data: score, isLoading, isError, refetch } = useCoverLetterAtsScoreDetail(scoreId);

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() =>
            router.push(
              score?.cover_letter_uuid ? `/ats-scorer/cover-letter/${score.cover_letter_uuid}` : "/ats-scorer/cover-letter"
            )
          }
          className="flex items-center gap-1.5 text-sm text-text-tertiary hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to scan history
        </button>

        {isLoading && <SkeletonCard />}
        {isError && <ErrorAlert message="Failed to load scan" onRetry={() => refetch()} />}

        {score && (
          <div className="rounded-xl border border-border bg-surface p-8">
            {score.cover_letter_title && (
              <p className="text-xs text-text-tertiary mb-4">
                Cover Letter: <span className="text-text-secondary font-medium">{score.cover_letter_title}</span>
              </p>
            )}
            <AtsScorePanel score={score} />

            {score.cover_letter_uuid && (
              <Link
                href={`/ats-scorer/cover-letter/new?coverLetter=${score.cover_letter_uuid}`}
                className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Scan this cover letter again
              </Link>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}