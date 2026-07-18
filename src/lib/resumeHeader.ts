import type { Resume } from "@/types";

/**
 * ASSUMPTION: your `PersonalInfo` type (in src/types/index.ts) currently only
 * has `name` and `email`. If you want phone / location / linkedin to actually
 * show up, add these optional fields there too:
 *
 *   interface PersonalInfo {
 *     name?: string;
 *     email?: string;
 *     phone?: string;
 *     location?: string;
 *     linkedin?: string;
 *   }
 *
 * If your backend already returns these under different keys, just rename
 * the reads below (`personalInfo?.phone` etc.) to match.
 */

export interface ResumeHeaderData {
  /** The name to render. Never resume.title. */
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  /** True when we had to fall back to the logged-in user's account info
   *  (or to a placeholder) instead of using content.personal_info. Lets the
   *  UI show a subtle "fill this in" hint instead of pretending it's real data. */
  isFallback: boolean;
}

interface FallbackUser {
  name?: string;
  email?: string;
}

/**
 * Single source of truth for "what goes in the resume header."
 * Used by both ResumePreview (on-screen) and exportResumeToPdf (download),
 * so the two can never show different names/emails again.
 *
 * Priority: content.personal_info -> logged-in user's account -> placeholder.
 * resume.title is NEVER used as a name — it's a document label, not a person's name.
 */
export function resolveResumeHeader(
  resume: Resume,
  fallbackUser?: FallbackUser
): ResumeHeaderData {
  const personalInfo = resume.content?.personal_info;

  const name = personalInfo?.name || fallbackUser?.name || "";
  const email = personalInfo?.email || fallbackUser?.email || undefined;

  return {
    name: name || "Add your name",
    email,
    phone: personalInfo?.phone,
    location: personalInfo?.location,
    linkedin: personalInfo?.linkedin,
    isFallback: !personalInfo?.name,
  };
}

/** Builds the "email • phone • location • linkedin" contact line, skipping empty fields. */
export function buildContactLine(header: ResumeHeaderData): string {
  return [header.email, header.phone, header.location, header.linkedin]
    .filter(Boolean)
    .join("   ·   ");
}