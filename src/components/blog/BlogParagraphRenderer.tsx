import type { BlogParagraph } from "@/types";
import DocumentRenderer from "@/components/shared/DocumentRenderer";

interface BlogParagraphRendererProps {
  paragraphs: BlogParagraph[];
}

export default function BlogParagraphRenderer({ paragraphs }: BlogParagraphRendererProps) {
  return (
    <DocumentRenderer
      blocks={paragraphs}
      emptyMessage="This post doesn't have any content yet."
    />
  );
}