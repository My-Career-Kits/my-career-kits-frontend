"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { BlogListItem, PaginatedResponse } from "@/types";

async function fetchBlogs(page: number): Promise<PaginatedResponse<BlogListItem>> {
  const response = await api.get("/api/blog/", { params: { page } });
  return response.data;
}

export function useBlogList(page: number = 1) {
  return useQuery<PaginatedResponse<BlogListItem>>({
    queryKey: ["blogs", page],
    queryFn: () => fetchBlogs(page),
    staleTime: 5 * 60 * 1000,
  });
}