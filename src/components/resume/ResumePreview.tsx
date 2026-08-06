"use client";

import type { Resume } from "@/types";
import { resolveResumeHeader, buildContactLine } from "@/lib/resumeHeader";
import DocumentRenderer from "@/components/shared/DocumentRenderer";

interface ResumePreviewProps {
  resume: Resume;
  currentUser?: { name?: string; email?: string };
}

export default function ResumePreview({ resume, currentUser }: ResumePreviewProps) {
  if (!resume) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] flex items-center justify-center text-text-tertiary text-sm">
        Loading resume...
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
          <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] flex items-center justify-center">
            <p className="text-sm text-text-secondary">No preview available.</p>
          </div>
        );
      }
      return (
        <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
          <div className="text-sm leading-7 text-text-secondary whitespace-pre-wrap">
            {rawText}
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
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