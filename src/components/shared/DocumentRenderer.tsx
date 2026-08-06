import type { DocumentBlock } from "@/types";

const alignClass: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

interface DocumentRendererProps {
  blocks: DocumentBlock[];
  emptyMessage?: string;
  className?: string;
}

export default function DocumentRenderer({
  blocks,
  emptyMessage = "No content available.",
  className = "",
}: DocumentRendererProps) {
  if (!blocks || blocks.length === 0) {
    return (
      <p className="text-sm text-text-tertiary italic">{emptyMessage}</p>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((b, i) => {
        // ── IMAGE BLOCK ──────────────────────────────────────────────
        if (b.type === "image") {
          return (
            <figure key={i} className="my-6 flex flex-col items-center">
              <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.image_data}
                  alt={b.text || "Document image"}
                  className="max-w-full h-auto max-h-[600px] object-contain"
                  loading="lazy"
                />
              </div>
              {b.text && (
                <figcaption className="mt-2 text-center text-xs text-text-tertiary italic">
                  {b.text}
                </figcaption>
              )}
            </figure>
          );
        }

        // ── TEXT / HEADING BLOCKS ────────────────────────────────────
        const align = alignClass[b.alignment] ?? "text-left";

        switch (b.level) {
          case "h1":
            return (
              <h1 key={i} className={`text-2xl font-bold text-text-primary mt-10 mb-3 ${align}`}>
                {b.text}
              </h1>
            );
          case "h2":
            return (
              <h2 key={i} className={`text-xl font-bold text-text-primary mt-8 mb-2 ${align}`}>
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className={`text-lg font-semibold text-text-primary mt-6 mb-2 ${align}`}>
                {b.text}
              </h3>
            );
          case "h4":
            return (
              <h4 key={i} className={`text-base font-semibold text-text-primary mt-4 mb-2 ${align}`}>
                {b.text}
              </h4>
            );
          case "h5":
            return (
              <h5 key={i} className={`text-sm font-semibold text-text-primary mt-4 mb-2 ${align}`}>
                {b.text}
              </h5>
            );
          default:
            return (
              <p key={i} className={`text-sm text-text-secondary leading-relaxed ${align}`}>
                {b.text}
              </p>
            );
        }
      })}
    </div>
  );
}