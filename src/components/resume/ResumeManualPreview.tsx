"use client";
import type { ManualResumeData } from "@/types";
import ClassicTemplate from "./ClassicTemplate";
import ModernTemplate from "./ModernTemplate";
import CompactTemplate from "./CompactTemplate";

interface ResumeManualPreviewProps {
  data: ManualResumeData;
  /** Zoom percentage, e.g. 70 = 70%. Defaults to 100. */
  zoom?: number;
  /**
   * Tall, paper-like aspect ratio. Only pass this true from the builder's
   * own live-preview pane.
   */
  pageMode?: boolean;
  /**
   * Flush rendering (no border/shadow/white card, narrower max-width) so
   * this matches how generated/uploaded resumes look. Pass this true when
   * rendering inside a parent that already draws its own card, e.g. the
   * resume detail page.
   */
  embedded?: boolean;
}

const TEMPLATES: Record<
  string,
  React.ComponentType<{ data: ManualResumeData; pageMode?: boolean; embedded?: boolean }>
> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  compact: CompactTemplate,
};

export default function ResumeManualPreview({ data, zoom = 100, pageMode = false, embedded = false }: ResumeManualPreviewProps) {
  const Template = TEMPLATES[data.template] ?? ClassicTemplate;
  return (
    <div className="w-full" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
      <Template data={data} pageMode={pageMode} embedded={embedded} />
    </div>
  );
}