import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Resume } from "@/types";

export function useCreateManualResume() {
  return useMutation<Resume, Error, { title: string; content: unknown }>({
    mutationFn: async (payload) => {
      const { data } = await api.post("/api/resume/build/", payload);
      return data;
    },
  });
}