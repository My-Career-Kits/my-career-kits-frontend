"use client";

import type { CoverLetter } from "@/types";

interface CoverLetterPreviewProps {
  coverLetter: CoverLetter;
}

/**
 * On-screen viewer only. Uses the app's theme tokens so it sits correctly
 * in both light and dark mode — a white card was previously hardcoded here,
 * which looked like a foreign object dropped into a dark dashboard.
 *
 * PDF export no longer reads from this component at all — see
 * CoverLetterPrintDocument, which is a dedicated, always-light template
 * built specifically for print output.
 *
 * The title and "uploaded file" explanation are no longer shown here —
 * the title now lives in the parent detail page's card header instead,
 * so it isn't duplicated on screen.
 */
export default function CoverLetterPreview({ coverLetter }: CoverLetterPreviewProps) {
  if (coverLetter.source === "uploaded") {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-text-secondary">
          {coverLetter.raw_text}
        </pre>
      </div>
    );
  }

  const content = coverLetter.content;
  return (
    <div className="rounded-xl border border-border bg-surface p-8 max-w-3xl mx-auto min-h-[600px]">
      <div className="space-y-5">
        <p className="text-sm text-text-secondary">{content.greeting}</p>
        <p className="text-sm leading-relaxed text-text-secondary">{content.opening_paragraph}</p>
        {content.body_paragraphs.map((paragraph, i) => (
          <p key={i} className="text-sm leading-relaxed text-text-secondary">
            {paragraph}
          </p>
        ))}
        <p className="text-sm leading-relaxed text-text-secondary">{content.closing_paragraph}</p>
        <div className="pt-4">
          <p className="text-sm text-text-secondary">{content.sign_off}</p>
        </div>
      </div>
    </div>
  );
}