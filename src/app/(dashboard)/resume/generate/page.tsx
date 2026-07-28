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

type ExpEntry = { job_title: string; company: string; duration: string; is_current: boolean; description: string };
type ExpErrors = { job_title?: string; company?: string; duration?: string; description?: string };
const emptyExp = (): ExpEntry => ({ job_title: "", company: "", duration: "", is_current: false, description: "" });

type ProjEntry = { name: string; tech_stack: string; description: string };
type ProjErrors = { name?: string; description?: string };
const emptyProj = (): ProjEntry => ({ name: "", tech_stack: "", description: "" });

type CertEntry = { name: string; issuer: string; date: string };
type CertErrors = { name?: string };
const emptyCert = (): CertEntry => ({ name: "", issuer: "", date: "" });

type AchEntry = { title: string; description: string };
type AchErrors = { title?: string };
const emptyAch = (): AchEntry => ({ title: "", description: "" });

const AI_STAGES = [
  "Analyzing your skills...",
  "Crafting your experience...",
  "Optimizing for ATS...",
  "Finalizing your resume...",
];

// ---------------------------------------------------------------------------
// Form Validation Schema
// ---------------------------------------------------------------------------
// Experience, education, projects, certifications, and achievements are all
// managed as local entry-array state (see below) rather than through RHF —
// same reasoning as education originally: each is a set of structured,
// multi-field, add/remove-able rows rather than a single flat form value.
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

  // --- Job Description (tailoring) state — kept outside RHF since it's a
  //     single freeform field with no cross-field validation needed.
  //     Presence of this field switches generation into tailored mode
  //     (see resume_generator.py); keyword-match scoring itself lives in
  //     the separate Analyze flow, not here. ---
  const [jobDescription, setJobDescription] = useState("");

  // --- Local Text States for Skills Tag Input (skills stays simple —
  //     single keywords genuinely don't benefit from more structure) ---
  const [skillInput, setSkillInput] = useState("");
  const [skillError, setSkillError] = useState("");

  // --- Experience Local Object State (supports multiple entries) ---
  const [experienceEntries, setExperienceEntries] = useState<ExpEntry[]>([emptyExp()]);
  const [expErrors, setExpErrors] = useState<ExpErrors[]>([{}]);

  // --- Education Local Object State (supports multiple entries) ---
  const [educationEntries, setEducationEntries] = useState<EduEntry[]>([emptyEdu()]);
  const [eduErrors, setEduErrors] = useState<EduErrors[]>([{}]);

  // --- Projects Local Object State (supports multiple entries) ---
  const [projectEntries, setProjectEntries] = useState<ProjEntry[]>([emptyProj()]);
  const [projErrors, setProjErrors] = useState<ProjErrors[]>([{}]);

  // --- Certifications Local Object State (supports multiple entries) ---
  const [certificationEntries, setCertificationEntries] = useState<CertEntry[]>([emptyCert()]);
  const [certErrors, setCertErrors] = useState<CertErrors[]>([{}]);

  // --- Achievements Local Object State (supports multiple entries) ---
  const [achievementEntries, setAchievementEntries] = useState<AchEntry[]>([emptyAch()]);
  const [achErrors, setAchErrors] = useState<AchErrors[]>([{}]);

  // --- Layout DOM Focus Refs ---
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const skillInputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const expRefs = useRef<Array<{ job_title: HTMLInputElement | null; company: HTMLInputElement | null; duration: HTMLInputElement | null; description: HTMLTextAreaElement | null }>>([]);
  const ensureExpRef = (i: number) => {
    if (!expRefs.current[i]) expRefs.current[i] = { job_title: null, company: null, duration: null, description: null };
    return expRefs.current[i];
  };

  const eduRefs = useRef<Array<{ degree: HTMLInputElement | null; institution: HTMLInputElement | null; year: HTMLInputElement | null }>>([]);
  const ensureEduRef = (i: number) => {
    if (!eduRefs.current[i]) eduRefs.current[i] = { degree: null, institution: null, year: null };
    return eduRefs.current[i];
  };

  const projRefs = useRef<Array<{ name: HTMLInputElement | null; tech_stack: HTMLInputElement | null; description: HTMLTextAreaElement | null }>>([]);
  const ensureProjRef = (i: number) => {
    if (!projRefs.current[i]) projRefs.current[i] = { name: null, tech_stack: null, description: null };
    return projRefs.current[i];
  };

  const certRefs = useRef<Array<{ name: HTMLInputElement | null; issuer: HTMLInputElement | null; date: HTMLInputElement | null }>>([]);
  const ensureCertRef = (i: number) => {
    if (!certRefs.current[i]) certRefs.current[i] = { name: null, issuer: null, date: null };
    return certRefs.current[i];
  };

  const achRefs = useRef<Array<{ title: HTMLInputElement | null; description: HTMLTextAreaElement | null }>>([]);
  const ensureAchRef = (i: number) => {
    if (!achRefs.current[i]) achRefs.current[i] = { title: null, description: null };
    return achRefs.current[i];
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
  // Experience Manual Handlers (multi-entry: all-or-nothing per entry)
  // ---------------------------------------------------------------------------
  const updateExp = (i: number, field: keyof ExpEntry, value: string | boolean) => {
    setExperienceEntries((prev) =>
      prev.map((e, idx) => {
        if (idx !== i) return e;
        const next = { ...e, [field]: value } as ExpEntry;
        // Toggling "currently working here" clears/locks duration to a
        // fixed marker so the backend always gets a usable value.
        if (field === "is_current" && value === true) next.duration = "Present";
        if (field === "is_current" && value === false && next.duration === "Present") next.duration = "";
        return next;
      })
    );
    setExpErrors((prev) => {
      const copy = [...prev];
      if (!copy[i]) copy[i] = {};
      copy[i] = { ...copy[i], [field as keyof ExpErrors]: undefined };
      return copy;
    });
  };

  // An entry is either completely empty, or job_title/company/duration are
  // required, plus a minimum amount of description so the AI has something
  // real to turn into bullet points.
  const validateExpEntry = (entry: ExpEntry, i: number) => {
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

    setExpErrors((prev) => { const c = [...prev]; c[i] = errs; return c; });
    return Object.keys(errs).length === 0;
  };

  const validateAllExp = () => {
    let ok = true;
    experienceEntries.forEach((e, i) => { if (!validateExpEntry(e, i)) ok = false; });
    return ok;
  };

  const addExperienceEntry = () => {
    const lastIndex = experienceEntries.length - 1;
    if (!validateExpEntry(experienceEntries[lastIndex], lastIndex)) return;
    setExperienceEntries((prev) => [...prev, emptyExp()]);
    setExpErrors((prev) => [...prev, {}]);
  };

  const removeExperienceEntry = (i: number) => {
    setExperienceEntries((prev) => prev.filter((_, idx) => idx !== i));
    setExpErrors((prev) => prev.filter((_, idx) => idx !== i));
    expRefs.current.splice(i, 1);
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

  const addEducationEntry = () => {
    const lastIndex = educationEntries.length - 1;
    if (!validateEduEntry(educationEntries[lastIndex], lastIndex)) return;
    setEducationEntries((prev) => [...prev, emptyEdu()]);
    setEduErrors((prev) => [...prev, {}]);
  };

  const removeEducationEntry = (i: number) => {
    setEducationEntries((prev) => prev.filter((_, idx) => idx !== i));
    setEduErrors((prev) => prev.filter((_, idx) => idx !== i));
    eduRefs.current.splice(i, 1);
  };

  // ---------------------------------------------------------------------------
  // Projects Manual Handlers (multi-entry: all-or-nothing per entry).
  // Structured (name / tech stack / description) instead of a single
  // free-text line so the AI has the tech stack and actual outcome to
  // work with when writing the resume's project line.
  // ---------------------------------------------------------------------------
  const updateProj = (i: number, field: keyof ProjEntry, value: string) => {
    setProjectEntries((prev) => prev.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
    setProjErrors((prev) => {
      const copy = [...prev];
      if (!copy[i]) copy[i] = {};
      copy[i] = { ...copy[i], [field]: undefined };
      return copy;
    });
  };

  const validateProjEntry = (entry: ProjEntry, i: number) => {
    const errs: ProjErrors = {};
    const nameFilled = !!entry.name.trim();
    const techFilled = !!entry.tech_stack.trim();
    const descFilled = !!entry.description.trim();
    const anyFilled = nameFilled || techFilled || descFilled;

    if (anyFilled) {
      if (!nameFilled) errs.name = "Project name is required";
      if (!descFilled) errs.description = "Add a sentence on what it does or what you built";
      else if (entry.description.trim().length < 10) errs.description = "A little more detail helps the AI write a stronger line";
    }

    setProjErrors((prev) => { const c = [...prev]; c[i] = errs; return c; });
    return Object.keys(errs).length === 0;
  };

  const validateAllProj = () => {
    let ok = true;
    projectEntries.forEach((e, i) => { if (!validateProjEntry(e, i)) ok = false; });
    return ok;
  };

  const addProjectEntry = () => {
    const lastIndex = projectEntries.length - 1;
    if (!validateProjEntry(projectEntries[lastIndex], lastIndex)) return;
    setProjectEntries((prev) => [...prev, emptyProj()]);
    setProjErrors((prev) => [...prev, {}]);
  };

  const removeProjectEntry = (i: number) => {
    setProjectEntries((prev) => prev.filter((_, idx) => idx !== i));
    setProjErrors((prev) => prev.filter((_, idx) => idx !== i));
    projRefs.current.splice(i, 1);
  };

  // ---------------------------------------------------------------------------
  // Certifications Manual Handlers (multi-entry: all-or-nothing per entry).
  // Only the name is required — issuer/date are genuinely optional extras,
  // not core to writing a good certification line.
  // ---------------------------------------------------------------------------
  const updateCert = (i: number, field: keyof CertEntry, value: string) => {
    setCertificationEntries((prev) => prev.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
    setCertErrors((prev) => {
      const copy = [...prev];
      if (!copy[i]) copy[i] = {};
      copy[i] = { ...copy[i], [field]: undefined };
      return copy;
    });
  };

  const validateCertEntry = (entry: CertEntry, i: number) => {
    const errs: CertErrors = {};
    const nameFilled = !!entry.name.trim();
    const issuerFilled = !!entry.issuer.trim();
    const dateFilled = !!entry.date.trim();
    const anyFilled = nameFilled || issuerFilled || dateFilled;

    if (anyFilled && !nameFilled) {
      errs.name = "Certification name is required";
    }

    setCertErrors((prev) => { const c = [...prev]; c[i] = errs; return c; });
    return Object.keys(errs).length === 0;
  };

  const validateAllCert = () => {
    let ok = true;
    certificationEntries.forEach((e, i) => { if (!validateCertEntry(e, i)) ok = false; });
    return ok;
  };

  const addCertificationEntry = () => {
    const lastIndex = certificationEntries.length - 1;
    if (!validateCertEntry(certificationEntries[lastIndex], lastIndex)) return;
    setCertificationEntries((prev) => [...prev, emptyCert()]);
    setCertErrors((prev) => [...prev, {}]);
  };

  const removeCertificationEntry = (i: number) => {
    setCertificationEntries((prev) => prev.filter((_, idx) => idx !== i));
    setCertErrors((prev) => prev.filter((_, idx) => idx !== i));
    certRefs.current.splice(i, 1);
  };

  // ---------------------------------------------------------------------------
  // Achievements Manual Handlers (multi-entry: all-or-nothing per entry).
  // Only the title is required — description is optional since many
  // achievements are genuinely a single fact with nothing more to add.
  // ---------------------------------------------------------------------------
  const updateAch = (i: number, field: keyof AchEntry, value: string) => {
    setAchievementEntries((prev) => prev.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
    setAchErrors((prev) => {
      const copy = [...prev];
      if (!copy[i]) copy[i] = {};
      copy[i] = { ...copy[i], [field]: undefined };
      return copy;
    });
  };

  const validateAchEntry = (entry: AchEntry, i: number) => {
    const errs: AchErrors = {};
    const titleFilled = !!entry.title.trim();
    const descFilled = !!entry.description.trim();
    const anyFilled = titleFilled || descFilled;

    if (anyFilled && !titleFilled) {
      errs.title = "Achievement title is required";
    }

    setAchErrors((prev) => { const c = [...prev]; c[i] = errs; return c; });
    return Object.keys(errs).length === 0;
  };

  const validateAllAch = () => {
    let ok = true;
    achievementEntries.forEach((e, i) => { if (!validateAchEntry(e, i)) ok = false; });
    return ok;
  };

  const addAchievementEntry = () => {
    const lastIndex = achievementEntries.length - 1;
    if (!validateAchEntry(achievementEntries[lastIndex], lastIndex)) return;
    setAchievementEntries((prev) => [...prev, emptyAch()]);
    setAchErrors((prev) => [...prev, {}]);
  };

  const removeAchievementEntry = (i: number) => {
    setAchievementEntries((prev) => prev.filter((_, idx) => idx !== i));
    setAchErrors((prev) => prev.filter((_, idx) => idx !== i));
    achRefs.current.splice(i, 1);
  };

  // ---------------------------------------------------------------------------
  // Submission Pipeline
  // ---------------------------------------------------------------------------
  const onSubmit = async (data: GenerateForm) => {
    const expOk = validateAllExp();
    const eduOk = validateAllEdu();
    const projOk = validateAllProj();
    const certOk = validateAllCert();
    const achOk = validateAllAch();
    if (!expOk || !eduOk || !projOk || !certOk || !achOk) return;

    try {
      // Only entries with at least one field touched count as "provided" —
      // fully blank entries (e.g. an extra row the user added then didn't
      // fill in) are dropped rather than submitted as empty objects.
      const cleanExperienceList = experienceEntries
        .filter((e) => e.job_title.trim() || e.company.trim() || e.duration.trim() || e.description.trim())
        .map((e) => ({
          job_title: e.job_title.trim(),
          company: e.company.trim(),
          duration: e.duration.trim(),
          is_current: e.is_current,
          description: e.description.trim(),
        }));

      const cleanEducationList = educationEntries
        .filter((e) => e.degree.trim() || e.institution.trim() || e.graduation_year.trim())
        .map((e) => ({
          degree: e.degree.trim(),
          institution: e.institution.trim(),
          graduation_year: e.graduation_year.trim() ? Number(e.graduation_year.trim()) : undefined,
        }));

      const cleanProjectList = projectEntries
        .filter((e) => e.name.trim() || e.tech_stack.trim() || e.description.trim())
        .map((e) => ({
          name: e.name.trim(),
          tech_stack: e.tech_stack.trim() || undefined,
          description: e.description.trim(),
        }));

      const cleanCertificationList = certificationEntries
        .filter((e) => e.name.trim() || e.issuer.trim() || e.date.trim())
        .map((e) => ({
          name: e.name.trim(),
          issuer: e.issuer.trim() || undefined,
          date: e.date.trim() || undefined,
        }));

      const cleanAchievementList = achievementEntries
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

              {/* Job Description — optional. Paste a real posting to switch
                  generation into tailored mode: skills/experience get
                  prioritized around this posting's language, and a keyword
                  match card appears after generation. Leave blank for a
                  generic, role-based resume. */}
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

              {/* Experience Section — multiple entries, all-or-nothing per
                  entry, same pattern as Education below. */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <Briefcase className="w-3.5 h-3.5 text-text-tertiary" />
                    Work Experience{" "}
                    <span className="text-xs font-normal text-accent">
                      (optional — leave an entry fully blank, or fill in title, company, duration & description)
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addExperienceEntry}
                    aria-label="Add another experience entry"
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {experienceEntries.map((entry, i) => {
                    const refs = ensureExpRef(i);
                    const errs = expErrors[i] ?? {};
                    return (
                      <div key={i} className="relative rounded-xl border border-border bg-background/50 p-4 space-y-3">
                        {experienceEntries.length > 1 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => removeExperienceEntry(i)}
                            aria-label="Remove this experience entry"
                            className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.job_title = el; }}
                              value={entry.job_title}
                              placeholder="Job Title"
                              onChange={(e) => updateExp(i, "job_title", e.target.value)}
                              onBlur={() => validateExpEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.company?.focus(); } }}
                              className={inputCls(!!errs.job_title)}
                            />
                            {errs.job_title && <p className="mt-1.5 text-xs text-danger font-medium">{errs.job_title}</p>}
                          </div>
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.company = el; }}
                              value={entry.company}
                              placeholder="Company"
                              onChange={(e) => updateExp(i, "company", e.target.value)}
                              onBlur={() => validateExpEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.duration?.focus(); } }}
                              className={inputCls(!!errs.company)}
                            />
                            {errs.company && <p className="mt-1.5 text-xs text-danger font-medium">{errs.company}</p>}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-3">
                            <input
                              disabled={isPending || entry.is_current}
                              ref={(el) => { refs.duration = el; }}
                              value={entry.duration}
                              placeholder="Duration (e.g. Jan 2022 – Mar 2024)"
                              onChange={(e) => updateExp(i, "duration", e.target.value)}
                              onBlur={() => validateExpEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.description?.focus(); } }}
                              className={inputCls(!!errs.duration)}
                            />
                            <label className="flex items-center gap-1.5 text-xs text-text-secondary whitespace-nowrap shrink-0">
                              <input
                                type="checkbox"
                                disabled={isPending}
                                checked={entry.is_current}
                                onChange={(e) => updateExp(i, "is_current", e.target.checked)}
                                className="rounded border-border accent-accent"
                              />
                              I currently work here
                            </label>
                          </div>
                          {errs.duration && <p className="mt-1.5 text-xs text-danger font-medium">{errs.duration}</p>}
                        </div>

                        <div>
                          <textarea
                            disabled={isPending}
                            ref={(el) => { refs.description = el; }}
                            value={entry.description}
                            placeholder="What did you actually do here? Rough notes are fine — the AI will turn this into polished bullet points. e.g. 'Managed a small backend team, cut server costs by rewriting the deployment pipeline.'"
                            onChange={(e) => updateExp(i, "description", e.target.value)}
                            onBlur={() => validateExpEntry(entry, i)}
                            rows={3}
                            className={`${inputCls(!!errs.description)} resize-none`}
                          />
                          {errs.description && <p className="mt-1.5 text-xs text-danger font-medium">{errs.description}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Education Section — multiple entries, all-or-nothing per entry. */}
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

              {/* Projects Section — multiple structured entries. Replaces the
                  old single-line tag input: name + optional tech stack +
                  description gives the AI real material (what was built,
                  with what, and to what effect) instead of one free-text
                  sentence. */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <FolderGit2 className="w-3.5 h-3.5 text-text-tertiary" />
                    Projects{" "}
                    <span className="text-xs font-normal text-accent">
                      (optional — leave an entry fully blank, or fill in name & description)
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addProjectEntry}
                    aria-label="Add another project entry"
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {projectEntries.map((entry, i) => {
                    const refs = ensureProjRef(i);
                    const errs = projErrors[i] ?? {};
                    return (
                      <div key={i} className="relative rounded-xl border border-border bg-background/50 p-4 space-y-3">
                        {projectEntries.length > 1 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => removeProjectEntry(i)}
                            aria-label="Remove this project entry"
                            className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.name = el; }}
                              value={entry.name}
                              placeholder="Project Name"
                              onChange={(e) => updateProj(i, "name", e.target.value)}
                              onBlur={() => validateProjEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.tech_stack?.focus(); } }}
                              className={inputCls(!!errs.name)}
                            />
                            {errs.name && <p className="mt-1.5 text-xs text-danger font-medium">{errs.name}</p>}
                          </div>
                          <div>
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.tech_stack = el; }}
                              value={entry.tech_stack}
                              placeholder="Tech Stack (optional, e.g. React, Node.js, Postgres)"
                              onChange={(e) => updateProj(i, "tech_stack", e.target.value)}
                              onBlur={() => validateProjEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.description?.focus(); } }}
                              className={inputCls(false)}
                            />
                          </div>
                        </div>
                        <div>
                          <textarea
                            disabled={isPending}
                            ref={(el) => { refs.description = el; }}
                            value={entry.description}
                            placeholder="What does it do, and what did you build? e.g. 'A full-stack e-commerce site with secure checkout and an admin inventory dashboard.'"
                            onChange={(e) => updateProj(i, "description", e.target.value)}
                            onBlur={() => validateProjEntry(entry, i)}
                            rows={3}
                            className={`${inputCls(!!errs.description)} resize-none`}
                          />
                          {errs.description && <p className="mt-1.5 text-xs text-danger font-medium">{errs.description}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Certifications Section — multiple structured entries.
                  Only the name is required; issuer/date are optional extras
                  that sharpen the resume line when available. */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <BadgeCheck className="w-3.5 h-3.5 text-text-tertiary" />
                    Certifications{" "}
                    <span className="text-xs font-normal text-accent">
                      (optional — leave an entry fully blank, or fill in at least the name)
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addCertificationEntry}
                    aria-label="Add another certification entry"
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {certificationEntries.map((entry, i) => {
                    const refs = ensureCertRef(i);
                    const errs = certErrors[i] ?? {};
                    return (
                      <div key={i} className="relative rounded-xl border border-border bg-background/50 p-4 space-y-3">
                        {certificationEntries.length > 1 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => removeCertificationEntry(i)}
                            aria-label="Remove this certification entry"
                            className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="md:col-span-1">
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.name = el; }}
                              value={entry.name}
                              placeholder="Certification Name"
                              onChange={(e) => updateCert(i, "name", e.target.value)}
                              onBlur={() => validateCertEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.issuer?.focus(); } }}
                              className={inputCls(!!errs.name)}
                            />
                            {errs.name && <p className="mt-1.5 text-xs text-danger font-medium">{errs.name}</p>}
                          </div>
                          <div className="md:col-span-1">
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.issuer = el; }}
                              value={entry.issuer}
                              placeholder="Issuer (optional, e.g. AWS)"
                              onChange={(e) => updateCert(i, "issuer", e.target.value)}
                              onBlur={() => validateCertEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.date?.focus(); } }}
                              className={inputCls(false)}
                            />
                          </div>
                          <div className="md:col-span-1">
                            <input
                              disabled={isPending}
                              ref={(el) => { refs.date = el; }}
                              value={entry.date}
                              placeholder="Date (optional, e.g. 2024)"
                              onChange={(e) => updateCert(i, "date", e.target.value)}
                              onBlur={() => validateCertEntry(entry, i)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); } }}
                              className={inputCls(false)}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Achievements Section — multiple structured entries.
                  Only the title is required; description is optional since
                  plenty of achievements are genuinely a single fact. */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                    <Trophy className="w-3.5 h-3.5 text-text-tertiary" />
                    Achievements{" "}
                    <span className="text-xs font-normal text-accent">
                      (optional — leave an entry fully blank, or fill in at least the title)
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={addAchievementEntry}
                    aria-label="Add another achievement entry"
                    className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {achievementEntries.map((entry, i) => {
                    const refs = ensureAchRef(i);
                    const errs = achErrors[i] ?? {};
                    return (
                      <div key={i} className="relative rounded-xl border border-border bg-background/50 p-4 space-y-3">
                        {achievementEntries.length > 1 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => removeAchievementEntry(i)}
                            aria-label="Remove this achievement entry"
                            className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <div>
                          <input
                            disabled={isPending}
                            ref={(el) => { refs.title = el; }}
                            value={entry.title}
                            placeholder="Achievement Title (e.g. Won regional hackathon)"
                            onChange={(e) => updateAch(i, "title", e.target.value)}
                            onBlur={() => validateAchEntry(entry, i)}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); refs.description?.focus(); } }}
                            className={inputCls(!!errs.title)}
                          />
                          {errs.title && <p className="mt-1.5 text-xs text-danger font-medium">{errs.title}</p>}
                        </div>
                        <div>
                          <textarea
                            disabled={isPending}
                            ref={(el) => { refs.description = el; }}
                            value={entry.description}
                            placeholder="Any extra context on scope or impact (optional) — e.g. 'Placed 1st out of 40 teams, built the winning app in 24 hours.'"
                            onChange={(e) => updateAch(i, "description", e.target.value)}
                            onBlur={() => validateAchEntry(entry, i)}
                            rows={2}
                            className={`${inputCls(false)} resize-none`}
                          />
                        </div>
                      </div>
                    );
                  })}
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