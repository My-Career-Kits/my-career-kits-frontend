"use client";
import type { Resume } from "@/types";
import { resolveResumeHeader, buildContactLine } from "@/lib/resumeHeader";

interface ResumePreviewProps {
  resume: Resume;
  /**
   * Pass the logged-in user's name/email here (e.g. from useAuth()) so that
   * if content.personal_info is missing, we fall back to the account owner's
   * real info instead of resume.title. Optional — if omitted, we just show
   * a placeholder.
   *
   * Example in the parent page:
   *   const { user } = useAuth();
   *   <ResumePreview resume={resume} currentUser={{ name: user?.name, email: user?.email }} />
   */
  currentUser?: { name?: string; email?: string };
}

/**
 * Extracted PDF text often has a hard line break every ~15 words (an
 * artifact of the original PDF's layout), plus hyphenated words split
 * across lines ("environ-\nments"). Rendered as-is, that produces the
 * broken, choppy look. This just reflows those wrap artifacts back into
 * normal readable text — real paragraph breaks (blank lines in the
 * source) are preserved; only the mid-sentence wrap breaks are removed.
 * This does not restructure the display in any other way.
 */
function reflowRawText(rawText: string): string[] {
  return rawText
    .split(/\n\s*\n/) // real paragraph breaks = blank lines
    .map((block) =>
      block
        .replace(/-\n\s*/g, "") // "environ-\nments" -> "environments"
        .replace(/\s*\n\s*/g, " ") // remaining line breaks are just wrap artifacts -> space
        .trim()
    )
    .filter((block) => block.length > 0);
}

/**
 * On-screen viewer only. Uploaded resumes (no structured `content`) show
 * their raw extracted text, reflowed for readability (see reflowRawText) —
 * this component does not otherwise restructure or add anything to an
 * uploaded file's display.
 *
 * Generated resumes use resolveResumeHeader for the name/contact header,
 * shared with the PDF export so both stay in sync.
 *
 * List sections (Experience, Education, Projects, Certifications,
 * Achievements) all use the same bulleted (list-disc) treatment, matching
 * exportResumeToPdf, so what the user sees here is exactly what they get
 * in the downloaded PDF — no section looks different between preview and
 * download.
 *
 * PDF export does not read from this component — see exportResumeToPdf.
 */
export default function ResumePreview({ resume, currentUser }: ResumePreviewProps) {
  // Belt-and-suspenders: the parent page should never render this with an
  // undefined resume, but if it ever does (a future refactor, a different
  // caller, race condition, etc.), fail soft instead of throwing a
  // TypeError that crashes the whole page.
  if (!resume) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] flex items-center justify-center text-text-tertiary text-sm">
        Loading resume...
      </div>
    );
  }

  if (resume.source === "uploaded") {
    const paragraphs = reflowRawText(resume.raw_text ?? "");
    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
        {paragraphs.map((para, i) => (
          <p key={i} className="font-sans text-sm leading-relaxed text-text-secondary mb-4 last:mb-0">
            {para}
          </p>
        ))}
      </div>
    );
  }

  const content = resume.content;
  const header = resolveResumeHeader(resume, currentUser);
  const contactLine = buildContactLine(header);
  const skills = content?.skills ?? [];
  const experience = content?.experience ?? [];
  const education = content?.education ?? [];
  const projects = content?.projects ?? [];
  const certifications = content?.certifications ?? [];
  const achievements = content?.achievements ?? [];

  // Shared bullet-list class, reused across Education, Projects,
  // Certifications, and Achievements so they all match Experience's
  // dot-bullet style (and, in turn, the PDF's bulletDot treatment).
  const bulletListClass = "list-disc list-inside space-y-1";
  const bulletItemClass = "text-sm text-text-secondary leading-relaxed";

  return (
    <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] text-text-primary">
      {/* Header */}
      <div className="border-b border-border pb-4 mb-6 text-center">
        <h1 className="text-2xl font-bold text-text-primary">{header.name}</h1>
        {contactLine && (
          <p className="text-sm text-text-secondary mt-1.5">{contactLine}</p>
        )}
      </div>

      {/* Summary */}
      {content?.summary && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Professional Summary
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary">{content.summary}</p>
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full text-xs bg-background border border-border text-text-secondary"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-2">
            Experience
          </h2>
          <div className="space-y-3.5">
            {experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-sm font-semibold text-text-primary">{exp.job_title}</h3>
                  <span className="text-xs text-text-tertiary">{exp.duration}</span>
                </div>
                <p className="text-xs text-text-secondary mb-1">{exp.company}</p>
                <ul className={bulletListClass}>
                  {(exp.bullet_points ?? []).map((point, j) => (
                    <li key={j} className="text-xs text-text-secondary leading-relaxed">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Education
          </h2>
          <ul className={bulletListClass}>
            {education.map((edu, i) => (
              <li key={i} className={bulletItemClass}>
                {edu}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Projects
          </h2>
          <ul className={bulletListClass}>
            {projects.map((proj, i) => (
              <li key={i} className={bulletItemClass}>
                {proj}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Certifications
          </h2>
          <ul className={bulletListClass}>
            {certifications.map((cert, i) => (
              <li key={i} className={bulletItemClass}>
                {cert}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-1.5">
            Achievements
          </h2>
          <ul className={bulletListClass}>
            {achievements.map((ach, i) => (
              <li key={i} className={bulletItemClass}>
                {ach}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}