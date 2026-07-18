"use client";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { Resume } from "@/types";
import { queryClient } from "@/lib/queryClient";

async function uploadResume(file: File): Promise<Resume> {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/api/resume/upload/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export function useUploadResume() {
  return useMutation<Resume, unknown, File>({
    mutationFn: uploadResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}