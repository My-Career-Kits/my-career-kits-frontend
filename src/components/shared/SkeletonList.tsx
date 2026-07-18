"use client";

import SkeletonCard from "./SkeletonCard";

interface SkeletonListProps {
  count?: number;
  /** Grid columns at the md breakpoint — defaults to 2 to match the existing
   *  resume/cover-letter list grids. Pass 3 or 4 for denser layouts. */
  columns?: 2 | 3 | 4;
}

const COLUMN_CLASS: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

export default function SkeletonList({ count = 6, columns = 2 }: SkeletonListProps) {
  return (
    <div className={`grid grid-cols-1 ${COLUMN_CLASS[columns]} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}