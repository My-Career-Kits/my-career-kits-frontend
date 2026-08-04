"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { BlogDetail } from "@/types";

async function fetchBlogDraft(uuid: string): Promise<BlogDetail> {
  const response = await api.get(`/api/blog/my/${uuid}/`);
  return response.data;
}

export function useBlogDraft(uuid: string) {
  return useQuery<BlogDetail>({
    queryKey: ["blog-draft", uuid],
    queryFn: () => fetchBlogDraft(uuid),
    enabled: !!uuid,
  });
}