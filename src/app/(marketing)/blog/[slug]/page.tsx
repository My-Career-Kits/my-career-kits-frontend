import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogParagraphRenderer from "@/components/blog/BlogParagraphRenderer";
import { BlogFetchErrorState } from "@/components/blog/BlogListStates";
import type { BlogDetail } from "@/types";

type BlogFetchResult =
  | { status: "ok"; data: BlogDetail }
  | { status: "not_found" }
  | { status: "error" };

async function getBlog(slug: string): Promise<BlogFetchResult> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blog/${slug}/`, {
      next: { revalidate: 3600 },
    });
    if (res.status === 404) {
      return { status: "not_found" };
    }
    if (!res.ok) {
      return { status: "error" };
    }
    const data: BlogDetail = await res.json();
    return { status: "ok", data };
  } catch {
    return { status: "error" };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getBlog(slug);
  if (result.status !== "ok") return {};

  const blog = result.data;
  const description = blog.raw_text.slice(0, 160);

  return {
    title: `${blog.title} | MyCareerKits Blog`,
    description,
    alternates: {
      canonical: `https://mycareerkits.com/blog/${blog.slug}`,
    },
    openGraph: {
      title: blog.title,
      description,
      type: "article",
      publishedTime: blog.created_at,
      modifiedTime: blog.updated_at,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getBlog(slug);

  // A genuinely missing/unpublished post -> real 404, good for SEO
  // (search engines shouldn't index a "couldn't load" page as if it were
  // permanently gone).
  if (result.status === "not_found") {
    notFound();
  }

  // A transient failure (network, 500, etc.) -> show a retry-worthy error,
  // not a 404 — the post may still exist, the server just didn't answer.
  if (result.status === "error") {
    return (
      <div className="relative max-w-2xl mx-auto px-6 py-20">
        <BlogFetchErrorState />
      </div>
    );
  }

  const blog = result.data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    datePublished: blog.created_at,
    dateModified: blog.updated_at,
  };

  return (
    <div className="relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[80px] bg-accent/4 blur-[60px] pointer-events-none" />

      <article className="relative max-w-2xl mx-auto px-6 py-20">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">Blog</p>
        <h1 className="text-3xl font-bold text-text-primary mb-3">{blog.title}</h1>
        <p className="text-[11px] text-text-tertiary mb-10">
          {new Date(blog.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
          {blog.updated_at !== blog.created_at && (
            <>
              {" "}
              · Updated{" "}
              {new Date(blog.updated_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </>
          )}
        </p>

        <BlogParagraphRenderer paragraphs={blog.paragraphs} />
      </article>
    </div>
  );
}