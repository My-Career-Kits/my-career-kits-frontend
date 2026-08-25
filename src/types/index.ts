export interface User {
  id: number;
  email: string;
  name: string;
  username: string | null;
  bio: string | null;
  role: "user" | "author";
}

export interface UserSettings {
  email_notif: boolean;
  job_alerts: boolean;
}

export type ResumeSource = "generated" | "uploaded" | "manual";

export interface ResumeListItem {
  uuid: string;
  title: string;
  source: ResumeSource;
  scan_count: number;
  created_at: string;
  updated_at: string;
}

export interface ResumeContent {
  personal_info: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
  };
  summary: string;
  skills: string[];
  experience: Array<{
    job_title: string;
    company: string;
    duration: string;
    bullet_points: string[];
  }>;
  education: string[];
  projects: string[];
  certifications: string[];
  achievements: string[];
}

export type CoverLetterSource = "generated" | "uploaded";

export interface CoverLetterListItem {
  uuid: string;
  title: string;
  source: CoverLetterSource;
  scan_count: number;
  company_name: string;
  job_title: string;
  created_at: string;
  updated_at: string;
}

export interface CoverLetterContent {
  greeting: string;
  opening_paragraph: string;
  body_paragraphs: string[];
  closing_paragraph: string;
  sign_off: string;
}

export type ParagraphAlignment = "left" | "center" | "right" | "justify";
export type BlogHeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | null;

// ── Unified document block (text, heading, or image) ────────────────────
export interface DocumentBlock {
  text: string;
  alignment: ParagraphAlignment;
  level: BlogHeadingLevel;
  type?: "text" | "image";
  image_data?: string;      // base64 data URI or external URL
  image_format?: string;    // "png" | "jpeg" | "webp"
}

// Backward-compatible aliases
export interface BlogParagraph extends DocumentBlock {}
export interface CoverLetterParagraph extends DocumentBlock {}

export interface Resume {
  uuid: string;
  title: string;
  content: ResumeContent;
  raw_text: string | null;
  paragraphs?: DocumentBlock[];
  source: ResumeSource;
  created_at: string;
  updated_at: string;
}

export interface CoverLetter {
  uuid: string;
  title: string;
  company_name: string;
  job_title: string;
  content: CoverLetterContent;
  raw_text: string | null;
  paragraphs?: DocumentBlock[];
  source: CoverLetterSource;
  resume: number | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  job_id: number;
  title: string;
  company: string;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  salary: string;
  job_type: string;
  description: string;
  apply_url: string;
  posted_date: string;
}

export interface Pagination {
  total_results: number;
  total_pages: number;
  current_page: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface JobSearchResult {
  pagination: Pagination;
  keywords: string;
  location: string;
  results: Job[];
}

export type ExperienceLevel =
  | "Student"
  | "Fresher"
  | "Junior"
  | "Mid Level"
  | "Senior";

export interface ResumeExperienceInput {
  job_title: string;
  company: string;
  duration: string;
  is_current?: boolean;
  description: string;
}

export interface ResumeProjectInput {
  name: string;
  tech_stack?: string;
  description: string;
}

export interface ResumeCertificationInput {
  name: string;
  issuer?: string;
  date?: string;
}

export interface ResumeAchievementInput {
  title: string;
  description?: string;
}

export interface ResumeGenerateInput {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  role: string;
  job_description?: string;
  experience_level: ExperienceLevel;
  skills: string[];
  education?: {
    degree: string;
    institution: string;
    graduation_year?: number;
  }[];
  experience?: ResumeExperienceInput[];
  projects?: ResumeProjectInput[];
  certifications?: ResumeCertificationInput[];
  achievements?: ResumeAchievementInput[];
}

export interface ManualResumeData {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  link: string;
  summary: string;
  skills: string;
  experience: Array<{ id: string; role: string; org: string; dates: string; desc: string }>;
  education: Array<{ id: string; degree: string; org: string; dates: string; desc: string }>;
  customTitle: string;
  custom: Array<{ id: string; heading: string; org: string; dates: string; desc: string }>;
  sectionOrder: Array<"summary" | "experience" | "education" | "skills" | "custom">;
  sectionVisible: Record<string, boolean>;
  template: "classic" | "modern" | "compact";
}

export interface CoverLetterGenerateInput {
  job_title: string;
  company_name: string;
  job_description: string;
  resume_uuid?: string;
  name?: string;
  email?: string;
}

// ── ATS Scorer ──────────────────────────────────────────────────────────

export interface AtsScore {
  id: string;
  resume_uuid?: string;
  resume_title?: string;
  cover_letter_uuid?: string;
  cover_letter_title?: string;
  job_title: string;
  company_name: string | null;
  job_description: string;
  saved_job_uuid: string | null;
  score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  strengths: string[];
  improvements: string[];
  formatting_issues: string[];
  created_at: string;
}

export type AtsScoreListItem = Pick<
  AtsScore,
  | "id"
  | "resume_uuid"
  | "resume_title"
  | "cover_letter_uuid"
  | "cover_letter_title"
  | "job_title"
  | "company_name"
  | "score"
  | "created_at"
>;

export interface AtsScoreListResult {
  pagination: Pagination;
  results: AtsScoreListItem[];
}

export type FooterConfig = {
  brand: {
    name: string;
    tagline: string;
  };
  countries: {
    code: string;
    label: string;
    flag: string;
  }[];
  nav: {
    platform: {
      label: string;
      href: string;
    }[];
    company: {
      label: string;
      href: string;
    }[];
    legal: {
      label: string;
      href: string;
    }[];
  };
  legal: {
    copyright: string;
  };
  social: {
    platform: "linkedin" | "x" | "instagram" | "facebook";
    href: string;
  }[];
};

// ── Blog ─────────────────────────────────────────────────────────────────

export interface BlogListItem {
  uuid: string;
  slug: string;
  title: string;
  excerpt: string;
  published: boolean;
  created_at: string;
}

export interface BlogDetail {
  uuid: string;
  slug: string;
  title: string;
  paragraphs: BlogParagraph[];
  raw_text: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}