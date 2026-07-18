"use client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { parseBackendError } from "@/lib/api";
import type { ResumeAnalysis } from "@/types";
import { queryClient } from "@/lib/queryClient";

async function fetchResumeAnalysis(uuid: string): Promise<ResumeAnalysis> {
  const response = await api.get(`/api/resume/analysis/${uuid}/`);
  return response.data;
}

async function triggerResumeAnalysis(uuid: string): Promise<ResumeAnalysis> {
  const response = await api.post(`/api/resume/analysis/${uuid}/`);
  return response.data;
}

export function useResumeAnalysis(uuid: string) {
  const query = useQuery<ResumeAnalysis>({
    queryKey: ["resume-analysis", uuid],
    queryFn: () => fetchResumeAnalysis(uuid),
    staleTime: 0,
    retry: false,
  });

  const mutation = useMutation<ResumeAnalysis, unknown, string>({
    mutationFn: triggerResumeAnalysis,
    onSuccess: (data) => {
      // Write the fresh result straight into the cache instead of relying
      // only on invalidateQueries(). invalidateQueries() marks the query
      // stale and kicks off a background refetch, but doesn't wait for it —
      // there's a window between the mutation resolving (isPending -> false)
      // and that refetch landing where query.data is still the OLD value
      // (undefined, on a first-ever analysis). The analysis page reads
      // isAnalyzing=false and hasAnalysis=false in that exact window, which
      // matches neither its "loading" nor its "result" branch, so it
      // renders nothing. setQueryData closes the window: by the moment the
      // mutation resolves, the cache already holds the new analysis.
      queryClient.setQueryData(["resume-analysis", uuid], data);
      // Still invalidate so a later natural refetch (e.g. focus refetch)
      // stays honest about staleness.
      queryClient.invalidateQueries({ queryKey: ["resume-analysis", uuid] });
    },
    onError: (err) => {
      toast.error(parseBackendError(err));
    },
  });

  return { query, mutation };
}