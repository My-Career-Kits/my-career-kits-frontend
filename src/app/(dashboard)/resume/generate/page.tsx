"use client";

import { useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Download, Save, BarChart3, Loader2, Sparkles, FileText, Briefcase, FolderGit2, BadgeCheck, Trophy, Target } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import PageTransition from "@/components/shared/PageTransition";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import ResumePreview from "@/components/resume/ResumePreview";
import RepeatableEntrySection, { type FieldDef } from "@/components/shared/RepeatableEntrySection";
import { useEntryList } from "@/hooks/useEntryList";
import { useGenerateResume } from "@/hooks/useGenerateResume";
import { useAuth } from "@/hooks/useAuth";
import type { ExperienceLevel, Resume, ResumeContent } from "@/types";
import { parseBackendError } from "@/lib/api";
import { inputCls, pageHeaderCls, pageSubCls, submitBtnCls, cardCls } from "@/lib/documentToolUi";

// ---------------------------------------------------------------------------
// Unified Configuration & Types
// ---------------------------------------------------------------------------
const experienceLevels: ExperienceLevel[] = [
  "Student", "Fresher", "Junior", "Mid Level", "Senior",
];

// ── Experience ───────────────────────────────────────────────────────────
type ExpEntry = { job_title: string; company: string; duration: string; is_current: boolean; description: string };
type ExpErrors = { job_title?: string; company?: string; duration?: string; description?: string };
const emptyExp = (): ExpEntry => ({ job_title: "", company: "", duration: "", is_current: false, description: "" });
const validateExp = (entry: ExpEntry): ExpErrors => {
  const errs: ExpErrors = {};
  const jobFilled = !!entry.job_title.trim();
  const companyFilled = !!entry.company.trim();
  const durationFilled = !!entry.duration.trim();
  const descFilled = !!entry.description.trim();
  const anyFilled = jobFilled || companyFilled || durationFilled || descFilled;
  if (anyFilled) {
    if (!jobFilled) errs.job_title = "Job title is required";
    if (!companyFilled) errs.company = "Company is required";
    if (!durationFilled) errs.duration = "Duration is required (or check \"I currently work here\")";
    if (!descFilled) errs.description = "Add a couple sentences on what you actually did";
    else if (entry.description.trim().length < 10) errs.description = "A little more detail helps the AI write real bullet points";
  }
  return errs;
};
const expFieldRows: FieldDef<ExpEntry>[][] = [
  [
    { type: "text", key: "job_title", placeholder: "Job Title" },
    { type: "text", key: "company", placeholder: "Company" },
  ],
  [
    {
      type: "text-with-checkbox",
      key: "duration",
      placeholder: "Duration (e.g. Jan 2022 – Mar 2024)",
      checkboxKey: "is_current",
      checkboxLabel: "I currently work here",
      lockedValue: "Present",
    },
  ],
  [
    {
      type: "textarea",
      key: "description",
      placeholder: "What did you actually do here? Rough notes are fine — the AI will turn this into polished bullet points. e.g. 'Managed a small backend team, cut server costs by rewriting the deployment pipeline.'",
      rows: 3,
    },
  ],
];

// ── Education ────────────────────────────────────────────────────────────
type EduEntry = { degree: string; institution: string; graduation_year: string };
type EduErrors = { degree?: string; institution?: string; graduation_year?: string };
const emptyEdu = (): EduEntry => ({ degree: "", institution: "", graduation_year: "" });
const validateEdu = (entry: EduEntry): EduErrors => {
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
  return errs;
};
const eduFieldRows: FieldDef<EduEntry>[][] = [
  [
    { type: "text", key: "degree", placeholder: "Degree / Major" },
    { type: "text", key: "institution", placeholder: "University / School Institution" },
  ],
  [{ type: "text", key: "graduation_year", placeholder: "Graduation Year (e.g. 2025)" }],
];

// ── Projects ─────────────────────────────────────────────────────────────
type ProjEntry = { name: string; tech_stack: string; description: string };
type ProjErrors = { name?: string; description?: string };
const emptyProj = (): ProjEntry => ({ name: "", tech_stack: "", description: "" });
const validateProj = (entry: ProjEntry): ProjErrors => {
  const errs: ProjErrors = {};
  const nameFilled = !!entry.name.trim();
  const descFilled = !!entry.description.trim();
  const techFilled = !!entry.tech_stack.trim();
  const anyFilled = nameFilled || techFilled || descFilled;
  if (anyFilled) {
    if (!nameFilled) errs.name = "Project name is required";
    if (!descFilled) errs.description = "Add a sentence on what it does or what you built";
    else if (entry.description.trim().length < 10) errs.description = "A little more detail helps the AI write a stronger line";
  }
  return errs;
};
const projFieldRows: FieldDef<ProjEntry>[][] = [
  [
    { type: "text", key: "name", placeholder: "Project Name" },
    { type: "text", key: "tech_stack", placeholder: "Tech Stack (optional, e.g. React, Node.js, Postgres)" },
  ],
  [
    {
      type: "textarea",
      key: "description",
      placeholder: "What does it do, and what did you build? e.g. 'A full-stack e-commerce site with secure checkout and an admin inventory dashboard.'",
      rows: 3,
    },
  ],
];

// ── Certifications ───────────────────────────────────────────────────────
type CertEntry = { name: string; issuer: string; date: string };
type CertErrors = { name?: string };
const emptyCert = (): CertEntry => ({ name: "", issuer: "", date: "" });
const validateCert = (entry: CertEntry): CertErrors => {
  const errs: CertErrors = {};
  const nameFilled = !!entry.name.trim();
  const issuerFilled = !!entry.issuer.trim();
  const dateFilled = !!entry.date.trim();
  const anyFilled = nameFilled || issuerFilled || dateFilled;
  if (anyFilled && !nameFilled) errs.name = "Certification name is required";
  return errs;
};
const certFieldRows: FieldDef<CertEntry>[][] = [
  [
    { type: "text", key: "name", placeholder: "Certification Name" },
    { type: "text", key: "issuer", placeholder: "Issuer (optional, e.g. AWS)" },
    { type: "text", key: "date", placeholder: "Date (optional, e.g. 2024)" },
  ],
];

// ── Achievements ─────────────────────────────────────────────────────────
type AchEntry = { title: string; description: string };
type AchErrors = { title?: string };
const emptyAch = (): AchEntry => ({ title: "", description: "" });
const validateAch = (entry: AchEntry): AchErrors => {
  const errs: AchErrors = {};
  const titleFilled = !!entry.title.trim();
  const descFilled = !!entry.description.trim();
  const anyFilled = titleFilled || descFilled;
  if (anyFilled && !titleFilled) errs.title = "Achievement title is required";
  return errs;
};
const achFieldRows: FieldDef<AchEntry>[][] = [
  [{ type: "text", key: "title", placeholder: "Achievement Title (e.g. Won regional hackathon)" }],
  [
    {
      type: "textarea",
      key: "description",
      placeholder: "Any extra context on scope or impact (optional) — e.g. 'Placed 1st out of 40 teams, built the winning app in 24 hours.'",
      rows: 2,
    },
  ],
];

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
  name: z.string().min(2, "Name must be at least 2 characters").or(z.literal("")),
  email: z.string().email("Enter a valid email address").or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
});

type GenerateForm = z.infer<typeof generateSchema>;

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

  const [jobDescription, setJobDescription] = useState("");

  const [skillInput, setSkillInput] = useState("");
  const [skillError, setSkillError] = useState("");

  // ── The 5 repeatable sections -- one hook call each instead of one
  //    hand-copied state block each. ──
  const exp = useEntryList<ExpEntry, ExpErrors>(emptyExp, validateExp);
  const edu = useEntryList<EduEntry, EduErrors>(emptyEdu, validateEdu);
  const proj = useEntryList<ProjEntry, ProjErrors>(emptyProj, validateProj);
  const cert = useEntryList<CertEntry, CertErrors>(emptyCert, validateCert);
  const ach = useEntryList<AchEntry, AchErrors>(emptyAch, validateAch);

  const handleExpFieldChange = (i: number, key: keyof ExpEntry, value: string | boolean) => {
    exp.updateEntry(
      i,
      (entry) => {
        const next = { ...entry, [key]: value } as ExpEntry;
        // Toggling "currently working here" locks/clears duration, same
        // behavior as before -- the backend always needs a usable value.
        if (key === "is_current" && value === true) next.duration = "Present";
        if (key === "is_current" && value === false && next.duration === "Present") next.duration = "";
        return next;
      },
      [key as keyof ExpErrors]
    );
  };
  const handleEduFieldChange = (i: number, key: keyof EduEntry, value: string | boolean) =>
    edu.updateEntry(i, (entry) => ({ ...entry, [key]: value }), [key as keyof EduErrors]);
  const handleProjFieldChange = (i: number, key: keyof ProjEntry, value: string | boolean) =>
    proj.updateEntry(i, (entry) => ({ ...entry, [key]: value }), [key as keyof ProjErrors]);
  const handleCertFieldChange = (i: number, key: keyof CertEntry, value: string | boolean) =>
    cert.updateEntry(i, (entry) => ({ ...entry, [key]: value }), [key as keyof CertErrors]);
  const handleAchFieldChange = (i: number, key: keyof AchEntry, value: string | boolean) =>
    ach.updateEntry(i, (entry) => ({ ...entry, [key]: value }), [key as keyof AchErrors]);

  // --- Layout DOM Focus Refs (top-level fields only -- see note in chat
  //     about why per-row Enter-to-next-field was dropped) ---
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const skillInputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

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
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      location: "",
    },
  });

  const skills = watch("skills") ?? [];

  const nameReg = register("name");
  const emailReg = register("email");
  const phoneReg = register("phone");
  const locationReg = register("location");
  const roleReg = register("role");

  // ---------------------------------------------------------------------------
  // Skills Tag Manipulators
  // ---------------------------------------------------------------------------
  const addSkill = useCallback(() => {
    const val = skillInput.trim();
    if (!val) return;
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

  // ---------------------------------------------------------------------------
  // Submission Pipeline
  // ---------------------------------------------------------------------------
  const onSubmit = async (data: GenerateForm) => {
    const expOk = exp.validateAll();
    const eduOk = edu.validateAll();
    const projOk = proj.validateAll();
    const certOk = cert.validateAll();
    const achOk = ach.validateAll();
    if (!expOk || !eduOk || !projOk || !certOk || !achOk) return;

    try {
      const cleanExperienceList = exp.entries
        .filter((e) => e.job_title.trim() || e.company.trim() || e.duration.trim() || e.description.trim())
        .map((e) => ({
          job_title: e.job_title.trim(),
          company: e.company.trim(),
          duration: e.duration.trim(),
          is_current: e.is_current,
          description: e.description.trim(),
        }));

      const cleanEducationList = edu.entries
        .filter((e) => e.degree.trim() || e.institution.trim() || e.graduation_year.trim())
        .map((e) => ({
          degree: e.degree.trim(),
          institution: e.institution.trim(),
          graduation_year: e.graduation_year.trim() ? Number(e.graduation_year.trim()) : undefined,
        }));

      const cleanProjectList = proj.entries
        .filter((e) => e.name.trim() || e.tech_stack.trim() || e.description.trim())
        .map((e) => ({
          name: e.name.trim(),
          tech_stack: e.tech_stack.trim() || undefined,
          description: e.description.trim(),
        }));

      const cleanCertificationList = cert.entries
        .filter((e) => e.name.trim() || e.issuer.trim() || e.date.trim())
        .map((e) => ({
          name: e.name.trim(),
          issuer: e.issuer.trim() || undefined,
          date: e.date.trim() || undefined,
        }));

      const cleanAchievementList = ach.entries
        .filter((e) => e.title.trim() || e.description.trim())
        .map((e) => ({
          title: e.title.trim(),
          description: e.description.trim() || undefined,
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
        job_description: jobDescription.trim() || undefined,
        experience_level: data.experience_level,
        skills: cleanStringArray(data.skills),
        experience: cleanExperienceList.length > 0 ? cleanExperienceList : undefined,
        education: cleanEducationList.length > 0 ? cleanEducationList : undefined,
        projects: cleanProjectList.length > 0 ? cleanProjectList : undefined,
        certifications: cleanCertificationList.length > 0 ? cleanCertificationList : undefined,
        achievements: cleanAchievementList.length > 0 ? cleanAchievementList : undefined,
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

        <div className="mb-6 text-center md:text-left">
          <h1 className={pageHeaderCls}>
            Generate Resume
          </h1>
          <p className={pageSubCls}>
            Fill in your raw career milestones and let AI format your background perfectly for ATS tracking.
          </p>
          <p className="text-text-tertiary mt-1 text-sm">
            Have an existing resume?{" "}
            <Link href="/resume/upload" className="text-accent hover:underline font-medium">
              Upload it instead
            </Link>
          </p>
        </div>

        <div className="space-y-8">
          <div className={`relative overflow-hidden ${cardCls}`}>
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

              {/* Phone + Location */}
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

              {/* Job Description */}
              <div>
                <label htmlFor="job-description" className="flex items-center gap-1.5 text-sm font-medium text-text-secondary mb-2">
                  <Target className="w-3.5 h-3.5 text-text-tertiary" />
                  Job Description{" "}
                  <span className="text-xs font-normal text-accent">
                    (optional — paste a posting to tailor this resume to it)
                  </span>
                </label>
                <textarea
                  id="job-description"
                  disabled={isPending}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job posting here to get a resume tailored to it, plus a keyword match breakdown after generation..."
                  rows={5}
                  className={`${inputCls(false)} resize-none`}
                />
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

              {/* ── The 5 repeatable sections -- one component call each
                  instead of one hand-copied JSX block each. ── */}
              <RepeatableEntrySection
                icon={Briefcase}
                label="Work Experience"
                hint="optional — leave an entry fully blank, or fill in title, company, duration & description"
                entries={exp.entries}
                errors={exp.errors}
                fieldRows={expFieldRows}
                isPending={isPending}
                onFieldChange={handleExpFieldChange}
                onBlurValidate={(i) => exp.validateOne(exp.entries[i], i)}
                onAdd={exp.addEntry}
                onRemove={exp.removeEntry}
              />

              <RepeatableEntrySection
                icon={FileText}
                label="Education Profile"
                hint="optional — leave an entry fully blank, or fill in all three fields"
                entries={edu.entries}
                errors={edu.errors}
                fieldRows={eduFieldRows}
                isPending={isPending}
                onFieldChange={handleEduFieldChange}
                onBlurValidate={(i) => edu.validateOne(edu.entries[i], i)}
                onAdd={edu.addEntry}
                onRemove={edu.removeEntry}
              />

              <RepeatableEntrySection
                icon={FolderGit2}
                label="Projects"
                hint="optional — leave an entry fully blank, or fill in name & description"
                entries={proj.entries}
                errors={proj.errors}
                fieldRows={projFieldRows}
                isPending={isPending}
                onFieldChange={handleProjFieldChange}
                onBlurValidate={(i) => proj.validateOne(proj.entries[i], i)}
                onAdd={proj.addEntry}
                onRemove={proj.removeEntry}
              />

              <RepeatableEntrySection
                icon={BadgeCheck}
                label="Certifications"
                hint="optional — leave an entry fully blank, or fill in at least the name"
                entries={cert.entries}
                errors={cert.errors}
                fieldRows={certFieldRows}
                isPending={isPending}
                onFieldChange={handleCertFieldChange}
                onBlurValidate={(i) => cert.validateOne(cert.entries[i], i)}
                onAdd={cert.addEntry}
                onRemove={cert.removeEntry}
              />

              <RepeatableEntrySection
                icon={Trophy}
                label="Achievements"
                hint="optional — leave an entry fully blank, or fill in at least the title"
                entries={ach.entries}
                errors={ach.errors}
                fieldRows={achFieldRows}
                isPending={isPending}
                onFieldChange={handleAchFieldChange}
                onBlurValidate={(i) => ach.validateOne(ach.entries[i], i)}
                onAdd={ach.addEntry}
                onRemove={ach.removeEntry}
              />

              {/* Submit */}
              <div className="pt-4">
                <button
                  ref={submitRef}
                  type="submit"
                  disabled={isPending}
                  className={submitBtnCls}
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
            <div className={`${cardCls} space-y-6`}>
              <div id="resume-preview" className="overflow-hidden rounded-xl border border-border/60">
                <ResumePreview embedded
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
                  onClick={() => router.push(`/ats-scorer/resume/${generatedResume.uuid}`)}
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