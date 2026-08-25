"use client";
import type { ManualResumeData } from "@/types";

interface ModernTemplateProps {
  data: ManualResumeData;
  pageMode?: boolean;
  /** Flush rendering (no border/shadow/white card) for the resume detail page. */
  embedded?: boolean;
}

export default function ModernTemplate({ data, pageMode = false, embedded = false }: ModernTemplateProps) {
  const contact = [data.location, data.email, data.phone, data.link].filter(Boolean);
  const skills = (data.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const isVisible = (k: string) => data.sectionVisible?.[k as keyof typeof data.sectionVisible] ?? true;
  const showSkills = isVisible("skills");

  // Skills render in the sidebar for this layout, so exclude it from the
  // main-column order (visibility toggle above still governs whether it
  // shows at all).
  const order = (data.sectionOrder?.length ? data.sectionOrder : ["summary", "experience", "education", "skills", "custom"]).filter(
    (k) => k !== "skills"
  );

  const sections: Record<string, () => React.ReactNode> = {
    summary: () =>
      data.summary ? (
        <Section title="Profile">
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
          ? "w-full grid grid-cols-[220px_1fr] rounded-xl overflow-hidden"
          : `w-full max-w-[1300px] mx-auto ${
              pageMode ? "aspect-[8.5/11]" : ""
            } grid grid-cols-[320px_1fr] bg-white dark:bg-surface border border-border rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)]`
      }
    >
      {/* Sidebar */}
      <div
        className={`bg-background p-6 space-y-6 border-r border-border ${
          embedded ? "" : "rounded-l-2xl"
        }`}
      >
        <div>
          <h1 className="text-xl font-bold text-text-primary leading-tight">{data.name || "Your Name"}</h1>
          {data.title && <p className="text-xs text-accent mt-1 font-medium">{data.title}</p>}
        </div>
        {contact.length > 0 && (
          <div className="space-y-1.5">
            {contact.map((c, i) => (
              <p key={i} className="text-xs text-text-tertiary break-words">
                {c}
              </p>
            ))}
          </div>
        )}
        {showSkills && skills.length > 0 && (
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-accent mb-2">Skills</h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-accent/10 border border-accent/20 text-[11px] text-accent">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main */}
      <div className={embedded ? "p-6" : "p-8 rounded-r-2xl bg-white dark:bg-surface"}>
        {order.map((key) => (isVisible(key) ? <div key={key}>{sections[key]?.()}</div> : null))}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 last:mb-0">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-accent mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Entry({ title, org, dates, desc }: { title: string; org?: string; dates?: string; desc?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        {dates && <span className="text-xs text-text-tertiary shrink-0">{dates}</span>}
      </div>
      {org && <p className="text-xs text-text-tertiary">{org}</p>}
      {desc && <p className="text-sm text-text-secondary mt-1 whitespace-pre-wrap leading-relaxed">{desc}</p>}
    </div>
  );
}