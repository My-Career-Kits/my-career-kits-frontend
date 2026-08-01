"use client";

import type { CoverLetter } from "@/types";

interface CoverLetterPreviewProps {
  coverLetter: CoverLetter;
}

export default function CoverLetterPreview({
  coverLetter,
}: CoverLetterPreviewProps) {
  if (coverLetter.source === "uploaded") {
    const paragraphs = coverLetter.paragraphs ?? [];

    if (paragraphs.length === 0) {
      return (
        <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px] flex items-center justify-center">
          <p className="text-sm text-text-secondary">No preview available.</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
        {/* <div className="mb-6 rounded-lg bg-amber-500/10 border border-amber-500/20 px-4 py-3">
          <p className="text-xs text-amber-400">
            This is an extracted preview. Formatting may differ from your original file.
          </p>
        </div> */}

        <div className="space-y-6">
          {paragraphs.map((paragraph, i) => (
            <p
              key={`uploaded-para-${i}`}
              className="text-sm leading-7 text-text-secondary"
              style={{
                textAlign: paragraph.alignment,
                // preserves any internal line breaks (e.g. from OCR'd
                // content) without collapsing them, while still wrapping
                // and collapsing stray extra spaces like normal text
                whiteSpace: "pre-line",
              }}
            >
              {paragraph.text}
            </p>
          ))}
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
        <p className="text-sm text-text-secondary">{content.greeting}</p>
        <p className="text-sm leading-relaxed text-text-secondary">{content.opening_paragraph}</p>
        {content.body_paragraphs.map((p, i) => (
          <p key={`ai-body-${i}`} className="text-sm leading-relaxed text-text-secondary">{p}</p>
        ))}
        <p className="text-sm leading-relaxed text-text-secondary">{content.closing_paragraph}</p>
        <div className="pt-2">
          <p className="text-sm text-text-secondary">{content.sign_off}</p>
        </div>
      </div>
    </div>
  );
}