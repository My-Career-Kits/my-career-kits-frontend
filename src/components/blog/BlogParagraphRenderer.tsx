import type { BlogParagraph } from "@/types";

const alignClass: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

interface BlogParagraphRendererProps {
  paragraphs: BlogParagraph[];
}

export default function BlogParagraphRenderer({ paragraphs }: BlogParagraphRendererProps) {
  if (!paragraphs || paragraphs.length === 0) {
    return (
      <p className="text-sm text-text-tertiary italic">
        This post doesn&apos;t have any content yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {paragraphs.map((p, i) => {
        const align = alignClass[p.alignment] ?? "text-left";

        switch (p.level) {
          case "h2":
            return (
              <h2 key={i} className={`text-xl font-bold text-text-primary mt-8 mb-2 ${align}`}>
                {p.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className={`text-lg font-semibold text-text-primary mt-6 mb-2 ${align}`}>
                {p.text}
              </h3>
            );
          case "h4":
            return (
              <h4 key={i} className={`text-base font-semibold text-text-primary mt-4 mb-2 ${align}`}>
                {p.text}
              </h4>
            );
          case "h5":
            return (
              <h5 key={i} className={`text-sm font-semibold text-text-primary mt-4 mb-2 ${align}`}>
                {p.text}
              </h5>
            );
          default:
            return (
              <p key={i} className={`text-sm text-text-secondary leading-relaxed ${align}`}>
                {p.text}
              </p>
            );
        }
      })}
    </div>
  );
}