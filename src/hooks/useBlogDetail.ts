"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { BlogDetail } from "@/types";

async function fetchBlog(slug: string): Promise<BlogDetail> {
  const response = await api.get(`/api/blog/${slug}/`);
  return response.data;
}

export function useBlogDetail(slug: string) {
  return useQuery<BlogDetail>({
    queryKey: ["blog", slug],
    queryFn: () => fetchBlog(slug),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}