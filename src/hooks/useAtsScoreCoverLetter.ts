"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { AtsScore, AtsScoreListResult } from "@/types";
import { queryClient } from "@/lib/queryClient";

async function fetchCoverLetterAtsScoreList(
  page: number,
  pageSize: number,
  coverLetterUuid?: string
): Promise<AtsScoreListResult> {
  const response = await api.get(`/api/coverletter/ats-score/`, {
    params: { page, page_size: pageSize, ...(coverLetterUuid ? { coverletter: coverLetterUuid } : {}) },
  });
  return response.data;
}

export function useCoverLetterAtsScoreList(page: number = 1, pageSize: number = 10, coverLetterUuid?: string) {
  return useQuery<AtsScoreListResult>({
    queryKey: ["coverLetter-ats-scores", page, pageSize, coverLetterUuid ?? "all"],
    queryFn: () => fetchCoverLetterAtsScoreList(page, pageSize, coverLetterUuid),
    staleTime: 0,
  });
}

async function fetchCoverLetterAtsScoreDetail(scoreId: string): Promise<AtsScore> {
  const response = await api.get(`/api/coverletter/ats-score/scan/${scoreId}/`);
  return response.data;
}

export function useCoverLetterAtsScoreDetail(scoreId: string) {
  return useQuery<AtsScore>({
    queryKey: ["coverLetter-ats-score-detail", scoreId],
    queryFn: () => fetchCoverLetterAtsScoreDetail(scoreId),
    enabled: !!scoreId,
  });
}

interface CreateCoverLetterAtsScorePayload {
  coverLetterUuid: string;
  job_title: string;
  company_name?: string;
  job_description: string;
}

async function createCoverLetterAtsScore({
  coverLetterUuid,
  ...data
}: CreateCoverLetterAtsScorePayload): Promise<AtsScore> {
  const response = await api.post(`/api/coverletter/ats-score/${coverLetterUuid}/`, data);
  return response.data;
}

export function useCreateCoverLetterAtsScore() {
  return useMutation<AtsScore, unknown, CreateCoverLetterAtsScorePayload>({
    mutationFn: createCoverLetterAtsScore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coverLetter-ats-scores"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}