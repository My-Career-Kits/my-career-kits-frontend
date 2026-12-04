"use client";
import { useRef, useState, createElement, useLayoutEffect } from "react";
import { Download, Loader2, FileText, Pencil, Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { btnPrimaryCls, btnSecondaryCls, pageHeaderCls, pageSubCls, cardCls } from "@/lib/documentToolUi";
import ErrorAlert from "@/components/shared/ErrorAlert";
import PdfUploadForm from "./PdfUploadForm";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

// What the backend (pdf-parse / pdf-export) speaks
type ExactItem = {
  id: number;
  type: "text" | "image" | "drawing";
  text?: string;
  font?: string;
  size?: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  originX?: number;
  originY?: number;
  data?: string;
  path?: string;
  fill?: string;
  width?: number;
  height?: number;
  fixed?: boolean; // header/footer stuff that must never move
  spilled?: boolean; // was pushed here from the previous page
  spillGap?: number; // gap above it on the previous page (used to pull it back)
};

type ExactPage = {
  pageNumber: number;
  width: number;
  height: number;
  items: ExactItem[];
};

// What the editor works with: one editable block per PARAGRAPH (like Word)
type Block = {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number; // measured height
  lh: number; // line height in px
  indent: number; // first-line indent
  size: number;
  font?: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  text: string;
  rev: number; // bump to force a remount with new text
  originDy: number; // baseline offset from top, used on export
  fixed?: boolean;
  spilled?: boolean;
  spillGap?: number;
};

type EditPage = {
  pageNumber: number;
  width: number;
  height: number;
  blocks: Block[];
  others: ExactItem[]; // images + drawings
  created?: boolean; // page was created by overflow
};

type Chunk = {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  base: number;
  size: number;
  font?: string;
  color?: string;
  bold: boolean;
  italic: boolean;
  text: string;
  originDy: number;
};

/* ------------------------------------------------------------------ */
/*  Pure helpers                                                       */
/* ------------------------------------------------------------------ */

const MARGIN_BOTTOM = 24;

const baseOf = (it: ExactItem) => it.originY ?? it.y1;

const measureWidth = (text: string, font?: string, size?: number, bold?: boolean, italic?: boolean) => {
  try {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * (size || 12) * 0.5;
    ctx.font = `${italic ? "italic " : ""}${bold ? "bold " : ""}${size || 12}px ${font ? `${font}, ` : ""}serif`;
    return ctx.measureText(text).width;
  } catch {
    return text.length * (size || 12) * 0.5;
  }
};

const supportsPlainText = () => {
  if (typeof document === "undefined") return false;
  try {
    const d = document.createElement("div");
    d.contentEditable = "plaintext-only";
    return d.contentEditable === "plaintext-only";
  } catch {
    return false;
  }
};

const shiftPath = (path: string, dy: number) => {
  const tokens = path.split(" ");
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (t === "M" || t === "L") {
      out.push(t, tokens[i + 1], String(parseFloat(tokens[i + 2]) + dy));
      i += 3;
    } else if (t === "C") {
      out.push(
        t,
        tokens[i + 1],
        String(parseFloat(tokens[i + 2]) + dy),
        tokens[i + 3],
        String(parseFloat(tokens[i + 4]) + dy),
        tokens[i + 5],
        String(parseFloat(tokens[i + 6]) + dy)
      );
      i += 7;
    } else if (t === "H") {
      out.push(t, tokens[i + 1]);
      i += 2;
    } else if (t === "V") {
      out.push(t, String(parseFloat(tokens[i + 1]) + dy));
      i += 2;
    } else if (t === "Z") {
      out.push(t);
      i += 1;
    } else {
      i += 1;
    }
  }
  return out.join(" ");
};

const shiftOther = (it: ExactItem, dy: number): ExactItem => {
  if (it.type === "drawing") {
    return {
      ...it,
      y0: it.y0 + dy,
      y1: it.y1 + dy,
      originY: (it.originY ?? it.y0) + dy,
      path: it.path ? shiftPath(it.path, dy) : it.path,
    };
  }
  return { ...it, y0: it.y0 + dy, y1: it.y1 + dy, originY: (it.originY ?? it.y0) + dy };
};

const overlapsXBlock = (a: Block, b: Block) => a.x < b.x + b.w && a.x + a.w > b.x;
const overlapsXItem = (o: ExactItem, b: Block) => o.x0 < b.x + b.w && o.x1 > b.x;

// caret helpers (work on plain text offsets, independent of DOM structure)
const getCaret = (el: HTMLElement) => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const r = sel.getRangeAt(0);
  const pre = document.createRange();
  pre.selectNodeContents(el);
  pre.setEnd(r.startContainer, r.startOffset);
  return pre.toString().length;
};

const setCaret = (el: HTMLElement, offset: number) => {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let node: Node | null = walker.nextNode();
  let placed = false;
  while (node) {
    const len = node.textContent?.length ?? 0;
    if (remaining <= len) {
      range.setStart(node, remaining);
      range.collapse(true);
      placed = true;
      break;
    }
    remaining -= len;
    node = walker.nextNode();
  }
  if (!placed) {
    range.selectNodeContents(el);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
};

// Split a rendered block into the VISUAL lines the browser actually wrapped
const getVisualLines = (el: HTMLElement, size: number): string[] => {
  const lines: string[] = [];
  let cur = "";
  let lastTop: number | null = null;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const t = node.textContent ?? "";
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === "\n") {
        lines.push(cur);
        cur = "";
        lastTop = null;
        continue;
      }
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.height > 0) {
        if (lastTop !== null && Math.abs(r.top - lastTop) > size * 0.6) {
          lines.push(cur);
          cur = "";
        }
        lastTop = r.top;
      }
      cur += c;
    }
  }
  lines.push(cur);
  return lines.map((l) => l.replace(/\s+$/, ""));
};

/* ------------------------------------------------------------------ */
/*  Parsing: runs -> lines -> chunks -> paragraphs (blocks)            */
/* ------------------------------------------------------------------ */

function makeChunk(group: ExactItem[]): Chunk {
  let text = "";
  group.forEach((r, i) => {
    const t = r.text || "";
    if (i > 0) {
      const gap = r.x0 - group[i - 1].x1;
      if (gap > (r.size || 12) * 0.12 && !text.endsWith(" ") && !t.startsWith(" ")) text += " ";
    }
    text += t;
  });
  const dom = group.reduce((a, b) => ((b.text || "").length > (a.text || "").length ? b : a), group[0]);
  const size = dom.size || 12;
  return {
    x0: Math.min(...group.map((g) => g.x0)),
    x1: Math.max(...group.map((g) => g.x1)),
    y0: Math.min(...group.map((g) => g.y0)),
    y1: Math.max(...group.map((g) => g.y1)),
    base: baseOf(dom),
    size,
    font: dom.font,
    color: dom.color,
    bold: !!dom.bold,
    italic: !!dom.italic,
    text: text.replace(/\s+$/, ""),
    originDy: baseOf(dom) - dom.y0,
  };
}

function buildChunks(runs: ExactItem[]): Chunk[] {
  const sorted = [...runs].sort((a, b) => baseOf(a) - baseOf(b) || a.x0 - b.x0);
  const lines: ExactItem[][] = [];
  for (const it of sorted) {
    const size = it.size || 12;
    let line: ExactItem[] | undefined;
    for (let i = lines.length - 1; i >= 0 && i >= lines.length - 8; i--) {
      if (Math.abs(baseOf(lines[i][0]) - baseOf(it)) < size * 0.35) {
        line = lines[i];
        break;
      }
    }
    if (line) line.push(it);
    else lines.push([it]);
  }
  const chunks: Chunk[] = [];
  for (const line of lines) {
    line.sort((a, b) => a.x0 - b.x0);
    let group: ExactItem[] = [];
    for (const it of line) {
      const prev = group[group.length - 1];
      // big horizontal gap = another column / table cell -> separate chunk
      if (prev && it.x0 - prev.x1 > (it.size || 12) * 1.8) {
        chunks.push(makeChunk(group));
        group = [];
      }
      group.push(it);
    }
    if (group.length) chunks.push(makeChunk(group));
  }
  return chunks.filter((c) => c.text.trim().length > 0);
}

function buildPage(raw: ExactPage, nextId: () => number): EditPage {
  const limit = raw.height - MARGIN_BOTTOM;
  const runs = raw.items.filter((it) => it.type === "text" && (it.text || "").trim().length > 0);
  const chunks = buildChunks(runs).sort((a, b) => a.base - b.base || a.x0 - b.x0);

  const columnRight = (ch: Chunk) => {
    let r = ch.x1;
    for (const o of chunks) {
      if (Math.abs(o.x0 - ch.x0) < ch.size * 2.5 && Math.abs(o.size - ch.size) < 0.6) r = Math.max(r, o.x1);
    }
    return r;
  };

  type Para = { chunks: Chunk[] };
  const paras: Para[] = [];
  for (const c of chunks) {
    let target: Para | undefined;
    for (let i = paras.length - 1; i >= 0 && i >= paras.length - 40; i--) {
      const p = paras[i];
      const last = p.chunks[p.chunks.length - 1];
      const dy = c.base - last.base;
      if (dy < c.size * 0.7 || dy > c.size * 1.9) continue;
      if (Math.abs(c.size - last.size) > 0.6) continue;
      if (c.bold !== last.bold || c.italic !== last.italic) continue;
      const px = Math.min(...p.chunks.map((k) => k.x0));
      if (Math.abs(c.x0 - px) > c.size * 2.5 && Math.abs(c.x0 - last.x0) > c.size * 2.5) continue;
      // previous line must reach the column's right edge, otherwise the paragraph ended there
      if (last.x1 < columnRight(last) - c.size * 3) continue;
      target = p;
      break;
    }
    if (target) target.chunks.push(c);
    else paras.push({ chunks: [c] });
  }

  const blocks: Block[] = paras.map((p) => {
    const first = p.chunks[0];
    const x = Math.min(...p.chunks.map((k) => k.x0));
    const maxX1 = Math.max(...p.chunks.map((k) => k.x1));
    const multi = p.chunks.length > 1;

    let text = "";
    p.chunks.forEach((k, i) => {
      if (i === 0) text = k.text;
      else text += (text.endsWith("-") ? "" : " ") + k.text.replace(/^\s+/, "");
    });

    let lh = first.size * 1.25;
    if (multi) {
      const dys = p.chunks.slice(1).map((k, i) => k.base - p.chunks[i].base).sort((a, b) => a - b);
      lh = dys[Math.floor(dys.length / 2)];
    } else {
      const bh = first.y1 - first.y0;
      if (bh >= first.size && bh <= first.size * 1.6) lh = bh;
    }

    let w: number;
    if (multi) {
      w = Math.min(raw.width - x - 10, (maxX1 - x) * 1.03 + 4);
    } else {
      // single line: may grow until the next thing on the same row
      let right = raw.width - 20;
      for (const o of chunks) {
        if (o === first) continue;
        if (o.y0 < first.y1 && o.y1 > first.y0 && o.x0 >= first.x1 - 1) right = Math.min(right, o.x0 - 4);
      }
      w = Math.max(right - x, first.x1 - x + 4);
    }

    const lastChunk = p.chunks[p.chunks.length - 1];
    return {
      id: nextId(),
      x,
      y: first.y0,
      w,
      h: lh * p.chunks.length,
      lh,
      indent: multi && first.x0 - x > 1 ? first.x0 - x : 0,
      size: first.size,
      font: first.font,
      color: first.color,
      bold: first.bold,
      italic: first.italic,
      text,
      rev: 0,
      originDy: first.originDy,
      fixed: lastChunk.y1 > limit,
    };
  });

  const others: ExactItem[] = raw.items
    .filter((it) => it.type !== "text")
    .map((it) => ({ ...it, id: nextId(), fixed: it.y1 > limit }));

  return { pageNumber: raw.pageNumber, width: raw.width, height: raw.height, blocks, others };
}

/* ------------------------------------------------------------------ */
/*  Editable paragraph                                                 */
/* ------------------------------------------------------------------ */

/**
 * Uncontrolled: React never renders the text, so it can never overwrite the
 * text under the caret. The text is written ONCE on mount. Everything after
 * that lives in the DOM and is read back when needed.
 */
function EditableBlock({
  block,
  editable,
  plain,
  setRef,
  onInput,
  onKeyDown,
}: {
  block: Block;
  editable: boolean;
  plain: boolean;
  setRef: (n: HTMLDivElement | null) => void;
  onInput: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
  const localRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (localRef.current) localRef.current.textContent = block.text;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={(n) => {
        localRef.current = n;
        setRef(n);
      }}
      contentEditable={editable ? (plain ? ("plaintext-only" as any) : true) : false}
      suppressContentEditableWarning
      spellCheck
      onInput={onInput}
      onKeyDown={onKeyDown}
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
      }}
      className="outline-none"
      style={{
        position: "absolute",
        left: block.x,
        top: block.y,
        width: block.w,
        minHeight: block.lh,
        margin: 0,
        padding: 0,
        boxSizing: "border-box",
        fontFamily: block.font ? `${block.font}, serif` : "serif",
        fontSize: block.size,
        color: block.color || "#000",
        fontWeight: block.bold ? "bold" : "normal",
        fontStyle: block.italic ? "italic" : "normal",
        lineHeight: `${block.lh}px`,
        textIndent: block.indent || undefined,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        overflowWrap: "break-word",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function PdfEditorTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [pages, setPagesState] = useState<EditPage[]>([]);
  const [isEditing, setIsEditing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [tick, setTick] = useState(0);

  const refs = useRef<Record<number, HTMLDivElement | null>>({});
  const pagesRef = useRef<EditPage[]>([]);
  const idRef = useRef(1);
  const baselineNext = useRef(false);
  const pendingFocus = useRef<{ id: number; offset: number } | null>(null);
  const plainRef = useRef<boolean | null>(null);
  if (plainRef.current === null && typeof document !== "undefined") plainRef.current = supportsPlainText();
  const plain = !!plainRef.current;

  const nextId = () => idRef.current++;

  const setPages = (next: EditPage[]) => {
    pagesRef.current = next;
    setPagesState(next);
  };

  const readText = (el: HTMLElement) => (plain ? el.textContent ?? "" : el.innerText ?? "");

  const focusAt = (id: number, offset: number) => {
    setTimeout(() => {
      const el = refs.current[id];
      if (!el) return;
      el.focus();
      setCaret(el, offset);
    }, 0);
  };

  // pull the live text out of the DOM into state
  const syncFromDOM = () => {
    pagesRef.current = pagesRef.current.map((p) => ({
      ...p,
      blocks: p.blocks.map((b) => {
        const el = refs.current[b.id];
        return el ? { ...b, text: readText(el) } : b;
      }),
    }));
    return pagesRef.current;
  };

  /**
   * The "Word" part. Measures every paragraph's real height, pushes everything
   * below it (in the same column) down/up by the difference, and spills content
   * that no longer fits onto the next page.
   */
  const reflow = (opts?: { baseline?: boolean }) => {
    const synced = syncFromDOM();
    const next: EditPage[] = synced.map((p) => ({
      ...p,
      blocks: p.blocks.map((b) => ({ ...b })),
      others: p.others.map((o) => ({ ...o })),
    }));

    // remember the caret so we can restore it if its block moves to another page
    const activeEl = document.activeElement as HTMLElement | null;
    let activeId: number | null = null;
    let activeOffset = 0;
    if (activeEl) {
      for (const k of Object.keys(refs.current)) {
        if (refs.current[Number(k)] === activeEl) {
          activeId = Number(k);
          activeOffset = getCaret(activeEl);
        }
      }
    }
    const moved = new Set<number>();

    // 1) measure + shift
    for (const page of next) {
      const order = [...page.blocks].sort((a, b) => a.y - b.y);
      for (const b of order) {
        const el = refs.current[b.id];
        if (!el) continue;
        const mh = Math.max(el.offsetHeight, b.lh);
        const delta = mh - b.h;
        if (Math.abs(delta) < 0.5) continue;
        const oldBottom = b.y + b.h;
        b.h = mh;
        if (opts?.baseline || b.fixed) continue;
        for (const o of page.blocks) {
          if (o !== b && !o.fixed && o.y >= oldBottom - 2 && overlapsXBlock(o, b)) o.y += delta;
        }
        page.others = page.others.map((o) =>
          !o.fixed && o.y0 >= oldBottom - 2 && overlapsXItem(o, b) ? shiftOther(o, delta) : o
        );
      }
    }

    // 2) spill onto next page
    if (!opts?.baseline) {
      for (let pIdx = 0; pIdx < next.length; pIdx++) {
        const page = next[pIdx];
        const limit = page.height - MARGIN_BOTTOM;
        const ovB = page.blocks.filter((b) => !b.fixed && b.y + b.h > limit && b.y > 50);
        const ovO = page.others.filter((o) => !o.fixed && o.y1 > limit && o.y0 > 50);
        if (ovB.length === 0 && ovO.length === 0) continue;

        const ovBIds = new Set(ovB.map((b) => b.id));
        const ovOIds = new Set(ovO.map((o) => o.id));
        page.blocks = page.blocks.filter((b) => !ovBIds.has(b.id));
        page.others = page.others.filter((o) => !ovOIds.has(o.id));

        if (pIdx + 1 >= next.length) {
          next.push({
            pageNumber: next.length + 1,
            width: page.width,
            height: page.height,
            blocks: [],
            others: [],
            created: true,
          });
        }
        const np = next[pIdx + 1];

        const minY = Math.min(...ovB.map((b) => b.y), ...ovO.map((o) => o.y0));
        const maxBottom = Math.max(...ovB.map((b) => b.y + b.h), ...ovO.map((o) => o.y1));
        const movedHeight = maxBottom - minY;
        const dy = 40 - minY;

        // remember the gap above each moved item so it can be pulled back later
        let prevBottom = Math.max(
          40,
          ...page.blocks.filter((b) => !b.fixed).map((b) => b.y + b.h),
          ...page.others.filter((o) => !o.fixed).map((o) => o.y1)
        );
        const gaps = new Map<string, number>();
        [
          ...ovB.map((b) => ({ k: `b${b.id}`, y: b.y, bottom: b.y + b.h })),
          ...ovO.map((o) => ({ k: `o${o.id}`, y: o.y0, bottom: o.y1 })),
        ]
          .sort((a, b) => a.y - b.y)
          .forEach((e) => {
            gaps.set(e.k, Math.max(0, e.y - prevBottom));
            prevBottom = Math.max(prevBottom, e.bottom);
          });

        const movedBlocks = ovB.map((b) => {
          moved.add(b.id);
          return { ...b, y: b.y + dy, spilled: true, spillGap: gaps.get(`b${b.id}`) ?? 12 };
        });
        const movedOthers = ovO.map((o) => ({
          ...shiftOther(o, dy),
          spilled: true,
          spillGap: gaps.get(`o${o.id}`) ?? 12,
        }));

        np.blocks = [
          ...movedBlocks,
          ...np.blocks.map((b) => (b.fixed ? b : { ...b, y: b.y + movedHeight + 12 })),
        ];
        np.others = [
          ...movedOthers,
          ...np.others.map((o) => (o.fixed ? o : shiftOther(o, movedHeight + 12))),
        ];
      }
    }

    // 3) pull spilled content back up when the previous page has room again
    if (!opts?.baseline) {
      for (let pIdx = 0; pIdx < next.length - 1; pIdx++) {
        const page = next[pIdx];
        const np = next[pIdx + 1];
        const limit = page.height - MARGIN_BOTTOM;
        for (let guard = 0; guard < 500; guard++) {
          const entries = [
            ...np.blocks
              .filter((b) => !b.fixed)
              .map((b) => ({ kind: "b" as const, id: b.id, y: b.y, bottom: b.y + b.h, gap: b.spillGap ?? 12, spilled: !!b.spilled })),
            ...np.others
              .filter((o) => !o.fixed)
              .map((o) => ({ kind: "o" as const, id: o.id, y: o.y0, bottom: o.y1, gap: o.spillGap ?? 12, spilled: !!o.spilled })),
          ].sort((a, b) => a.y - b.y);

          const first = entries[0];
          if (!first || !first.spilled) break;

          const keepBottom = Math.max(
            40,
            ...page.blocks.filter((b) => !b.fixed).map((b) => b.y + b.h),
            ...page.others.filter((o) => !o.fixed).map((o) => o.y1)
          );
          const hh = first.bottom - first.y;
          const insertY = keepBottom + first.gap;
          if (insertY + hh > limit) break;

          const second = entries[1];
          const upShift = second
            ? second.spilled
              ? second.y - first.y
              : Math.max(0, first.bottom - 28)
            : 0;

          if (first.kind === "b") {
            const b = np.blocks.find((x) => x.id === first.id)!;
            np.blocks = np.blocks.filter((x) => x.id !== first.id);
            page.blocks = [...page.blocks, { ...b, y: insertY, spilled: false, spillGap: undefined }];
            moved.add(b.id);
          } else {
            const o = np.others.find((x) => x.id === first.id)!;
            np.others = np.others.filter((x) => x.id !== first.id);
            page.others = [
              ...page.others,
              { ...shiftOther(o, insertY - o.y0), spilled: false, spillGap: undefined },
            ];
          }

          if (upShift > 0) {
            np.blocks = np.blocks.map((b) => (b.fixed ? b : { ...b, y: b.y - upShift }));
            np.others = np.others.map((o) => (o.fixed ? o : shiftOther(o, -upShift)));
          }
        }
      }

      // drop trailing pages that only existed because of overflow and are now empty
      while (next.length > 1) {
        const last = next[next.length - 1];
        if (last.created && last.blocks.length === 0 && last.others.length === 0) next.pop();
        else break;
      }
    }

    setPages(next);
    if (activeId !== null && moved.has(activeId)) focusAt(activeId, activeOffset);
  };

  // runs after structural changes (upload, merge) once the DOM has been updated
  useLayoutEffect(() => {
    if (tick === 0) return;
    const baseline = baselineNext.current;
    baselineNext.current = false;
    reflow({ baseline });
    if (pendingFocus.current) {
      focusAt(pendingFocus.current.id, pendingFocus.current.offset);
      pendingFocus.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const findBlock = (id: number) => {
    for (const p of pagesRef.current) {
      const b = p.blocks.find((x) => x.id === id);
      if (b) return { page: p, block: b };
    }
    return null;
  };

  // join block b into block a (a is above b), like pressing Backspace/Delete between paragraphs
  const mergeBlocks = (aId: number, bId: number) => {
    const synced = syncFromDOM();
    const pIdx = synced.findIndex((p) => p.blocks.some((b) => b.id === aId) && p.blocks.some((b) => b.id === bId));
    if (pIdx < 0) return;
    const page = synced[pIdx];
    const a = page.blocks.find((b) => b.id === aId)!;
    const b = page.blocks.find((x) => x.id === bId)!;
    const joined = a.text + b.text;
    const oldBottom = b.y + b.h;

    const blocks = page.blocks
      .filter((x) => x.id !== bId)
      .map((x) => {
        if (x.id === aId) return { ...x, text: joined, rev: x.rev + 1 };
        if (!x.fixed && x.y >= oldBottom - 2 && overlapsXBlock(x, b)) return { ...x, y: x.y - b.h };
        return x;
      });
    const others = page.others.map((o) =>
      !o.fixed && o.y0 >= oldBottom - 2 && overlapsXItem(o, b) ? shiftOther(o, -b.h) : o
    );

    const nextPages = [...synced];
    nextPages[pIdx] = { ...page, blocks, others };
    pendingFocus.current = { id: aId, offset: a.text.length };
    setPages(nextPages);
    setTick((t) => t + 1);
  };

  const handleInput = () => {
    reflow();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, id: number) => {
    if (!isEditing) return;
    const el = e.currentTarget;

    if (e.key === "Enter" && !plain) {
      e.preventDefault();
      document.execCommand("insertLineBreak");
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.getRangeAt(0).collapsed) return;
    const found = findBlock(id);
    if (!found) return;
    const { page, block } = found;
    const caret = getCaret(el);

    if (e.key === "Backspace" && caret === 0) {
      const prev = page.blocks
        .filter((o) => o.id !== id && o.y < block.y - 1 && overlapsXBlock(o, block) && block.y - (o.y + o.h) < block.size * 2.5)
        .sort((a, b) => b.y - a.y)[0];
      if (prev) {
        e.preventDefault();
        mergeBlocks(prev.id, id);
      }
      return;
    }

    if (e.key === "Delete" && caret >= readText(el).length) {
      const nxt = page.blocks
        .filter((o) => o.id !== id && o.y > block.y + 1 && overlapsXBlock(o, block) && o.y - (block.y + block.h) < block.size * 2.5)
        .sort((a, b) => a.y - b.y)[0];
      if (nxt) {
        e.preventDefault();
        mergeBlocks(id, nxt.id);
      }
    }
  };

  const handleUpload = async (file: File) => {
    setIsParsing(true);
    setError(null);
    setFileName(file.name);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/tool/pdf-parse/", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.errors || `Parse failed: ${res.status}`);
      }
      const data = await res.json();
      if (!data.pages || data.pages.length === 0) throw new Error("No pages found in PDF");
      refs.current = {};
      idRef.current = 1;
      const built: EditPage[] = data.pages.map((p: ExactPage) => buildPage(p, nextId));
      baselineNext.current = true;
      setPages(built);
      setTick((t) => t + 1);
    } catch (e: any) {
      setError(e.message || "Could not parse PDF. Backend returned error.");
      setPages([]);
    } finally {
      setIsParsing(false);
    }
  };

  // Convert paragraphs back to per-line items for the exporter
  const buildExport = (): ExactPage[] => {
    const latest = syncFromDOM();
    let counter = 1;
    return latest.map((page) => {
      const textItems: ExactItem[] = [];
      for (const b of page.blocks) {
        const el = refs.current[b.id];
        const lines = el ? getVisualLines(el, b.size) : b.text.split("\n");
        lines.forEach((line, i) => {
          if (!line.length) return;
          const lx = b.x + (i === 0 ? b.indent : 0);
          const ly = b.y + i * b.lh;
          textItems.push({
            id: counter++,
            type: "text",
            text: line,
            font: b.font,
            size: b.size,
            color: b.color,
            bold: b.bold,
            italic: b.italic,
            x0: lx,
            y0: ly,
            x1: lx + measureWidth(line, b.font, b.size, b.bold, b.italic),
            y1: ly + b.lh,
            originX: lx,
            originY: ly + b.originDy,
          });
        });
      }
      const others = page.others.map((o) => {
        const { fixed, spilled, spillGap, ...rest } = o;
        return { ...rest, id: counter++ };
      });
      return { pageNumber: page.pageNumber, width: page.width, height: page.height, items: [...others, ...textItems] };
    });
  };

  const handleDownload = async () => {
    if (pagesRef.current.length === 0) return;
    setIsExporting(true);
    try {
      const payload = buildExport();
      setPagesState([...pagesRef.current]);
      const res = await fetch("/api/tool/pdf-export/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pages: payload, fileName }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (fileName ?? "edited").replace(/\.pdf$/i, "") + "-edited.pdf";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Edited PDF downloaded");
    } catch {
      setError("Could not download yet. Your edits are still here.");
    } finally {
      setIsExporting(false);
    }
  };

  if (!fileName) {
    return (
      <div>
        <h1 className={pageHeaderCls}>PDF Editor</h1>
        <p className={pageSubCls}>Edit PDF text like Word. No signup.</p>
        <div className={`${cardCls} mt-6 max-w-2xl`}>
          <PdfUploadForm onUpload={handleUpload} isUploading={isParsing} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[600px] bg-background">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-surface rounded-t-2xl shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <p className="text-sm font-semibold text-text-primary truncate">{fileName}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              syncFromDOM();
              setIsEditing(!isEditing);
            }}
            className={isEditing ? btnPrimaryCls : btnSecondaryCls}
          >
            {isEditing ? (
              <>
                <Check className="w-4 h-4 inline mr-1" /> Done
              </>
            ) : (
              <>
                <Pencil className="w-4 h-4 inline mr-1" /> Edit
              </>
            )}
          </button>
          <button
            onClick={() => {
              setFileName(null);
              setPages([]);
              setError(null);
              refs.current = {};
            }}
            className={btnSecondaryCls}
          >
            <RotateCcw className="w-4 h-4 inline mr-1" /> New
          </button>
          <button onClick={handleDownload} disabled={isExporting} className={btnPrimaryCls}>
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
            ) : (
              <Download className="w-4 h-4 inline mr-1" />
            )}
            Download
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4">
          <ErrorAlert message={error} onRetry={() => setError(null)} />
        </div>
      )}

      <div className="flex-1 overflow-auto p-4 flex flex-col items-center gap-6 bg-background">
        {pages.map((page) => (
          <div
            key={page.pageNumber}
            className="bg-white rounded-sm shadow-[0_4px_24px_rgba(0,0,0,0.2)] shrink-0"
            style={{ position: "relative", width: page.width, height: page.height, overflow: "hidden" }}
          >
            {page.others.map((item) => {
              const key = `${page.pageNumber}-o-${item.id}`;
              if (item.type === "image") {
                return (
                  <img
                    key={key}
                    src={item.data}
                    alt=""
                    style={{
                      position: "absolute",
                      left: item.x0,
                      top: item.y0,
                      width: item.x1 - item.x0,
                      height: item.y1 - item.y0,
                    }}
                  />
                );
              }
              if (item.type === "drawing") {
                return createElement(
                  "svg",
                  {
                    key,
                    style: {
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: page.width,
                      height: page.height,
                      overflow: "visible",
                      pointerEvents: "none",
                    },
                  },
                  createElement("path", {
                    d: item.path,
                    stroke: item.color,
                    fill: item.fill as any,
                    strokeWidth: item.width,
                  })
                );
              }
              return null;
            })}

            {page.blocks.map((block) => (
              <EditableBlock
                key={`${page.pageNumber}-${block.id}-${block.rev}`}
                block={block}
                editable={isEditing}
                plain={plain}
                setRef={(n) => {
                  refs.current[block.id] = n;
                }}
                onInput={handleInput}
                onKeyDown={(e) => handleKeyDown(e, block.id)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}