"use client";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { CoverLetter, CoverLetterContent } from "@/types";
import { queryClient } from "@/lib/queryClient";

interface UpdateCoverLetterData {
  title: string;
  company_name: string;
  job_title: string;
  content?: CoverLetterContent;
  raw_text?: string;
}

async function updateCoverLetter(uuid: string, data: UpdateCoverLetterData): Promise<CoverLetter> {
  const response = await api.patch(`/api/coverletter/${uuid}/`, data);
  return response.data;
}

export function useUpdateCoverLetter() {
  return useMutation<CoverLetter, unknown, { uuid: string; data: UpdateCoverLetterData }>({
    mutationFn: ({ uuid, data }) => updateCoverLetter(uuid, data),
    onSuccess: (updatedCoverLetter, variables) => {
      // Instantly update the single cover letter cache with the server response
      queryClient.setQueryData(["coverLetter", variables.uuid], updatedCoverLetter);
      queryClient.invalidateQueries({ queryKey: ["coverLetters"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}