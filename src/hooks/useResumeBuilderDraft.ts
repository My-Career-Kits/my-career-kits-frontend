"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCreateManualResume } from "@/hooks/useCreateManualResume";
import { useUpdateResume } from "@/hooks/useUpdateResume";
import type { ManualResumeData } from "@/types";

const DRAFT_KEY = "nwkit_resume_builder_draft";

export type SectionKey = "summary" | "experience" | "education" | "skills" | "custom";
export type ListKey = "experience" | "education" | "custom";

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export const defaultBuilderData = (): ManualResumeData => ({
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  link: "",
  summary: "",
  skills: "",
  experience: [{ id: uid(), role: "", org: "", dates: "", desc: "" }],
  education: [{ id: uid(), degree: "", org: "", dates: "", desc: "" }],
  customTitle: "Certifications",
  custom: [{ id: uid(), heading: "", org: "", dates: "", desc: "" }],
  sectionOrder: ["summary", "experience", "education", "skills", "custom"],
  sectionVisible: { summary: true, experience: true, education: true, skills: true, custom: true },
  template: "classic",
});

function emptyItemFor(list: ListKey) {
  if (list === "experience") return { id: uid(), role: "", org: "", dates: "", desc: "" };
  if (list === "education") return { id: uid(), degree: "", org: "", dates: "", desc: "" };
  return { id: uid(), heading: "", org: "", dates: "", desc: "" };
}

/**
 * Owns every piece of ResumeBuilder state so the component itself only
 * has to render. Replaces the ~15 separate useState/useCallback blocks
 * that used to live directly in ResumeBuilder.tsx.
 */
export function useResumeBuilderDraft(initialData?: ManualResumeData, resumeUuid?: string) {
  const router = useRouter();
  const createResume = useCreateManualResume();
  const updateResume = useUpdateResume();
  const isEditMode = Boolean(resumeUuid);

  const [data, setData] = useState<ManualResumeData>(() => {
    if (initialData) return { ...defaultBuilderData(), ...initialData };
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) return { ...defaultBuilderData(), ...JSON.parse(raw) };
      } catch {
        /* ignore corrupt draft */
      }
    }
    return defaultBuilderData();
  });

  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const skipNextAutosave = useRef(Boolean(initialData));

  useEffect(() => {
    if (initialData) {
      skipNextAutosave.current = true;
      setData({ ...defaultBuilderData(), ...initialData });
    }
  }, [initialData]);

  // Autosave a local draft, but only for brand-new (not-yet-saved) resumes.
  // This is a safety net against an accidental tab close, NOT the real
  // save -- the Save button is what persists to the backend.
  useEffect(() => {
    if (isEditMode) return;
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      return;
    }
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        setLastSavedAt(new Date());
      } catch {
        /* storage full / disabled -- non-fatal */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [data, isEditMode]);

  const update = useCallback((patch: Partial<ManualResumeData>) => {
    setData((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateItem = useCallback((list: ListKey, id: string, key: string, value: string) => {
    setData((prev) => ({
      ...prev,
      [list]: (prev[list] as any[]).map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }));
  }, []);

  const addItem = useCallback((list: ListKey) => {
    setData((prev) => ({ ...prev, [list]: [...(prev[list] as any[]), emptyItemFor(list)] }));
  }, []);

  const removeItem = useCallback((list: ListKey, id: string) => {
    setData((prev) => {
      const items = prev[list] as any[];
      if (items.length <= 1) return prev;
      return { ...prev, [list]: items.filter((i) => i.id !== id) };
    });
  }, []);

  const reorderList = useCallback((list: ListKey, orderedIds: string[]) => {
    setData((prev) => ({
      ...prev,
      [list]: [...(prev[list] as any[])].sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)),
    }));
  }, []);

  const reorderSections = useCallback((orderedKeys: SectionKey[]) => {
    setData((prev) => ({ ...prev, sectionOrder: orderedKeys }));
  }, []);

  const toggleSectionVisible = useCallback((key: SectionKey) => {
    setData((prev) => ({
      ...prev,
      sectionVisible: { ...prev.sectionVisible, [key]: !(prev.sectionVisible?.[key] ?? true) },
    }));
  }, []);

  // ── JSON backup export / import (client-side only, no network call) ──
  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = (data.name || "resume").trim().replace(/\s+/g, "_").toLowerCase() || "resume";
    a.href = url;
    a.download = `resume-${safeName}-backup.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [data]);

  const importBackup = useCallback((file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          setData({ ...defaultBuilderData(), ...parsed });
          toast.success("Backup restored");
          resolve();
        } catch {
          toast.error("That file isn't a valid resume backup");
          reject(new Error("invalid backup file"));
        }
      };
      reader.onerror = () => {
        toast.error("Couldn't read that file");
        reject(new Error("file read error"));
      };
      reader.readAsText(file);
    });
  }, []);

  const handleSave = useCallback(async (): Promise<
    { ok: true } | { ok: false; reason: "name" | "network" }
  > => {
    if (!data.name.trim()) {
      toast.error("Add your name before saving");
      return { ok: false, reason: "name" };
    }
    setIsSaving(true);
    try {
      if (isEditMode && resumeUuid) {
        await updateResume.mutateAsync({ uuid: resumeUuid, data: { title: data.name, content: data } });
        toast.success("Resume updated");
        router.push(`/resume/${resumeUuid}`);
      } else {
        const result = await createResume.mutateAsync({ title: data.name || "Untitled", content: data });
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
        toast.success("Resume saved");
        router.push(`/resume/${result.uuid}`);
      }
      return { ok: true };
    } catch {
      toast.error("Couldn't save your resume. Please try again.");
      return { ok: false, reason: "network" };
    } finally {
      setIsSaving(false);
    }
  }, [data, isEditMode, resumeUuid, updateResume, createResume, router]);

  return {
    data,
    setData,
    update,
    updateItem,
    addItem,
    removeItem,
    reorderList,
    reorderSections,
    toggleSectionVisible,
    exportBackup,
    importBackup,
    isSaving,
    lastSavedAt,
    handleSave,
    isEditMode,
  };
}