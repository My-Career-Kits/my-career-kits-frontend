"use client";

import { useState } from "react";
import { Pencil, Loader2 } from "lucide-react";
import type { BlogParagraph, ParagraphAlignment, BlogHeadingLevel } from "@/types";

const alignClass: Record<ParagraphAlignment, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

const headingClass: Record<Exclude<BlogHeadingLevel, null>, string> = {
  h1: "text-3xl font-bold text-text-primary mt-8 mb-2",
  h2: "text-xl font-bold text-text-primary mt-8 mb-2",
  h3: "text-lg font-semibold text-text-primary mt-6 mb-2",
  h4: "text-base font-semibold text-text-primary mt-4 mb-2",
  h5: "text-sm font-semibold text-text-primary mt-4 mb-2",
};

interface BlogEditablePreviewProps {
  title: string;
  paragraphs: BlogParagraph[];
  isDirty: boolean;
  isSaving: boolean;
  onTitleChange: (title: string) => void;
  onParagraphChange: (index: number, text: string) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export default function BlogEditablePreview({
  title,
  paragraphs,
  isDirty,
  isSaving,
  onTitleChange,
  onParagraphChange,
  onSaveDraft,
  onPublish,
}: BlogEditablePreviewProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  return (
    <div className="relative overflow-hidden">
      <div className="sticky top-0 z-10 border-b border-border bg-surface/95 backdrop-blur px-6 py-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-text-primary">Preview</p>
          <p className="text-[11px] text-text-tertiary">
            This is exactly how readers will see this post. Hover any line to edit it.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary hover:border-border-bright transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Draft
          </button>
          <button
            type="button"
            onClick={onPublish}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-black hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Publish
          </button>
        </div>
      </div>

      <article className="relative max-w-2xl mx-auto px-6 py-14">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">Blog</p>

        <div className="group/title relative mb-10">
          {editingTitle ? (
            <input
              autoFocus
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              className="w-full text-3xl font-bold text-text-primary bg-transparent border-b border-accent/40 focus:outline-none pb-1"
            />
          ) : (
            <h1
              onClick={() => setEditingTitle(true)}
              className="text-3xl font-bold text-text-primary cursor-text"
            >
              {title || <span className="text-text-tertiary italic">Untitled post</span>}
            </h1>
          )}
          {!editingTitle && (
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              aria-label="Edit title"
              className="absolute -right-7 top-1 opacity-0 group-hover/title:opacity-100 transition-opacity text-text-tertiary hover:text-accent"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-1">
          {paragraphs.length === 0 && (
            <p className="text-sm text-text-tertiary italic">
              This post doesn&apos;t have any content yet.
            </p>
          )}

          {paragraphs.map((p, i) => {
            // ── IMAGE BLOCK: render inline, not editable as text ────────
            if (p.type === "image") {
              return (
                <figure key={i} className="my-6 flex flex-col items-center py-2">
                  <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image_data}
                      alt={p.text || "Document image"}
                      className="max-w-full h-auto max-h-[600px] object-contain"
                      loading="lazy"
                    />
                  </div>
                  {p.text && (
                    <figcaption className="mt-2 text-center text-xs text-text-tertiary italic">
                      {p.text}
                    </figcaption>
                  )}
                </figure>
              );
            }

            // ── TEXT / HEADING BLOCK: editable as before ─────────────────
            const align = alignClass[p.alignment] ?? "text-left";
            const isEditing = editingIndex === i;
            const textClass = p.level
              ? headingClass[p.level]
              : "text-sm text-text-secondary leading-relaxed mt-0 mb-4";

            return (
              <div
                key={i}
                className="group/line relative rounded-md -mx-2 px-2 py-0.5 hover:bg-accent/5 transition-colors"
              >
                {isEditing ? (
                  <textarea
                    autoFocus
                    value={p.text}
                    onChange={(e) => onParagraphChange(i, e.target.value)}
                    onBlur={() => setEditingIndex(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setEditingIndex(null);
                    }}
                    rows={Math.max(2, Math.ceil(p.text.length / 80))}
                    className={`w-full bg-transparent border border-accent/30 rounded-md focus:outline-none focus:border-accent/60 p-2 ${align} ${textClass}`}
                  />
                ) : (
                  <p
                    onClick={() => setEditingIndex(i)}
                    className={`cursor-text ${align} ${textClass}`}
                  >
                    {p.text}
                  </p>
                )}
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setEditingIndex(i)}
                    aria-label="Edit this line"
                    className="absolute -right-7 top-1 opacity-0 group-hover/line:opacity-100 transition-opacity text-text-tertiary hover:text-accent"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
}