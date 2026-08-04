import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface BlogPaginationControlsProps {
  currentPage: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export default function BlogPaginationControls({
  currentPage,
  hasNext,
  hasPrevious,
}: BlogPaginationControlsProps) {
  if (!hasNext && !hasPrevious) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-10">
      {hasPrevious ? (
        <Link
          href={`/blog?page=${currentPage - 1}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Previous
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-text-tertiary/50 cursor-not-allowed">
          <ChevronLeft className="w-3.5 h-3.5" /> Previous
        </span>
      )}

      <span className="text-xs text-text-tertiary px-2">Page {currentPage}</span>

      {hasNext ? (
        <Link
          href={`/blog?page=${currentPage + 1}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-text-tertiary/50 cursor-not-allowed">
          Next <ChevronRight className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
}