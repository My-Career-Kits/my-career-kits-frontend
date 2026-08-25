"use client";

import type { Resume } from "@/types";
import { resolveResumeHeader, buildContactLine } from "@/lib/resumeHeader";
import DocumentRenderer from "@/components/shared/DocumentRenderer";
import ResumeManualPreview from "./ResumeManualPreview";

interface ResumePreviewProps {
  resume: Resume;
  currentUser?: { name?: string; email?: string };
  /**
   * Set this when ResumePreview is rendered inside a parent that already
   * draws its own bordered/padded card (e.g. resume/[uuid]/page.tsx's
   * cardTightCls wrapper, or resume/generate/page.tsx's preview wrapper).
   * Without it, generated/uploaded resumes end up double-boxed: one card
   * from the parent, one from here, with a visible gap between them.
   */
  embedded?: boolean;
}

export default function ResumePreview({ resume, currentUser, embedded = false }: ResumePreviewProps) {
  // Only generated/uploaded resumes need this component to draw its own
  // card -- manual/template resumes already get a full "page" card from
  // ClassicTemplate/ModernTemplate/CompactTemplate, so this never adds a
  // border there regardless of `embedded`.
  //
  // Two variants: `cardCls` keeps a min-height, used ONLY for the empty
  // "No preview available" / "Loading..." placeholder states, where a
  // short centered message still needs some room. `contentCls` has no
  // forced min-height, used for actual rendered content, so a short
  // resume's card hugs its real content instead of leaving a big empty
  // gap before the bottom border -- same as every other card on the site.
  const cardCls = embedded
    ? "w-full min-h-[600px]"
    : "rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]";
  const contentCls = embedded
    ? "w-full"
    : "rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto";

  if (!resume) {
    return (
      <div className={`${cardCls} flex items-center justify-center text-text-tertiary text-sm`}>
        Loading resume...
      </div>
    );
  }

  const isManual = resume.source === "manual" || (resume.content && typeof resume.content === "object" && "template" in resume.content);
  if (isManual) {
    // Non-embedded still gets its own card-ish wrapper (the template's own
    // card handles border/bg there). Embedded drops even this padding so
    // it sits flush inside the parent's card, exactly like the
    // generated/uploaded branches below.
    return (
      <div className={embedded ? "overflow-auto flex justify-center" : "p-2 md:p-4 overflow-auto flex justify-center"}>
        <ResumeManualPreview data={resume.content as any} zoom={100} embedded={embedded} />
      </div>
    );
  }

  // ── UPLOADED RESUME: structured paragraphs (text + images) ────────────
  if (resume.source === "uploaded") {
    const paragraphs = resume.paragraphs;
    const hasParagraphs = paragraphs && paragraphs.length > 0;

    if (!hasParagraphs) {
      const rawText = resume.raw_text ?? "";
      if (!rawText.trim()) {
        return (
          <div className={`${cardCls} flex items-center justify-center`}>
            <p className="text-sm text-text-secondary">No preview available.</p>
          </div>
        );
      }
      return (
        <div className={contentCls}>
          <div className="text-sm leading-7 text-text-secondary whitespace-pre-wrap">
            {rawText}
          </div>
        </div>
      );
    }

    return (
      <div className={contentCls}>
        <DocumentRenderer blocks={paragraphs} />
      </div>
    );
  }

  // ── GENERATED RESUME: structured content view ─────────────────────────
  const content = resume.content;
  const header = resolveResumeHeader(resume, currentUser);
  const contactLine = buildContactLine(header);
  const skills = content?.skills ?? [];
  const experience = content?.experience ?? [];
  const education = content?.education ?? [];
  const projects = content?.projects ?? [];
  const certifications = content?.certifications ?? [];
  const achievements = content?.achievements ?? [];

  const bulletListClass = "list-disc list-inside space-y-1";
  const bulletItemClass = "text-sm text-text-secondary leading-relaxed";

  return (
    <div className={`${contentCls} text-text-primary`}>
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