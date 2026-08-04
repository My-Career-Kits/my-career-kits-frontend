import type { Metadata } from "next";
import BlogCard from "@/components/blog/BlogCard";
import BlogPaginationControls from "@/components/blog/BlogPaginationControls";
import { BlogEmptyState, BlogFetchErrorState } from "@/components/blog/BlogListStates";
import type { PaginatedResponse, BlogListItem } from "@/types";

export const metadata: Metadata = {
  title: "Blog | MyCareerKits",
  description: "Career advice and product updates from MyCareerKits.",
};

type BlogListResult =
  | { status: "ok"; data: PaginatedResponse<BlogListItem> }
  | { status: "error" };

async function getBlogs(page: number): Promise<BlogListResult> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blog/?page=${page}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      return { status: "error" };
    }
    const data: PaginatedResponse<BlogListItem> = await res.json();
    return { status: "ok", data };
  } catch {
    return { status: "error" };
  }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const result = await getBlogs(page);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[80px] bg-accent/4 blur-[60px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-20">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">Blog</p>
        <h1 className="text-3xl font-bold text-text-primary mb-4">
          Career advice, from the team building MyCareerKits.
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-12 max-w-xl">
          Notes on resumes, ATS systems, job searching, and what we&apos;re building —
          straight from the team at Shenmibox Ltd.
        </p>

        {result.status === "error" && <BlogFetchErrorState />}

        {result.status === "ok" && result.data.results.length === 0 && <BlogEmptyState />}

        {result.status === "ok" && result.data.results.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {result.data.results.map((blog, i) => (
                <BlogCard key={blog.uuid} blog={blog} index={i} />
              ))}
            </div>

            <BlogPaginationControls
              currentPage={page}
              hasNext={!!result.data.next}
              hasPrevious={!!result.data.previous}
            />
          </>
        )}
      </div>
    </div>
  );
}