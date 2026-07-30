"use client";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { CoverLetter } from "@/types";
import { queryClient } from "@/lib/queryClient";

interface UploadCoverLetterData {
  file: File;
}

async function uploadCoverLetter(data: UploadCoverLetterData): Promise<CoverLetter> {
  const formData = new FormData();
  formData.append("cover_letter", data.file); 
  const response = await api.post("/api/coverletter/upload/", formData);
  return response.data;
}

export function useUploadCoverLetter() {
  return useMutation<CoverLetter, unknown, UploadCoverLetterData>({
    mutationFn: uploadCoverLetter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coverLetters"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}
