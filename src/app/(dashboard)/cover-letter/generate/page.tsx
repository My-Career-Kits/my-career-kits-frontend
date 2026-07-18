"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner";
import PageTransition from "@/components/shared/PageTransition";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import { useGenerateCoverLetter } from "@/hooks/useGenerateCoverLetter";
import { useResumeList } from "@/hooks/useResumeList";
import { useAuth } from "@/hooks/useAuth";
import { parseBackendError } from "@/lib/api";

// ---------------------------------------------------------------------------
// Schema — all min-2 constraints, job_description min-100, optionals allow ""
// ---------------------------------------------------------------------------
const generateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").or(z.literal("")),
  email: z.string().email("Enter a valid email address").or(z.literal("")),
  job_title: z.string().min(2, "Job title must be at least 2 characters"),
  company_name: z.string().min(2, "Company name must be at least 2 characters"),
  job_description: z.string().min(100, "Job description must be at least 100 characters"),
  resume_uuid: z.string().optional(),
});

type GenerateForm = z.infer<typeof generateSchema>;

const AI_STAGES = [
  "Reading the job description...",
  "Matching your profile...",
  "Crafting your letter...",
  "Polishing the tone...",
];

// ---------------------------------------------------------------------------
// Shared input class builder — text-sm to match the rest of the app
// (ResumeEditForm / CoverLetterEditForm both use text-sm; this page was the
// one outlier at text-base)
// ---------------------------------------------------------------------------
const inputCls = (hasError: boolean) =>
  `w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
    hasError ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"
  }`;

// ---------------------------------------------------------------------------
// Small typed ref-merge helper — replaces the `as any` / `as never` casts
// that were previously used to stitch RHF's ref together with a local ref
// used for Enter-key focus navigation.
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

export default function Page() {
  const router = useRouter();
  const { user } = useAuth();
  const generateMutation = useGenerateCoverLetter();
  const { data: resumes } = useResumeList();
  const isPending = generateMutation.isPending;

  // --- focus refs for Enter-key navigation ---
  const emailRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  // --- RHF — validate on blur, then live once touched ---
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GenerateForm>({
    resolver: zodResolver(generateSchema),
    mode: "onTouched",
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      job_title: "",
      company_name: "",
      job_description: "",
      resume_uuid: "",
    },
  });

  const nameReg = register("name");
  const emailReg = register("email");
  const titleReg = register("job_title");
  const companyReg = register("company_name");
  const descReg = register("job_description");

  // ---------------------------------------------------------------------------
  // Submit — routes to the view page on success
  // ---------------------------------------------------------------------------
  const onSubmit = async (data: GenerateForm) => {
    try {
      const payload: GenerateForm = {
        ...data,
        resume_uuid: data.resume_uuid || undefined,
      };
      const result = await generateMutation.mutateAsync(payload);

      toast.success("Cover letter generated successfully!");
      router.push(`/cover-letter/${result.uuid}`);
    } catch (err) {
      toast.error(parseBackendError(err), { duration: 6000 });
    }
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto py-4 relative">
        <AIProcessingIndicator stages={AI_STAGES} isVisible={isPending} />

        <div className="mb-6 text-center md:text-left">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Create Cover Letter
          </h1>
          <p className="text-text-secondary mt-1 text-sm">
            Align your profile with any targeted role description using AI coaching mechanics.
          </p>
        </div>

        {/* Card — no more opacity/scale freeze on the whole form. Fields disable
            individually (subtle, standard) and a slim top progress bar carries
            the "something is happening" signal instead of dimming everything. */}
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

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  ref={mergeRefs(nameReg.ref)}
                  placeholder={user?.name || "Your legal name"}
                  className={inputCls(!!errors.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      emailRef.current?.focus();
                    }
                  }}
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      titleRef.current?.focus();
                    }
                  }}
                />
                {errors.email && <p className="mt-1.5 text-xs text-danger font-medium">{errors.email.message}</p>}
              </div>
            </div>

            {/* Target Job Title */}
            <div>
              <label htmlFor="job_title" className="block text-sm font-medium text-text-secondary mb-2">
                Target Job Title
              </label>
              <input
                id="job_title"
                autoComplete="organization-title"
                disabled={isPending}
                {...titleReg}
                ref={mergeRefs(titleReg.ref, titleRef)}
                placeholder="e.g. Senior Software Engineer"
                className={inputCls(!!errors.job_title)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    companyRef.current?.focus();
                  }
                }}
              />
              {errors.job_title && <p className="mt-1.5 text-xs text-danger font-medium">{errors.job_title.message}</p>}
            </div>

            {/* Target Company Name */}
            <div>
              <label htmlFor="company_name" className="block text-sm font-medium text-text-secondary mb-2">
                Company Name
              </label>
              <input
                id="company_name"
                autoComplete="organization"
                disabled={isPending}
                {...companyReg}
                ref={mergeRefs(companyReg.ref, companyRef)}
                placeholder="e.g. Stripe"
                className={inputCls(!!errors.company_name)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    descRef.current?.focus();
                  }
                }}
              />
              {errors.company_name && (
                <p className="mt-1.5 text-xs text-danger font-medium">{errors.company_name.message}</p>
              )}
            </div>

            {/* Job Description Textarea Block */}
            <div>
              <label htmlFor="job_description" className="block text-sm font-medium text-text-secondary mb-2">
                Job Description{" "}
                <span className="text-xs font-normal text-danger">(Minimum 100 characters required)</span>
              </label>
              <textarea
                id="job_description"
                disabled={isPending}
                {...descReg}
                ref={mergeRefs(descReg.ref, descRef)}
                rows={7}
                placeholder="Paste the raw job description here..."
                className={`w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] resize-none transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                  errors.job_description ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"
                }`}
                onKeyDown={(e) => {
                  if (e.key === "Tab" && !e.shiftKey && !resumes?.length) {
                    e.preventDefault();
                    submitRef.current?.focus();
                  }
                }}
              />
              {errors.job_description && (
                <p className="mt-1.5 text-xs text-danger font-medium">{errors.job_description.message}</p>
              )}
            </div>

            {/* Optional Resume Selection */}
            {resumes && resumes.length > 0 && (
              <div className="pt-2">
                <label
                  htmlFor="resume_uuid"
                  className="flex items-center gap-1.5 text-sm font-medium text-text-secondary mb-2"
                >
                  <FileText className="w-3.5 h-3.5 text-text-tertiary" />
                  Source Resume <span className="text-xs font-normal text-accent">(optional)</span>
                </label>
                <select
                  id="resume_uuid"
                  disabled={isPending}
                  {...register("resume_uuid")}
                  className={inputCls(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      submitRef.current?.focus();
                    }
                  }}
                >
                  <option value="">None</option>
                  {resumes.map((r) => (
                    <option key={r.uuid} value={r.uuid}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Submit — label cross-fades instead of the whole card dimming */}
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
                      Generating your letter...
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
                      Generate Tailored Letter
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}