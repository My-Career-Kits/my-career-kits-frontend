import { MetadataRoute } from "next";
import type { PaginatedResponse, BlogListItem } from "@/types";

const SITE_URL = "https://mycareerkits.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = ["", "/blog", "/about", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blog/?page_size=1000`);
    if (!res.ok) {
      // Fetch failed — return static pages only rather than failing the
      // whole sitemap build.
      return staticPages;
    }
    const data: PaginatedResponse<BlogListItem> = await res.json();
    const blogPages: MetadataRoute.Sitemap = data.results.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.created_at,
    }));
    return [...staticPages, ...blogPages];
  } catch {
    return staticPages;
  }
}