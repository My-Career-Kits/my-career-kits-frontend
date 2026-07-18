"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Resume } from "@/types";

export async function fetchResumeDetail(uuid: string): Promise<Resume> {
  const response = await api.get(`/api/resume/${uuid}/`);
  return response.data;
}

function isStillProcessing(resume: Resume | undefined): boolean {
  if (!resume) return false;
  return !resume.content?.personal_info?.name;
}

const MAX_POLL_ATTEMPTS = 5;

export function useResumeDetail(uuid: string | null) {
  return useQuery<Resume>({
    queryKey: ["resume", uuid],
    queryFn: () => fetchResumeDetail(uuid!),
    staleTime: 0,
    enabled: !!uuid,
    // Poll quickly a few times in case content is still being written,
    // then stop for good — never poll forever.
    refetchInterval: (query) => {
      const stillProcessing = isStillProcessing(query.state.data);
      const attempts = query.state.dataUpdateCount;
      if (stillProcessing && attempts < MAX_POLL_ATTEMPTS) return 1200;
      return false;
    },
  });
}