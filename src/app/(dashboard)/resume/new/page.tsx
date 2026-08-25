"use client";
import { useSearchParams } from "next/navigation";
import PageTransition from "@/components/shared/PageTransition";
import ResumeBuilder from "@/components/resume/ResumeBuilder";
import SkeletonCard from "@/components/shared/SkeletonCard";
import { useResumeDetail } from "@/hooks/useResumeDetail";

export default function ResumeNewPage() {
  const searchParams = useSearchParams();
  const editUuid = searchParams.get("edit");
  const isEditing = Boolean(editUuid);
  const { data: resume, isPending } = useResumeDetail(editUuid);

  if (isEditing && isPending) {
    return (
      <PageTransition>
        <div className="max-w-6xl mx-auto p-8">
          <SkeletonCard />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {/* -m-6 cancels the dashboard layout's p-6 so this tool is flush to
          the viewport edges instead of floating in a padded box. */}
      <div className="-m-6 flex flex-col h-[calc(100dvh-64px)] overflow-hidden bg-background rounded-xl border border-border">
        <ResumeBuilder
          initialData={isEditing ? (resume?.content as any) : undefined}
          resumeUuid={editUuid ?? undefined}
        />
      </div>
    </PageTransition>
  );
}