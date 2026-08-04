"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { BlogDetail, BlogParagraph } from "@/types";
import { queryClient } from "@/lib/queryClient";

export interface BlogDraftPatch {
  title?: string;
  paragraphs?: BlogParagraph[];
  published?: boolean;
}

async function updateBlogDraft(uuid: string, patch: BlogDraftPatch): Promise<BlogDetail> {
  const response = await api.patch(`/api/blog/my/${uuid}/`, patch);
  return response.data;
}

export function useUpdateBlogDraft(uuid: string) {
  return useMutation<BlogDetail, unknown, BlogDraftPatch>({
    mutationFn: (patch) => updateBlogDraft(uuid, patch),
    onSuccess: (data) => {
      queryClient.setQueryData(["blog-draft", uuid], data);
      if (data.published) {
        queryClient.invalidateQueries({ queryKey: ["blogs"] });
        queryClient.invalidateQueries({ queryKey: ["blog", data.slug] });
      }
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}