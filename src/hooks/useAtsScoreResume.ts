"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { AtsScore, AtsScoreListResult } from "@/types";
import { queryClient } from "@/lib/queryClient";

async function fetchResumeAtsScoreList(
  page: number,
  pageSize: number,
  resumeUuid?: string
): Promise<AtsScoreListResult> {
  const response = await api.get(`/api/resume/ats-score/`, {
    params: { page, page_size: pageSize, ...(resumeUuid ? { resume: resumeUuid } : {}) },
  });
  return response.data;
}

export function useResumeAtsScoreList(page: number = 1, pageSize: number = 10, resumeUuid?: string) {
  return useQuery<AtsScoreListResult>({
    queryKey: ["resume-ats-scores", page, pageSize, resumeUuid ?? "all"],
    queryFn: () => fetchResumeAtsScoreList(page, pageSize, resumeUuid),
    staleTime: 0,
  });
}

async function fetchResumeAtsScoreDetail(scoreId: string): Promise<AtsScore> {
  const response = await api.get(`/api/resume/ats-score/scan/${scoreId}/`);
  return response.data;
}

export function useResumeAtsScoreDetail(scoreId: string) {
  return useQuery<AtsScore>({
    queryKey: ["resume-ats-score-detail", scoreId],
    queryFn: () => fetchResumeAtsScoreDetail(scoreId),
    enabled: !!scoreId,
  });
}

interface CreateResumeAtsScorePayload {
  resumeUuid: string;
  job_title: string;
  company_name?: string;
  job_description: string;
}

async function createResumeAtsScore({ resumeUuid, ...data }: CreateResumeAtsScorePayload): Promise<AtsScore> {
  const response = await api.post(`/api/resume/ats-score/${resumeUuid}/`, data);
  return response.data;
}

export function useCreateResumeAtsScore() {
  return useMutation<AtsScore, unknown, CreateResumeAtsScorePayload>({
    mutationFn: createResumeAtsScore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume-ats-scores"] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });
}