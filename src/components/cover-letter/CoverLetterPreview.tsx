"use client";

import type { CoverLetter } from "@/types";

interface CoverLetterPreviewProps {
  coverLetter: CoverLetter;
}

export default function CoverLetterPreview({
  coverLetter,
}: CoverLetterPreviewProps) {
  if (coverLetter.source === "uploaded") {
    const rawText = coverLetter.raw_text ?? "";

    if (!rawText.trim()) {
      return (
        <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] flex items-center justify-center">
          <p className="text-sm text-text-secondary">No preview available.</p>
        </div>
      );
    }

    // Use raw_text as the single source of truth so the preview always
    // matches exactly what the user sees in the textarea.
    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
        <div className="text-sm leading-7 text-text-secondary whitespace-pre-wrap">
          {rawText}
        </div>
      </div>
    );
  }

  const content = {
    greeting: coverLetter.content?.greeting ?? "",
    opening_paragraph: coverLetter.content?.opening_paragraph ?? "",
    body_paragraphs: coverLetter.content?.body_paragraphs ?? [],
    closing_paragraph: coverLetter.content?.closing_paragraph ?? "",
    sign_off: coverLetter.content?.sign_off ?? "",
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
      <div className="space-y-6">
        <p className="text-sm text-text-secondary whitespace-pre-line">
          {content.greeting}
        </p>
        <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-line">
          {content.opening_paragraph}
        </p>
        {content.body_paragraphs.map((p, i) => (
          <p
            key={`ai-body-${i}`}
            className="text-sm leading-relaxed text-text-secondary whitespace-pre-line"
          >
            {p}
          </p>
        ))}
        <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-line">
          {content.closing_paragraph}
        </p>
        <div className="pt-2">
          <p className="text-sm text-text-secondary whitespace-pre-line">
            {content.sign_off}
          </p>
        </div>
      </div>
    </div>
  );
}