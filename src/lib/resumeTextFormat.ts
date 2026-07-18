/**
 * Uploaded resumes only give us a flat extracted string (`raw_text`) — no
 * structured `content` like generated resumes have. But that flat text
 * still *contains* the same structure a generated resume has (a name up
 * top, contact info, section headers, bullet points) — it's just not
 * tagged. This module recovers that structure with pattern matching so we
 * can render uploaded resumes with the same visual hierarchy as generated
 * ones, instead of one dense wall of text.
 *
 * This is heuristic, not perfect — messy/columnar PDF extraction can still
 * confuse it — but it's a large improvement over flat paragraphs, and it
 * degrades gracefully: anything it can't classify just becomes a paragraph.
 */

export interface ResumeTextBlock {
  type: "sectionTitle" | "bullet" | "paragraph";
  text: string;
}

export interface ParsedResumeText {
  name?: string;
  contactLine?: string;
  blocks: ResumeTextBlock[];
}

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(\+?\d[\d\-\s().]{7,}\d)/;
const LINKEDIN_RE = /(linkedin\.com\/[^\s,)]+)/i;
const BULLET_RE = /^[\u2022\u25AA\u25CF\u25E6\u2023\-\*]\s+/;

const KNOWN_SECTION_WORDS = [
  "summary",
  "objective",
  "profile",
  "experience",
  "work experience",
  "professional experience",
  "employment history",
  "education",
  "skills",
  "technical skills",
  "core competencies",
  "projects",
  "certifications",
  "licenses",
  "achievements",
  "awards",
  "publications",
  "languages",
  "interests",
  "references",
  "volunteer experience",
];

/**
 * True only when the line is an exact match (ignoring case and a trailing
 * colon/dash) for one of the known resume section headings. This is
 * deliberately strict — it's used both to classify body lines as section
 * titles AND to rule out name candidates, so it must not fire on a
 * person's name.
 */
function isKnownSectionWord(line: string): boolean {
  const lower = line.trim().toLowerCase().replace(/[:\-–]$/, "").trim();
  return KNOWN_SECTION_WORDS.some((w) => lower === w);
}

/**
 * Section titles in the body of the document: either an exact known
 * section word, or a short all-caps line (e.g. "WORK HISTORY" style
 * headings that aren't in our known-word list). All-caps is only used
 * here, for lines AFTER the header — never to reject a name candidate,
 * since many resumes render the person's name in caps at the very top.
 */
function looksLikeSectionTitle(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 40) return false;
  if (EMAIL_RE.test(trimmed) || PHONE_RE.test(trimmed)) return false;

  const letters = trimmed.replace(/[^a-zA-Z]/g, "");
  if (letters.length < 3) return false;

  const isMostlyUpper = letters === letters.toUpperCase();
  const matchesKnownWord = isKnownSectionWord(trimmed);

  return isMostlyUpper || matchesKnownWord;
}

export function parseRawResumeText(rawText: string): ParsedResumeText {
  const rawLines = rawText.split("\n").map((l) => l.trim());
  const headerLineIndexes = new Set<number>();

  // --- Header extraction: scan the first ~8 non-empty lines for name/email/phone/linkedin.
  let name: string | undefined;
  let email: string | undefined;
  let phone: string | undefined;
  let linkedin: string | undefined;

  const firstNonEmptyIdx = rawLines.findIndex((l) => l.length > 0);

  if (firstNonEmptyIdx >= 0) {
    for (let i = firstNonEmptyIdx; i < rawLines.length && i < firstNonEmptyIdx + 8; i++) {
      const line = rawLines[i];
      if (!line) continue;

      const emailMatch = line.match(EMAIL_RE);
      const phoneMatch = line.match(PHONE_RE);
      const linkedinMatch = line.match(LINKEDIN_RE);

      if (emailMatch && !email) {
        email = emailMatch[0];
        headerLineIndexes.add(i);
      }
      if (phoneMatch && !phone) {
        phone = phoneMatch[0];
        headerLineIndexes.add(i);
      }
      if (linkedinMatch && !linkedin) {
        linkedin = linkedinMatch[0];
        headerLineIndexes.add(i);
      }
    }

    // The very first non-empty line is treated as the name IF it doesn't
    // look like a KNOWN section heading, an email, a phone number, or a
    // long sentence. NOTE: we deliberately do NOT use looksLikeSectionTitle
    // here, because that also flags any short all-caps line — and resume
    // names are very commonly rendered in all caps (e.g. "JOHN DOE"). Using
    // the broader check here caused real names to be discarded, which is
    // why uploaded resumes fell back to "Untitled" even when a name was
    // clearly present.
    const candidate = rawLines[firstNonEmptyIdx];
    const isLikelyName =
      candidate.length > 0 &&
      candidate.length < 60 &&
      !EMAIL_RE.test(candidate) &&
      !PHONE_RE.test(candidate) &&
      !isKnownSectionWord(candidate) &&
      !/\d{2,}/.test(candidate) &&
      candidate.split(" ").length <= 6;

    if (isLikelyName) {
      name = candidate;
      headerLineIndexes.add(firstNonEmptyIdx);
    }
  }

  const contactLine = [email, phone, linkedin].filter(Boolean).join("   ·   ") || undefined;

  // --- Body parsing: everything not claimed by the header, grouped into blocks.
  const blocks: ResumeTextBlock[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphBuffer.join(" ").trim() });
      paragraphBuffer = [];
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    if (headerLineIndexes.has(i)) continue;
    const line = rawLines[i];

    if (!line) {
      flushParagraph();
      continue;
    }

    if (BULLET_RE.test(line)) {
      flushParagraph();
      blocks.push({ type: "bullet", text: line.replace(BULLET_RE, "").trim() });
      continue;
    }

    if (looksLikeSectionTitle(line)) {
      flushParagraph();
      blocks.push({ type: "sectionTitle", text: line });
      continue;
    }

    paragraphBuffer.push(line);
  }
  flushParagraph();

  return {
    name,
    contactLine,
    blocks: blocks.filter((b) => b.text.length > 0),
  };
}