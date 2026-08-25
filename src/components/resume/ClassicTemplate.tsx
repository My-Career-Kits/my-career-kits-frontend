"use client";
import type { ManualResumeData } from "@/types";

interface ClassicTemplateProps {
  data: ManualResumeData;
  /** Tall paper-like aspect ratio -- only wanted for the builder's live preview. */
  pageMode?: boolean;
  /**
   * Renders flush -- no border, background, shadow, or wide max-width --
   * so a manual/template resume looks consistent with generated/uploaded
   * resumes when shown inside a parent that already draws its own card
   * (the resume detail page).
   */
  embedded?: boolean;
}

export default function ClassicTemplate({ data, pageMode = false, embedded = false }: ClassicTemplateProps) {
  const contact = [data.location, data.email, data.phone, data.link].filter(Boolean);
  const skills = (data.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const isVisible = (k: string) => data.sectionVisible?.[k as keyof typeof data.sectionVisible] ?? true;
  const order = data.sectionOrder?.length ? data.sectionOrder : ["summary", "experience", "education", "skills", "custom"];

  const sections: Record<string, () => React.ReactNode> = {
    summary: () =>
      data.summary ? (
        <Section title="Summary">
          <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">{data.summary}</p>
        </Section>
      ) : null,
    experience: () => {
      const items = data.experience.filter((e) => e.role || e.org || e.desc);
      if (!items.length) return null;
      return (
        <Section title="Experience">
          <div className="space-y-4">
            {items.map((e) => (
              <Entry key={e.id} title={e.role} org={e.org} dates={e.dates} desc={e.desc} />
            ))}
          </div>
        </Section>
      );
    },
    education: () => {
      const items = data.education.filter((e) => e.degree || e.org);
      if (!items.length) return null;
      return (
        <Section title="Education">
          <div className="space-y-4">
            {items.map((e) => (
              <Entry key={e.id} title={e.degree} org={e.org} dates={e.dates} desc={e.desc} />
            ))}
          </div>
        </Section>
      );
    },
    skills: () =>
      skills.length ? (
        <Section title="Skills">
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-background border border-border text-xs text-text-secondary">
                {s}
              </span>
            ))}
          </div>
        </Section>
      ) : null,
    custom: () => {
      const items = data.custom.filter((c) => c.heading);
      if (!items.length) return null;
      return (
        <Section title={data.customTitle || "Additional"}>
          <div className="space-y-4">
            {items.map((c) => (
              <Entry key={c.id} title={c.heading} org={c.org} dates={c.dates} desc={c.desc} />
            ))}
          </div>
        </Section>
      );
    },
  };

  return (
    <div
      className={
        embedded
          ? "w-full"
          : `w-full max-w-[1300px] mx-auto ${
              pageMode ? "aspect-[8.5/11]" : ""
            } bg-white dark:bg-surface border border-border rounded-2xl p-14 shadow-[0_8px_40px_rgba(0,0,0,0.12)]`
      }
    >
      <div className="text-center border-b border-border pb-5">
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">{data.name || "Your Name"}</h1>
        {data.title && <p className="text-sm text-accent mt-1.5 font-medium">{data.title}</p>}
        {contact.length > 0 && (
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-3 text-xs text-text-tertiary">
            {contact.map((c, i) => (
              <span key={i}>
                {c}
                {i < contact.length - 1 && <span className="ml-3 text-border-bright">•</span>}
              </span>
            ))}
          </div>
        )}
      </div>

      {order.map((key) => (isVisible(key) ? <div key={key}>{sections[key]?.()}</div> : null))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-tertiary mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ title, org, dates, desc }: { title: string; org?: string; dates?: string; desc?: string }) {
  return (
    <div className="pl-4 border-l-2 border-border">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-text-primary">
          {title} {org && <span className="font-normal text-text-tertiary">· {org}</span>}
        </p>
        {dates && <span className="text-xs text-text-tertiary shrink-0">{dates}</span>}
      </div>
      {desc && <p className="text-sm text-text-secondary mt-1 whitespace-pre-wrap leading-relaxed">{desc}</p>}
    </div>
  );
}