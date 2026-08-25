"use client";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Wrench,
  Layers,
  ArrowUpDown,
  LayoutTemplate,
  ArrowLeft,
  PenLine,
  Eye,
  GripVertical,
  Check,
} from "lucide-react";
import { useRouter } from "next/navigation";
import ResumeManualPreview from "./ResumeManualPreview";
import DraggableEntryList from "./DraggableEntryList";
import { useResumeBuilderDraft, type SectionKey } from "@/hooks/useResumeBuilderDraft";
import { inputCls, labelCls, btnPrimaryCls } from "@/lib/documentToolUi";
import type { ManualResumeData } from "@/types";

const PANELS = [
  { id: "contact", num: "01", label: "Identity", icon: User },
  { id: "summary", num: "02", label: "Summary", icon: FileText },
  { id: "experience", num: "03", label: "Experience", icon: Briefcase },
  { id: "education", num: "04", label: "Education", icon: GraduationCap },
  { id: "skills", num: "05", label: "Skills", icon: Wrench },
  { id: "custom", num: "06", label: "Extra", icon: Layers },
  { id: "sections", num: "07", label: "Sections", icon: ArrowUpDown },
  { id: "template", num: "08", label: "Template", icon: LayoutTemplate },
] as const;

type PanelId = (typeof PANELS)[number]["id"];

const SECTION_LABELS: Record<SectionKey, string> = {
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  custom: "Additional",
};

const TEMPLATES = [
  { id: "classic", name: "Classic", blurb: "Single column, timeline layout" },
  { id: "modern", name: "Modern", blurb: "Two columns with a sidebar" },
  { id: "compact", name: "Compact", blurb: "Minimal, tighter rhythm, no dividers" },
] as const;

export default function ResumeBuilder({
  initialData,
  resumeUuid,
}: {
  initialData?: ManualResumeData;
  resumeUuid?: string;
}) {
  const router = useRouter();
  const {
    data,
    update,
    updateItem,
    addItem,
    removeItem,
    reorderList,
    reorderSections,
    toggleSectionVisible,
    isSaving,
    handleSave,
    isEditMode,
  } = useResumeBuilderDraft(initialData, resumeUuid);

  const [activePanel, setActivePanel] = useState<PanelId>("contact");
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  const onSave = async () => {
    const result = await handleSave();
    if (!result.ok && result.reason === "name") setActivePanel("contact");
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-surface shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isEditMode && resumeUuid && (
            <button
              onClick={() => router.push(`/resume/${resumeUuid}`)}
              className="p-1.5 rounded-lg text-text-secondary hover:bg-background transition-colors shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-black" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-none text-text-primary">Resume Builder</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onSave}
            disabled={isSaving}
            className={`${btnPrimaryCls} flex items-center gap-2 disabled:opacity-60`}
          >
            <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden flex border-b border-border bg-surface shrink-0">
        <button
          onClick={() => setMobileTab("edit")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${
            mobileTab === "edit" ? "text-accent border-b-2 border-accent" : "text-text-secondary"
          }`}
        >
          <PenLine className="w-4 h-4" /> Edit
        </button>
        <button
          onClick={() => setMobileTab("preview")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${
            mobileTab === "preview" ? "text-accent border-b-2 border-accent" : "text-text-secondary"
          }`}
        >
          <Eye className="w-4 h-4" /> Preview
        </button>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Icon rail */}
        <nav
          className={`${
            mobileTab === "preview" ? "hidden lg:flex" : "flex"
          } w-20 border-r border-border bg-surface flex-col items-center py-4 gap-2 shrink-0 overflow-y-auto`}
        >
          {PANELS.map((p) => {
            const Icon = p.icon;
            const active = activePanel === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePanel(p.id)}
                aria-label={p.label}
                className="relative flex flex-col items-center gap-1 w-16 py-1"
              >
                <span
                  className={`absolute -left-2 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-accent transition-all duration-200 ${
                    active ? "opacity-100 scale-100" : "opacity-0 scale-50"
                  }`}
                />
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? "bg-accent text-black shadow-[0_6px_18px_rgba(0,194,255,0.35)] scale-105"
                      : "bg-background text-text-tertiary hover:bg-white/[0.04] hover:text-text-secondary"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <span
                  className={`text-[10px] font-medium tracking-wide transition-colors ${
                    active ? "text-accent" : "text-text-tertiary"
                  }`}
                >
                  {p.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Panel content */}
        <div
          className={`${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          } w-full lg:w-[380px] bg-background overflow-y-auto p-5 pb-24 shrink-0`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePanel}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.15 }}
            >
              {activePanel === "contact" && (
                <div className="space-y-4">
                  <PanelHeader step="01" title="Who are you?" />
                  <Field label="Full name">
                    <input value={data.name} onChange={(e) => update({ name: e.target.value })} placeholder="Alex Morgan" className={inputCls(false)} />
                  </Field>
                  <Field label="Professional title">
                    <input value={data.title} onChange={(e) => update({ title: e.target.value })} placeholder="Product Designer" className={inputCls(false)} />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Email">
                      <input value={data.email} onChange={(e) => update({ email: e.target.value })} placeholder="alex@email.com" className={inputCls(false)} />
                    </Field>
                    <Field label="Phone">
                      <input value={data.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="+44 7000 000000" className={inputCls(false)} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Location">
                      <input value={data.location} onChange={(e) => update({ location: e.target.value })} placeholder="London, UK" className={inputCls(false)} />
                    </Field>
                    <Field label="Link">
                      <input value={data.link} onChange={(e) => update({ link: e.target.value })} placeholder="linkedin.com/in/..." className={inputCls(false)} />
                    </Field>
                  </div>
                </div>
              )}

              {activePanel === "summary" && (
                <div className="space-y-4">
                  <PanelHeader step="02" title="Professional summary" />
                  <textarea
                    value={data.summary}
                    onChange={(e) => update({ summary: e.target.value })}
                    rows={8}
                    placeholder="2-3 lines about your impact, focus, and what makes you worth interviewing..."
                    className={`${inputCls(false)} resize-y`}
                  />
                </div>
              )}

              {activePanel === "experience" && (
                <div className="space-y-4">
                  <PanelHeader step="03" title="Experience" />
                  <DraggableEntryList
                    listId="experience"
                    items={data.experience}
                    fields={[
                      { key: "role", label: "Role", placeholder: "Senior Nurse" },
                      { key: "org", label: "Company", placeholder: "NHS" },
                      { key: "dates", label: "Dates", placeholder: "2021 — Present" },
                      { key: "desc", label: "What you did", placeholder: "Built, led, shipped...", type: "textarea" },
                    ]}
                    onUpdate={(id, key, value) => updateItem("experience", id, key, value)}
                    onAdd={() => addItem("experience")}
                    onRemove={(id) => removeItem("experience", id)}
                    onReorder={(ids) => reorderList("experience", ids)}
                    addLabel="Add role"
                  />
                </div>
              )}

              {activePanel === "education" && (
                <div className="space-y-4">
                  <PanelHeader step="04" title="Education" />
                  <DraggableEntryList
                    listId="education"
                    items={data.education}
                    fields={[
                      { key: "degree", label: "Degree", placeholder: "BSc Nursing" },
                      { key: "org", label: "School", placeholder: "King's College" },
                      { key: "dates", label: "Year", placeholder: "2018 — 2021" },
                      { key: "desc", label: "Notes", placeholder: "Optional details", type: "textarea" },
                    ]}
                    onUpdate={(id, key, value) => updateItem("education", id, key, value)}
                    onAdd={() => addItem("education")}
                    onRemove={(id) => removeItem("education", id)}
                    onReorder={(ids) => reorderList("education", ids)}
                    addLabel="Add education"
                  />
                </div>
              )}

              {activePanel === "skills" && (
                <div className="space-y-4">
                  <PanelHeader step="05" title="Skills" />
                  <textarea
                    value={data.skills}
                    onChange={(e) => update({ skills: e.target.value })}
                    rows={6}
                    placeholder="Figma, UX Research, Design Systems..."
                    className={inputCls(false)}
                  />
                  <p className="text-xs text-text-tertiary">Comma separated. Each one becomes a pill in the preview.</p>
                </div>
              )}

              {activePanel === "custom" && (
                <div className="space-y-4">
                  <PanelHeader step="06" title="Additional section" />
                  <Field label="Section title">
                    <input
                      value={data.customTitle}
                      onChange={(e) => update({ customTitle: e.target.value })}
                      placeholder="Certifications"
                      className={inputCls(false)}
                    />
                  </Field>
                  <DraggableEntryList
                    listId="custom"
                    items={data.custom}
                    fields={[
                      { key: "heading", label: "Title", placeholder: "AWS Certified Solutions Architect" },
                      { key: "org", label: "Issuer / Org", placeholder: "Amazon" },
                      { key: "dates", label: "Date", placeholder: "2024" },
                      { key: "desc", label: "Details", placeholder: "Optional details", type: "textarea" },
                    ]}
                    onUpdate={(id, key, value) => updateItem("custom", id, key, value)}
                    onAdd={() => addItem("custom")}
                    onRemove={(id) => removeItem("custom", id)}
                    onReorder={(ids) => reorderList("custom", ids)}
                    addLabel="Add item"
                  />
                </div>
              )}

              {activePanel === "sections" && (
                <div className="space-y-4">
                  <PanelHeader step="07" title="Sections" />
                  <p className="text-xs text-text-tertiary -mt-2">
                    Drag to reorder. Toggle a section off to hide it without deleting its content.
                  </p>
                  <SectionOrderList
                    order={data.sectionOrder}
                    visible={data.sectionVisible}
                    onReorder={reorderSections}
                    onToggleVisible={toggleSectionVisible}
                  />
                </div>
              )}

              {activePanel === "template" && (
                <div className="space-y-4">
                  <PanelHeader step="08" title="Template" />
                  <div className="grid grid-cols-1 gap-3">
                    {TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => update({ template: t.id as ManualResumeData["template"] })}
                        className={`rounded-xl border-2 p-4 text-left transition-all ${
                          data.template === t.id
                            ? "border-accent bg-accent/10"
                            : "border-border bg-surface hover:border-border-bright"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-text-primary">{t.name}</p>
                          {data.template === t.id && <Check className="w-4 h-4 text-accent" />}
                        </div>
                        <p className="text-xs text-text-tertiary mt-1">{t.blurb}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Live preview */}
        <div className={`${mobileTab === "edit" ? "hidden lg:flex" : "flex"} flex-1 bg-background flex-col min-h-0`}>
          <div
            className="flex-1 overflow-auto p-4 flex justify-center items-start"
            style={{
              backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              backgroundPosition: "center",
            }}
          >
            <ResumeManualPreview data={data} zoom={100} pageMode />
          </div>
        </div>
      </div>
    </div>
  );
}

function PanelHeader({ step, title }: { step: string; title: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-accent font-mono mb-1.5">{step} — Editing</p>
      <h2 className="text-lg font-bold text-text-primary">{title}</h2>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function getDragAfterLi(container: Element, y: number) {
  const els = Array.from(container.querySelectorAll<HTMLElement>("li[data-key]:not(.dragging)"));
  return els.reduce<{ offset: number; element: HTMLElement | null }>(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) return { offset, element: child };
      return closest;
    },
    { offset: -Infinity, element: null }
  ).element;
}

function SectionOrderList({
  order,
  visible,
  onReorder,
  onToggleVisible,
}: {
  order: SectionKey[];
  visible: Record<SectionKey, boolean>;
  onReorder: (keys: SectionKey[]) => void;
  onToggleVisible: (key: SectionKey) => void;
}) {
  const dragKey = useRef<SectionKey | null>(null);
  const listId = "section-order-list";

  return (
    <ul
      id={listId}
      className="space-y-2"
      onDragOver={(e) => {
        e.preventDefault();
        const ul = e.currentTarget;
        const after = getDragAfterLi(ul, e.clientY);
        const dragging = ul.querySelector<HTMLElement>(`[data-key="${dragKey.current}"]`);
        if (!dragging) return;
        if (after) ul.insertBefore(dragging, after);
        else ul.appendChild(dragging);
      }}
    >
      {order.map((key) => (
        <li
          key={key}
          data-key={key}
          draggable
          onDragStart={() => {
            dragKey.current = key;
          }}
          onDragEnd={() => {
            const ul = document.getElementById(listId);
            if (!ul) return;
            const keys = Array.from(ul.querySelectorAll("li[data-key]")).map(
              (li) => li.getAttribute("data-key") as SectionKey
            );
            onReorder(keys);
            dragKey.current = null;
          }}
          className="flex items-center gap-2 rounded-xl border border-border bg-surface p-3 cursor-grab active:cursor-grabbing text-sm"
        >
          <GripVertical className="w-4 h-4 text-text-tertiary shrink-0" />
          <span className="flex-1 text-text-primary">{SECTION_LABELS[key]}</span>
          <button
            type="button"
            onClick={() => onToggleVisible(key)}
            className={`text-xs px-2 py-1 rounded-md transition-colors ${
              (visible[key] ?? true) ? "text-accent bg-accent/10" : "text-text-tertiary bg-white/[0.04]"
            }`}
          >
            {(visible[key] ?? true) ? "Shown" : "Hidden"}
          </button>
        </li>
      ))}
    </ul>
  );
}