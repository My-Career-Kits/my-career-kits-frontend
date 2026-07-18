"use client";

import { useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Download, Save, BarChart3, Loader2, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import PageTransition from "@/components/shared/PageTransition";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import ResumePreview from "@/components/resume/ResumePreview";
import { useGenerateResume } from "@/hooks/useGenerateResume";
import { useAuth } from "@/hooks/useAuth";
import type { ExperienceLevel, Resume, ResumeContent } from "@/types";
import { parseBackendError } from "@/lib/api";

// ---------------------------------------------------------------------------
// Unified Configuration & Types
// ---------------------------------------------------------------------------
const experienceLevels: ExperienceLevel[] = [
  "Student", "Fresher", "Junior", "Mid Level", "Senior",
];

type EduEntry = { degree: string; institution: string; graduation_year: string };
type EduErrors = { degree?: string; institution?: string; graduation_year?: string };
const emptyEdu = (): EduEntry => ({ degree: "", institution: "", graduation_year: "" });

const AI_STAGES = [
  "Analyzing your skills...",
  "Crafting your experience...",
  "Optimizing for ATS...",
  "Finalizing your resume...",
];

// ---------------------------------------------------------------------------
// Form Validation Schema
// ---------------------------------------------------------------------------
const generateSchema = z.object({
  role: z.string().min(2, "Target role must be at least 2 characters"),
  experience_level: z.enum(["Student", "Fresher", "Junior", "Mid Level", "Senior"]),
  skills: z.array(z.string().min(2)).min(1, "Add at least one skill"),
  projects: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  achievements: z.array(z.string()).optional(),
  name: z.string().min(2, "Name must be at least 2 characters").or(z.literal("")),
  email: z.string().email("Enter a valid email address").or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
});

type GenerateForm = z.infer<typeof generateSchema>;

// ---------------------------------------------------------------------------
// Shared input class builder — matches CoverLetter's generate page exactly
// (text-sm, py-2.5, disabled states) rather than the larger text-base/py-3
// scale this page used previously.
// ---------------------------------------------------------------------------
const inputCls = (hasError: boolean) =>
  `w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
    hasError ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"
  }`;

// ---------------------------------------------------------------------------
// Small typed ref-merge helper — same as CoverLetterGeneratePage, replaces
// the `as any` casts previously used here to stitch RHF's ref together with
// a local ref used for Enter-key focus navigation.
// ---------------------------------------------------------------------------
function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(value);
      else (ref as React.MutableRefObject<T | null>).current = value;
    }
  };
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function Page() {
  const router = useRouter();
  const { user } = useAuth();
  const generateMutation = useGenerateResume();
  const isPending = generateMutation.isPending;
  const [generatedResume, setGeneratedResume] = useState<{ uuid: string; content: ResumeContent } | null>(null);

  // --- Local Text States for Tag Elements ---
  const [skillInput, setSkillInput] = useState("");
  const [skillError, setSkillError] = useState("");
  const [projectInput, setProjectInput] = useState("");
  const [certInput, setCertInput] = useState("");
  const [achievementInput, setAchievementInput] = useState("");

  // --- Education Local Object State (supports multiple entries) ---
  const [educationEntries, setEducationEntries] = useState<EduEntry[]>([emptyEdu()]);
  const [eduErrors, setEduErrors] = useState<EduErrors[]>([{}]);

  // --- Layout DOM Focus Refs ---
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const skillInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);
  const achievementInputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const eduRefs = useRef<Array<{ degree: HTMLInputElement | null; institution: HTMLInputElement | null; year: HTMLInputElement | null }>>([]);
  const ensureEduRef = (i: number) => {
    if (!eduRefs.current[i]) eduRefs.current[i] = { degree: null, institution: null, year: null };
    return eduRefs.current[i];
  };

  // --- React Hook Form Setup ---
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GenerateForm>({
    resolver: zodResolver(generateSchema),
    mode: "onTouched",
    defaultValues: {
      experience_level: "Junior",
      skills: [],
      projects: [],
      certifications: [],
      achievements: [],
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      location: "",
    },
  });

  const skills = watch("skills") ?? [];
  const projects = watch("projects") ?? [];
  const certifications = watch("certifications") ?? [];
  const achievements = watch("achievements") ?? [];

  const nameReg = register("name");
  const emailReg = register("email");
  const phoneReg = register("phone");
  const locationReg = register("location");
  const roleReg = register("role");

  // ---------------------------------------------------------------------------
  // Tag/Array Manipulators
  // ---------------------------------------------------------------------------
  const addSkill = useCallback(() => {
    const val = skillInput.trim();
    if (!val) {
      projectInputRef.current?.focus();
      return;
    }
    if (val.length < 2) {
      setSkillError("Skill must be at least 2 characters");
      return;
    }
    setSkillError("");
    setValue("skills", [...skills, val], { shouldValidate: true });
    setSkillInput("");
  }, [skillInput, skills, setValue]);

  const removeSkill = (i: number) =>
    setValue("skills", skills.filter((_, idx) => idx !== i), { shouldValidate: true });

  type TagField = "projects" | "certifications" | "achievements";
  const addTag = (
    field: TagField,
    value: string,
    clear: () => void,
    nextRef?: React.RefObject<HTMLInputElement | HTMLButtonElement | null>
  ) => {
    const val = value.trim();
    if (!val) {
      nextRef?.current?.focus();
      return;
    }
    if (val.length < 2) return;
    const current = (watch(field) ?? []) as string[];
    setValue(field, [...current, val], { shouldValidate: true });
    clear();
  };

  const removeTag = (field: TagField, i: number) => {
    const current = (watch(field) ?? []) as string[];
    setValue(field, current.filter((_, idx) => idx !== i));
  };

  // ---------------------------------------------------------------------------
  // Education Manual Handlers (multi-entry: all-or-nothing per entry)
  // ---------------------------------------------------------------------------
  const updateEdu = (i: number, field: keyof EduEntry, value: string) => {
    setEducationEntries((prev) => prev.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
    setEduErrors((prev) => {
      const copy = [...prev];
      if (!copy[i]) copy[i] = {};
      copy[i] = { ...copy[i], [field]: undefined };
      return copy;
    });
  };

  // An entry is either completely empty, or all three fields must be present.
  const validateEduEntry = (entry: EduEntry, i: number) => {
    const errs: EduErrors = {};
    const degreeFilled = !!entry.degree.trim();
    const instFilled = !!entry.institution.trim();
    const yearFilled = !!entry.graduation_year.trim();
    const anyFilled = degreeFilled || instFilled || yearFilled;

    if (anyFilled) {
      if (!degreeFilled) errs.degree = "Degree is required";
      else if (entry.degree.trim().length < 2) errs.degree = "Degree must be at least 2 characters";

      if (!instFilled) errs.institution = "Institution is required";
      else if (entry.institution.trim().length < 2) errs.institution = "Institution must be at least 2 characters";

      if (!yearFilled) errs.graduation_year = "Graduation year is required";
      else if (!/^\d{4}$/.test(entry.graduation_year.trim())) errs.graduation_year = "Enter a valid 4-digit year";
    }

    setEduErrors((prev) => { const c = [...prev]; c[i] = errs; return c; });
    return Object.keys(errs).length === 0;
  };

  const validateAllEdu = () => {
    let ok = true;
    educationEntries.forEach((e, i) => { if (!validateEduEntry(e, i)) ok = false; });
    return ok;
  };

  // Clicking "+" only adds a fresh row once the current last row is either
  // fully blank or fully and correctly filled in — prevents stacking up
  // several half-filled entries.
  const addEducationEntry = () => {
    const lastIndex = educationEntries.length - 1;
    const lastEntry = educationEntries[lastIndex];

    if (!validateEduEntry(lastEntry, lastIndex)) {
      return;
    }

    setEducationEntries((prev) => [...prev, emptyEdu()]);
    setEduErrors((prev) => [...prev, {}]);
  };

  const removeEducationEntry = (i: number) => {
    setEducationEntries((prev) => prev.filter((_, idx) => idx !== i));
    setEduErrors((prev) => prev.filter((_, idx) => idx !== i));
    eduRefs.current.splice(i, 1);
  };

  // ---------------------------------------------------------------------------
  // Submission Pipeline
  // ---------------------------------------------------------------------------
  const onSubmit = async (data: GenerateForm) => {
    if (!validateAllEdu()) return;

    try {
      // Only entries with at least one field touched count as "provided" —
      // fully blank entries (e.g. an extra row the user added then didn't
      // fill in) are dropped rather than submitted as empty objects.
      const cleanEducationList = educationEntries
        .filter((e) => e.degree.trim() || e.institution.trim() || e.graduation_year.trim())
        .map((e) => ({
          degree: e.degree.trim(),
          institution: e.institution.trim(),
          graduation_year: e.graduation_year.trim() ? Number(e.graduation_year.trim()) : undefined,
        }));

      const cleanStringArray = (arr: any[]) => {
        return Array.from(arr || [])
          .map((item) => (typeof item === "object" && item !== null ? String((item as any).value || (item as any).name || "") : String(item)))
          .map((str) => str.trim())
          .filter((str) => str.length > 0);
      };

      const purePayload: any = {
        name: data.name.trim() || user?.name || "",
        email: data.email.trim() || user?.email || "",
        phone: data.phone?.trim() || undefined,
        location: data.location?.trim() || undefined,
        role: data.role.trim(),
        experience_level: data.experience_level,
        skills: cleanStringArray(data.skills),
        projects: cleanStringArray(data.projects || []),
        certifications: cleanStringArray(data.certifications || []),
        achievements: cleanStringArray(data.achievements || []),
        // NOTE: sending an array here to support multiple degrees. The
        // ResumeGenerateInput type and backend currently model `education`
        // as a single object — both need updating to accept
        // Array<{ degree, institution, graduation_year? }> for this to work
        // end-to-end. Until then this will need to be trimmed to
        // cleanEducationList[0] (or undefined) to match the existing API.
        education: cleanEducationList.length > 0 ? cleanEducationList : undefined,
      };

      const result = await generateMutation.mutateAsync(purePayload);

      setGeneratedResume({ uuid: result.uuid, content: result.content });
      toast.success("Resume generated successfully!");
      router.push(`/resume/${result.uuid}`);
    } catch (err) {
      toast.error(parseBackendError(err), { duration: 6000 });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalSkills = [...skills];
    if (skillInput.trim()) {
      const val = skillInput.trim();
      if (val.length >= 2) {
        finalSkills.push(val);
        setValue("skills", finalSkills, { shouldValidate: false });
        setSkillInput("");
        setSkillError("");
      }
    }

    if (projectInput.trim() && projectInput.trim().length >= 2) {
      setValue("projects", [...((watch("projects") ?? []) as string[]), projectInput.trim()], { shouldValidate: false });
      setProjectInput("");
    }

    if (certInput.trim() && certInput.trim().length >= 2) {
      setValue("certifications", [...((watch("certifications") ?? []) as string[]), certInput.trim()], { shouldValidate: false });
      setCertInput("");
    }

    if (achievementInput.trim() && achievementInput.trim().length >= 2) {
      setValue("achievements", [...((watch("achievements") ?? []) as string[]), achievementInput.trim()], { shouldValidate: false });
      setAchievementInput("");
    }

    handleSubmit(onSubmit)(e);
  };

  // ---------------------------------------------------------------------------
  // PDF Export Engine
  // ---------------------------------------------------------------------------
  const handleDownloadPDF = async () => {
    if (!generatedResume) return;
    const html2pdf = (await import("html2pdf.js")).default;
    const element = document.getElementById("resume-preview");
    if (element) html2pdf().from(element).save("resume.pdf");
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto py-4 relative">
        <AIProcessingIndicator stages={AI_STAGES} isVisible={isPending} />

        {/* Header — sized to match CoverLetter's generate page (text-2xl/mb-6,
            not the previous text-3xl/mb-8) */}
        <div className="mb-6 text-center md:text-left">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Generate Resume
          </h1>
          <p className="text-text-secondary mt-1 text-sm">
            Fill in your raw career milestones and let AI format your background perfectly for ATS tracking.
          </p>
          <p className="text-text-tertiary mt-1 text-sm">
            Have an existing resume?{" "}
            <Link href="/resume/upload" className="text-accent hover:underline font-medium">
              Upload it instead
            </Link>
          </p>
        </div>

        {/* ── Main Workspace ── */}
        <div className="space-y-8">
          {/* Card — no more whole-card opacity/scale freeze while generating.
              Fields disable individually and a slim top progress bar carries
              the "something is happening" signal instead, matching
              CoverLetterGeneratePage. */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm">
            <AnimatePresence>
              {isPending && (
                <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden">
                  <motion.div
                    className="h-full w-1/3 bg-accent"
                    initial={{ x: "-100%" }}
                    animate={{ x: "300%" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
              )}
            </AnimatePresence>

            <form onSubmit={handleFormSubmit} className="space-y-6">

              {/* Name + Email Info Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-2">
                    Full Name
                  </label>
                  <input
                    id="name"
                    autoComplete="name"
                    disabled={isPending}
                    {...nameReg}
                    ref={mergeRefs(nameReg.ref, nameRef)}
                    placeholder={user?.name || "Your legal name"}
                    className={inputCls(!!errors.name)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); emailRef.current?.focus(); } }}
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-danger font-medium">{errors.name.message}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-2">
                    Contact Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    disabled={isPending}
                    {...emailReg}
                    ref={mergeRefs(emailReg.ref, emailRef)}
                    placeholder={user?.email || "your@email.com"}
                    className={inputCls(!!errors.email)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); phoneRef.current?.focus(); } }}
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-danger font-medium">{errors.email.message}</p>}
                </div>
              </div>

              {/* Phone + Location — optional contact fields, shown on the
                  header/PDF only when filled in. */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-text-secondary mb-2">
                    Phone <span className="text-text-tertiary font-normal">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    disabled={isPending}
                    {...phoneReg}
                    ref={mergeRefs(phoneReg.ref, phoneRef)}
                    placeholder="+1 (555) 123-4567"
                    className={inputCls(!!errors.phone)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); locationRef.current?.focus(); } }}
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-text-secondary mb-2">
                    Location <span className="text-text-tertiary font-normal">(optional)</span>
                  </label>
                  <input
                    id="location"
                    autoComplete="address-level2"
                    disabled={isPending}
                    {...locationReg}
                    ref={mergeRefs(locationReg.ref, locationRef)}
                    placeholder="San Francisco, CA"
                    className={inputCls(!!errors.location)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); roleRef.current?.focus(); } }}
                  />
                </div>
              </div>

              {/* Target Role */}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-text-secondary mb-2">
                  Target Role
                </label>
                <input
                  id="role"
                  autoComplete="organization-title"
                  disabled={isPending}
                  {...roleReg}
                  ref={mergeRefs(roleReg.ref, roleRef)}
                  placeholder="e.g. Senior Software Engineer"
                  className={inputCls(!!errors.role)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); skillInputRef.current?.focus(); } }}
                />
                {errors.role && <p className="mt-1.5 text-xs text-danger font-medium">{errors.role.message}</p>}
              </div>

              {/* Experience Level Selector */}
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">Experience Level</label>
                <div className="flex flex-wrap gap-2.5">
                  {experienceLevels.map((level) => (
                    <button
                      key={level}
                      type="button"
                      disabled={isPending}
                      onClick={() => setValue("experience_level", level)}
                      className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
                        watch("experience_level") === level
                          ? "bg-accent text-black shadow-[0_4px_12px_rgba(0,194,255,0.2)]"
                          : "bg-background border border-border text-text-secondary hover:text-text-primary hover:border-border-bright"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Skills Tag Management */}
              <div>
                <label htmlFor="skills-input" className="block text-sm font-medium text-text-secondary mb-2">
                  Skills
                </label>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {skills.map((skill, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm bg-accent/10 text-accent border border-accent/20 font-medium">
                        {skill}
                        <button type="button" disabled={isPending} onClick={() => removeSkill(i)} aria-label={`Remove ${skill}`} className="hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2.5">
                  <input
                    id="skills-input"
                    disabled={isPending}
                    ref={skillInputRef}
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      if (skillError) setSkillError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Type a core competence skill and press Enter"
                    className={inputCls(!!skillError || !!errors.skills)}
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addSkill}
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    aria-label="Add skill"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {skillError
                  ? <p className="mt-1.5 text-xs text-danger font-medium">{skillError}</p>
                  : errors.skills && <p className="mt-1.5 text-xs text-danger font-medium">{errors.skills.message}</p>
                }
              </div>

              {/* Education Section — multiple entries, all-or-nothing per entry.
                  The "+" lives in the label row, above the entries and OUTSIDE
                  the padded bordered card — same outer-edge alignment as every
                  other section's add button — rather than nested inside the
                  card's own padding (which was pushing it 16px out of line) or
                  floating below the entries. */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <FileText className="w-3.5 h-3.5 text-text-tertiary" />
                    Education Profile{" "}
                    <span className="text-xs font-normal text-accent">
                      (optional — leave an entry fully blank, or fill in all three fields)
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addEducationEntry}
                    aria-label="Add another education entry"
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {educationEntries.map((entry, i) => {
                    const refs = ensureEduRef(i);
                    const errs = eduErrors[i] ?? {};
                    return (
                      <div key={i} className="relative rounded-xl border border-border bg-background/50 p-4 space-y-3">
                        {educationEntries.length > 1 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => removeEducationEntry(i)}
                            aria-label="Remove this education entry"
                            className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.degree = el; }}
                              value={entry.degree}
                              placeholder="Degree / Major"
                              onChange={(e) => updateEdu(i, "degree", e.target.value)}
                              onBlur={() => validateEduEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.institution?.focus(); } }}
                              className={inputCls(!!errs.degree)}
                            />
                            {errs.degree && <p className="mt-1.5 text-xs text-danger font-medium">{errs.degree}</p>}
                          </div>
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.institution = el; }}
                              value={entry.institution}
                              placeholder="University / School Institution"
                              onChange={(e) => updateEdu(i, "institution", e.target.value)}
                              onBlur={() => validateEduEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.year?.focus(); } }}
                              className={inputCls(!!errs.institution)}
                            />
                            {errs.institution && <p className="mt-1.5 text-xs text-danger font-medium">{errs.institution}</p>}
                          </div>
                        </div>
                        <div>
                          <input
                            disabled={isPending}
                            ref={(el) => { refs.year = el; }}
                            type="text"
                            value={entry.graduation_year}
                            placeholder="Graduation Year (e.g. 2025)"
                            onChange={(e) => updateEdu(i, "graduation_year", e.target.value)}
                            onBlur={() => validateEduEntry(entry, i)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                projectInputRef.current?.focus();
                              }
                            }}
                            className={inputCls(!!errs.graduation_year)}
                          />
                          {errs.graduation_year && <p className="mt-1.5 text-xs text-danger font-medium">{errs.graduation_year}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Projects Array Input */}
              <div>
                <label htmlFor="projects-input" className="block text-sm font-medium text-text-secondary mb-2">Projects</label>
                {projects.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {projects.map((project, i) => (
                      <div key={i} className="flex items-center gap-2 bg-background border border-border rounded-xl px-4 py-2.5">
                        <span className="flex-1 text-sm text-text-primary">{project}</span>
                        <button type="button" disabled={isPending} onClick={() => removeTag("projects", i)} className="text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2.5">
                  <input
                    id="projects-input"
                    disabled={isPending}
                    ref={projectInputRef}
                    value={projectInput}
                    onChange={(e) => setProjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag("projects", projectInput, () => setProjectInput(""), certInputRef);
                      }
                    }}
                    placeholder="Describe a notable portfolio product piece..."
                    className={inputCls(false)}
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => addTag("projects", projectInput, () => setProjectInput(""), certInputRef)}
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Certifications Array Input */}
              <div>
                <label htmlFor="certs-input" className="block text-sm font-medium text-text-secondary mb-2">Certifications</label>
                {certifications.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {certifications.map((getCert, i) => (
                      <div key={i} className="flex items-center gap-2 bg-background border border-border rounded-xl px-4 py-2.5">
                        <span className="flex-1 text-sm text-text-primary">{getCert}</span>
                        <button type="button" disabled={isPending} onClick={() => removeTag("certifications", i)} className="text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2.5">
                  <input
                    id="certs-input"
                    disabled={isPending}
                    ref={certInputRef}
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag("certifications", certInput, () => setCertInput(""), achievementInputRef);
                      }
                    }}
                    placeholder="AWS, Scrum Master, or equivalent validations..."
                    className={inputCls(false)}
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => addTag("certifications", certInput, () => setCertInput(""), achievementInputRef)}
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Achievements Array Input */}
              <div>
                <label htmlFor="achieve-input" className="block text-sm font-medium text-text-secondary mb-2">Achievements</label>
                {achievements.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {achievements.map((ach, i) => (
                      <div key={i} className="flex items-center gap-2 bg-background border border-border rounded-xl px-4 py-2.5">
                        <span className="flex-1 text-sm text-text-primary">{ach}</span>
                        <button type="button" disabled={isPending} onClick={() => removeTag("achievements", i)} className="text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2.5">
                  <input
                    id="achieve-input"
                    disabled={isPending}
                    ref={achievementInputRef}
                    value={achievementInput}
                    onChange={(e) => setAchievementInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag("achievements", achievementInput, () => setAchievementInput(""), submitRef);
                      }
                    }}
                    placeholder="e.g. Scaled platform coverage metrics by 40%..."
                    className={inputCls(false)}
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => addTag("achievements", achievementInput, () => setAchievementInput(""), submitRef)}
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Submit — label cross-fades instead of the whole card dimming,
                  same treatment as CoverLetterGeneratePage's submit button. */}
              <div className="pt-4">
                <button
                  ref={submitRef}
                  type="submit"
                  disabled={isPending}
                  className="w-full py-3 rounded-xl bg-accent text-black font-semibold text-sm hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-70 disabled:pointer-events-none"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isPending ? (
                      <motion.span
                        key="pending"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-center gap-2.5"
                      >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing Data & Generating...
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-center gap-2.5"
                      >
                        <Sparkles className="w-4 h-4 fill-current" />
                        Generate Resume
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </form>
          </div>

          {/* ── Preview Display Container ── */}
          {generatedResume && (
            <div className="rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm space-y-6">
              <div id="resume-preview" className="overflow-hidden rounded-xl border border-border/60">
                <ResumePreview
                    resume={{
                        uuid: generatedResume.uuid,
                        title: "Generated Resume",
                        source: "generated",
                        content: generatedResume.content,
                        raw_text: "",
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                    } as Resume}
                    currentUser={{ name: user?.name, email: user?.email }}
                 />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent text-black text-sm font-semibold hover:bg-accent-dark active:scale-[0.99] transition-all shadow-[0_4px_12px_rgba(0,194,255,0.25)]"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </button>
                <button
                  onClick={() => router.push(`/resume/${generatedResume.uuid}`)}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border bg-background text-text-secondary hover:text-text-primary hover:border-border-bright active:scale-[0.99] transition-all text-sm font-semibold"
                >
                  <Save className="w-4 h-4" /> Save & View
                </button>
                <button
                  onClick={() => router.push(`/resume/${generatedResume.uuid}/analysis`)}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border bg-background text-text-secondary hover:text-accent hover:border-accent/30 active:scale-[0.99] transition-all text-sm font-semibold"
                >
                  <BarChart3 className="w-4 h-4" /> Analyze Score
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}