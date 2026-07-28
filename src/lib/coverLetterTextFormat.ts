/**
 * Uploaded cover letters only give us a flat extracted string (`raw_text`).
 * PDF/DOCX extraction inserts a newline at every wrapped visual line, not
 * just at the end of an actual paragraph — so rendering raw_text inside a
 * `white-space: pre-wrap` block (as CoverLetterPreview used to) turned
 * every wrapped line into a visible line break, fragmenting single
 * paragraphs into dozens of short lines.
 *
 * This collapses that: consecutive non-blank lines are joined into one
 * paragraph (with a single space), and a paragraph only actually ends at
 * a blank line. This mirrors the paragraph-grouping half of what
 * resumeTextFormat.ts does for uploaded resumes, minus the section/bullet
 * detection cover letters don't need.
 */
export function formatRawCoverLetterText(rawText: string): string[] {
  const lines = rawText.split("\n").map((l) => l.trim());
  const paragraphs: string[] = [];
  let buffer: string[] = [];

  const flush = () => {
    if (buffer.length > 0) {
      paragraphs.push(buffer.join(" ").trim());
      buffer = [];
    }
  };

  for (const line of lines) {
    if (!line) {
      flush();
      continue;
    }
    buffer.push(line);
  }
  flush();

  return paragraphs.filter((p) => p.length > 0);
}