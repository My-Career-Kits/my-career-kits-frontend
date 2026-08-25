"use client";
import type { ManualResumeData } from "@/types";

interface CompactTemplateProps {
  data: ManualResumeData;
  pageMode?: boolean;
  embedded?: boolean;
}

export default function CompactTemplate({ data, pageMode = false, embedded = false }: CompactTemplateProps) {
  const contact = [data.location, data.email, data.phone, data.link].filter(Boolean);
  const skills = (data.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const isVisible = (k: string) => data.sectionVisible?.[k as keyof typeof data.sectionVisible] ?? true;
  const order = data.sectionOrder?.length ? data.sectionOrder : ["summary", "experience", "education", "skills", "custom"];

  const sections: Record<string, () => React.ReactNode> = {
    summary: () =>
      data.summary ? (
        <Section title="Summary">
          <p className="text-[13px] text-text-secondary leading-relaxed whitespace-pre-wrap">{data.summary}</p>
        </Section>
      ) : null,
    experience: () => {
      const items = data.experience.filter((e) => e.role || e.org || e.desc);
      if (!items.length) return null;
      return (
        <Section title="Experience">
          <div className="space-y-3">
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
          <div className="space-y-3">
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
          <p className="text-[13px] text-text-secondary leading-relaxed">{skills.join("  ·  ")}</p>
        </Section>
      ) : null,
    custom: () => {
      const items = data.custom.filter((c) => c.heading);
      if (!items.length) return null;
      return (
        <Section title={data.customTitle || "Additional"}>
          <div className="space-y-3">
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
            } bg-white dark:bg-surface border border-border rounded-2xl px-14 py-12 shadow-[0_8px_40px_rgba(0,0,0,0.12)]`
      }
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">{data.name || "Your Name"}</h1>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-1">
          {data.title && <p className="text-sm text-accent font-medium">{data.title}</p>}
          {contact.length > 0 && (
            <p className="text-xs text-text-tertiary">{contact.join("   ·   ")}</p>
          )}
        </div>
      </div>

      {order.map((key) => (isVisible(key) ? <div key={key}>{sections[key]?.()}</div> : null))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-4 last:mb-0">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-2">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ title, org, dates, desc }: { title: string; org?: string; dates?: string; desc?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-text-primary">
          {title} {org && <span className="font-normal text-text-tertiary">— {org}</span>}
        </p>
        {dates && <span className="text-xs text-text-tertiary shrink-0">{dates}</span>}
      </div>
      {desc && <p className="text-[13px] text-text-secondary mt-0.5 whitespace-pre-wrap leading-relaxed">{desc}</p>}
    </div>
  );
}