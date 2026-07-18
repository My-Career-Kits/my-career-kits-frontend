import type { ReactNode } from "react";
import { FileText, Mail, ScanSearch, Compass } from "lucide-react";
import { createElement } from "react";

export const NAV_LINKS = [
  { label: "Resume Builder", href: "/resume" },
  { label: "Cover Letters", href: "/cover-letter" },
  { label: "Job Search", href: "/jobs" },
];

export const ROLE_TITLES = [
  "software engineers",
  "product managers",
  "data analysts",
  "UX designers",
  "marketing leads",
  "operations managers",
];

export type Service = {
  index: string;
  title: string;
  description: string;
  route: string;
  metric: string;
  icon: ReactNode;
};

export const SERVICES: Service[] = [
  {
    index: "01",
    title: "AI Resume Builder",
    description: "Turn a messy work history into a tightly written, recruiter-ready resume — structured and scored as you write.",
    route: "/resume",
    metric: "11 min avg. build",
    icon: createElement(FileText, { className: "h-5 w-5 text-accent", strokeWidth: 1.75 }),
  },
  {
    index: "02",
    title: "Cover Letter Generator",
    description: "A specific, well-argued letter for a specific role — matched to the posting, not templated boilerplate.",
    route: "/cover-letter",
    metric: "6 tone options",
    icon: createElement(Mail, { className: "h-5 w-5 text-accent", strokeWidth: 1.75 }),
  },
  {
    index: "03",
    title: "ATS Scorer & Gap Analyzer",
    description: "See your resume the way applicant tracking software does, and close the gaps before a human opens it.",
    // TEMPORARY: no standalone /ats route yet — points at dashboard until it ships
    route: "/dashboard",
    metric: "40+ signals checked",
    icon: createElement(ScanSearch, { className: "h-5 w-5 text-accent", strokeWidth: 1.75 }),
  },
  {
    index: "04",
    title: "Targeted Job Search",
    description: "Roles ranked by real fit against your background, refreshed daily instead of buried in a generic feed.",
    route: "/jobs",
    metric: "1,200+ sources",
    icon: createElement(Compass, { className: "h-5 w-5 text-accent", strokeWidth: 1.75 }),
  },
];

export const PARSE_FAILURES = [
  "Multi-column layouts — text gets read left-to-right across columns, not down each one",
  "Tables and text boxes — most parsers skip their contents entirely",
  "Icons for contact info — a phone icon isn't machine-readable text",
  "Headers and footers — the section a parser is least likely to check",
];

export const STRONG_VERBS = [
  "led", "built", "managed", "reduced", "increased", "designed", "launched",
  "delivered", "improved", "created", "automated", "negotiated", "migrated",
  "scaled", "owned", "drove", "streamlined", "spearheaded", "shipped", "cut",
];

export const PASSIVE_PHRASES = ["responsible for", "helped with", "worked on", "assisted with", "involved in"];

export const ATS_CHECKS = [
  "Keyword match against the job description",
  "Section structure a parser can read",
  "Quantified impact in bullet lines",
  "Formatting that survives the upload",
];

export const COMPARISON_ROWS: { point: string; template: boolean; mck: boolean }[] = [
  { point: "Bullet points quantify actual impact, not just duties", template: false, mck: true },
  { point: "Layout tested against real parsing software before export", template: false, mck: true },
  { point: "Keywords matched to the specific job posting you paste in", template: false, mck: true },
  { point: "Score shown before you submit, not after rejection", template: false, mck: true },
  { point: "Same section headers a parser expects to find", template: true, mck: true },
  { point: "Costs nothing to try the first draft", template: true, mck: true },
];

export const FIELD_NOTES = [
  {
    quote: "Three interviews in the first week after I rebuilt my resume here. The score told me exactly what was getting filtered out.",
    name: "Senior Product Manager",
    detail: "Series C fintech · hired in 6 weeks",
  },
  {
    quote: "Forty applications, no response. One column layout broke the parser entirely. Fixed it, heard back within days.",
    name: "Backend Engineer",
    detail: "200-person logistics company · 3 weeks",
  },
  {
    quote: "Used the cover letter tool for a career switch from teaching into UX. It referenced my classroom experience instead of ignoring it.",
    name: "Junior UX Designer",
    detail: "Career switcher · hired after 11 applications",
  },
];

export const FAQS = [
  {
    q: "Is it actually free to start, or is that a trial?",
    a: "You can build and export a full resume on the free plan — no time limit, no credit card. Paid tiers add unlimited ATS re-scans, cover letter generation, and job search alerts.",
  },
  {
    q: "What file formats can I export?",
    a: "PDF and DOCX. DOCX matters if an application asks for an editable file, or you want to tweak it manually in Word afterward.",
  },
  {
    q: "Does the score reflect real applicant tracking systems?",
    a: "It checks what most ATS platforms check: section structure, keyword presence, file parsing, formatting that survives upload. It's a proxy, not a guarantee — but it catches the failures that cause silent rejections.",
  },
  {
    q: "Can I upload an existing resume instead of starting from scratch?",
    a: "Yes. Upload a PDF or DOCX and it's parsed into the editor, so you're revising rather than retyping.",
  },
  {
    q: "Do you store or share my resume data?",
    a: "Your content is stored to your account so you can return and edit it. It isn't sold or shared with third parties, and you can delete it from account settings at any time.",
  },
];

export const EXAMPLE_BULLETS = [
  "Led migration of legacy infrastructure, cutting deployment time by 40%.",
  "Automated onboarding workflows, saving the team 12 hours a week.",
  "Negotiated vendor contracts, reducing annual costs by $85,000.",
  "Designed a dashboard adopted by 200+ internal users within a quarter.",
];
