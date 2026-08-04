"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { BlogDetail } from "@/types";
import { queryClient } from "@/lib/queryClient";

async function uploadBlog(file: File): Promise<BlogDetail> {
  const formData = new FormData();
  formData.append("blog", file);

  const response = await api.post("/api/blog/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export function useUploadBlog() {
  return useMutation<BlogDetail, unknown, File>({
    mutationFn: uploadBlog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}