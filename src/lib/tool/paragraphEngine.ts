// Paragraph = continuous text + hard break.
// Soft breaks are NOT stored. They are computed on every render by re-wrapping.
// Hard breaks are ONLY created / removed by user: Enter = split, Backspace at start / Delete at end = merge.
// No React, no DOM here. Pure logic.

export type Paragraph = {
  id: string;
  boxNumber: number;
  columnId: string;
  isFixed: boolean;
  text: string;
  font: string;
  size: number;
  color: string;
  align: "left" | "center" | "right";
  spaceAfter: number;
  hardBreakAfter: boolean;
  page?: number;
};

export type CharInfo = {
  charId: number;
  char: string;
  boxNumber: number;
  indexInBox: number;
};

let _canvas: HTMLCanvasElement | null = null;

export function measureTextWidth(text: string, font: string, size: number): number {
  if (typeof document === "undefined") return text.length * size * 0.55;
  if (!_canvas) _canvas = document.createElement("canvas");
  const ctx = _canvas.getContext("2d");
  if (!ctx) return text.length * size * 0.55;
  ctx.font = `${size * 1.333}px ${font}, var(--font-outfit), Arial, sans-serif`;
  return ctx.measureText(text).width;
}

// Same idea as splitIntoParagraphs in exportPdf:
// single newlines inside a paragraph are soft wrapping, collapse them.
// double newlines are real paragraph breaks, keep them.
export function splitIntoParagraphs(rawText: string): string[] {
  return rawText
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter((block) => block.length > 0);
}

export function rewrapParagraph(p: Paragraph, containerWidthPx: number): string[] {
  if (!p.text.trim()) return [""];
  const words = p.text.split(/(\s+)/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur + w;
    const wpx = measureTextWidth(test, p.font, p.size);
    if (wpx > containerWidthPx && cur.trim() !== "") {
      lines.push(cur.trimEnd());
      cur = w.trimStart();
    } else {
      cur = test;
    }
  }
  if (cur !== "" || lines.length === 0) lines.push(cur.trimEnd());
  return lines;
}

export function splitParagraph(p: Paragraph, atIndex: number, newId: string): [Paragraph, Paragraph] {
  const leftText = p.text.slice(0, atIndex);
  const rightText = p.text.slice(atIndex).replace(/^\s+/, "");
  const left: Paragraph = { ...p, text: leftText };
  const right: Paragraph = { ...p, id: newId, boxNumber: p.boxNumber + 0.5, text: rightText };
  return [left, right];
}

// Merge: user only. System NEVER auto-merges. Keeps FIRST paragraph style, like Word.
export function mergeParagraphs(first: Paragraph, second: Paragraph): Paragraph {
  const needsSpace = first.text && !first.text.endsWith(" ") && second.text && !second.text.startsWith(" ");
  return {
    ...first,
    text: first.text + (needsSpace ? " " : "") + second.text,
    hardBreakAfter: second.hardBreakAfter,
    spaceAfter: second.spaceAfter,
  };
}

export function paragraphHeightPx(p: Paragraph, containerWidthPx: number): number {
  const lines = rewrapParagraph(p, containerWidthPx);
  const lineHeight = p.size * 1.333 * 1.25;
  return lines.length * lineHeight + p.spaceAfter;
}