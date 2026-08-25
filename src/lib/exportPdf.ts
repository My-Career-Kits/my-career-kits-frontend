import { createElement, Fragment } from "react";
import type { CoverLetter, Resume, ManualResumeData } from "@/types";
import { resolveResumeHeader, buildContactLine } from "@/lib/resumeHeader";
import { parseRawResumeText } from "@/lib/resumeTextFormat";

/**
 * Shared PDF export for print-ready document templates (CoverLetterPrintDocument,
 * and the equivalent for resumes once built).
 *
 * NOTE: kept for backwards compatibility. Neither cover letter nor resume
 * PDF export uses this anymore — see exportCoverLetterToPdf and
 * exportResumeToPdf below, which produce real text-based PDFs instead of a
 * rasterized screenshot. This function remains in case anything else still
 * depends on the element-capture approach.
 */
export async function exportElementToPdf(elementId: string, filename: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`exportElementToPdf: no element with id "${elementId}"`);
  }
  const html2pdf = (await import("html2pdf.js")).default;
  await html2pdf()
    .set({
      margin: 0,
      filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "avoid-all"] },
    })
    .from(element)
    .save();
}

/**
 * Real, text-based PDF export for cover letters. Unchanged from before.
 */
export async function exportCoverLetterToPdf(coverLetter: CoverLetter, filename: string) {
  const [{ pdf, Document, Page, Text, StyleSheet }, { saveAs }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("file-saver"),
  ]);

  const styles = StyleSheet.create({
    page: {
      paddingTop: 68,
      paddingBottom: 68,
      paddingHorizontal: 72,
      fontFamily: "Times-Roman",
      fontSize: 11.5,
      lineHeight: 1.65,
      color: "#1a1a1a",
    },
    date: {
      textAlign: "right",
      fontSize: 10,
      color: "#666666",
      marginBottom: 24,
    },
    paragraph: {
      marginBottom: 16,
    },
    signOff: {
      marginTop: 24,
    },
  });

  const dateLine = new Date(coverLetter.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isUploaded = coverLetter.source === "uploaded";

  const bodyChildren = isUploaded
    ? splitIntoParagraphs(coverLetter.raw_text ?? "").map((para, i) =>
        createElement(Text, { style: styles.paragraph, key: `raw-${i}` }, para)
      )
    : [
        createElement(
          Text,
          { style: styles.paragraph, key: "greeting" },
          coverLetter.content.greeting
        ),
        createElement(
          Text,
          { style: styles.paragraph, key: "opening" },
          coverLetter.content.opening_paragraph
        ),
        ...coverLetter.content.body_paragraphs.map((paragraph, i) =>
          createElement(Text, { style: styles.paragraph, key: `body-${i}` }, paragraph)
        ),
        createElement(
          Text,
          { style: styles.paragraph, key: "closing" },
          coverLetter.content.closing_paragraph
        ),
        createElement(Text, { style: styles.signOff, key: "signoff" }, coverLetter.content.sign_off),
      ];

  const doc = createElement(
    Document,
    null,
    createElement(
      Page,
      { size: "A4", style: styles.page },
      createElement(Text, { style: styles.date }, dateLine),
      ...bodyChildren
    )
  );

  const blob = await pdf(doc).toBlob();
  saveAs(blob, filename);
}

/**
 * Splits raw extracted text into real paragraphs instead of one giant blob.
 * Uploaded PDFs often extract with single newlines between wrapped lines and
 * double newlines between actual paragraphs/sections — this collapses the
 * former and preserves the latter, so the re-exported PDF reads like a
 * document again instead of one dense wall of text.
 */
function splitIntoParagraphs(rawText: string): string[] {
  return rawText
    .split(/\n\s*\n/) // split on blank lines (real paragraph breaks)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim()) // un-wrap soft line breaks within a paragraph
    .filter((block) => block.length > 0);
}

/**
 * Real, text-based PDF export for resumes.
 *
 * Fixes vs. the previous version:
 * 1. Header now uses resolveResumeHeader — never falls back to resume.title
 *    as a person's name, and shows phone/location/linkedin when available.
 *    Pass `fallbackUser` (from useAuth) if you want to fall back to the
 *    account owner's name/email when the generated content has none.
 * 2. Uploaded resumes: raw_text is now run through parseRawResumeText,
 *    which recovers name, contact info, section headers, and bullet points
 *    from the flat extracted string — instead of dumping it as one dense
 *    block or flat paragraphs. Renders with the same header/section/bullet
 *    styling as generated resumes, so both source types look consistent.
 * 3. Generated resumes: increased spacing throughout (page margins, section
 *    gaps, bullet spacing, line height) to fix the "congested" look —
 *    tight spacing was the main readability problem, not the layout logic.
 * 4. Education, Projects, Certifications, and Achievements now render as
 *    bulleted lists (same dot-bullet treatment as Experience) instead of
 *    plain indented lines, so every list section reads consistently —
 *    matching how professional resume templates uniformly bullet all lists,
 *    not just work history.
 * 5. Manual resumes (source === "manual") now have their own branch. Their
 *    `content` is ManualResumeData, not ResumeContent — different field
 *    names entirely (role/org/dates/desc instead of job_title/company/
 *    duration/bullet_points, comma-string skills instead of string[],
 *    a single free-form `custom` section instead of separate projects/
 *    certifications/achievements arrays). Running the generated-resume
 *    code on this shape is what threw ("skills.join is not a function")
 *    since a comma string has no .join. This branch reads the manual shape
 *    directly and respects the user's chosen sectionOrder/sectionVisible.
 */
export async function exportResumeToPdf(
  resume: Resume,
  filename: string,
  fallbackUser?: { name?: string; email?: string }
) {
  const [{ pdf, Document, Page, Text, View, StyleSheet }, { saveAs }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("file-saver"),
  ]);

  const styles = StyleSheet.create({
    page: {
      paddingTop: 56,
      paddingBottom: 56,
      paddingHorizontal: 60,
      fontFamily: "Times-Roman",
      fontSize: 10.5,
      lineHeight: 1.6, // was 1.5 — more breathing room per line
      color: "#1a1a1a",
    },
    headerBlock: {
      textAlign: "center",
      marginBottom: 26, // was 18 — more separation from body
    },
    name: {
      fontSize: 22, // was 20
      fontFamily: "Times-Bold",
    },
    titleLine: {
      fontSize: 11,
      color: "#444444",
      marginTop: 4,
    },
    contactLine: {
      fontSize: 9.5,
      color: "#555555",
      marginTop: 6, // was 4
    },
    sectionTitle: {
      fontSize: 10.5,
      fontFamily: "Times-Bold",
      textTransform: "uppercase",
      letterSpacing: 1.2,
      borderBottom: "1px solid #cccccc",
      paddingBottom: 5,
      marginBottom: 12, // was 10
      marginTop: 22, // was 20
    },
    paragraph: {
      margin: 0,
    },
    expRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    expTitle: {
      fontFamily: "Times-Bold",
    },
    expDuration: {
      color: "#555555",
      fontSize: 9.5,
    },
    expCompany: {
      fontStyle: "italic",
      margin: "3px 0 8px", // was "2px 0 6px" — more space before bullets
    },
    expBlock: {
      marginBottom: 18, // was 14 — clearer separation between jobs
    },
    bullet: {
      flexDirection: "row",
      marginBottom: 5, // was 3
      paddingLeft: 4,
    },
    bulletDot: {
      width: 10,
    },
    bulletText: {
      flex: 1,
    },
    skillsRow: {
      lineHeight: 1.8, // extra room since skills wrap across lines
    },
  });

  const isUploaded = resume.source === "uploaded";
  const isManual = resume.source === "manual";

  // Shared bullet-dot renderer, used for Experience as well as every other
  // list section (Education, Projects, Certifications, Achievements) so the
  // whole document reads with one consistent list style.
  const renderBulletList = (items: string[], keyPrefix: string) =>
    createElement(
      View,
      null,
      ...items.map((item, i) =>
        createElement(
          View,
          { key: `${keyPrefix}-${i}`, style: styles.bullet },
          createElement(Text, { style: styles.bulletDot }, "•"),
          createElement(Text, { style: styles.bulletText }, item)
        )
      )
    );

  if (isUploaded) {
    const parsed = parseRawResumeText(resume.raw_text ?? "");
    // Uploaded resumes are the person's own file — we never inject account
    // name/email into it. Only show a header if we actually found a name
    // or contact info IN THE DOCUMENT ITSELF. If not, skip the header
    // entirely rather than fabricate content that wasn't there.
    const hasHeaderContent = Boolean(parsed.name || parsed.contactLine);

    const bodyElements = parsed.blocks.map((block, i) => {
      if (block.type === "sectionTitle") {
        return createElement(Text, { key: i, style: styles.sectionTitle }, block.text);
      }
      if (block.type === "bullet") {
        return createElement(
          View,
          { key: i, style: styles.bullet },
          createElement(Text, { style: styles.bulletDot }, "•"),
          createElement(Text, { style: styles.bulletText }, block.text)
        );
      }
      return createElement(
        Text,
        { key: i, style: { ...styles.paragraph, marginBottom: 12 } },
        block.text
      );
    });

    const doc = createElement(
      Document,
      null,
      createElement(
        Page,
        { size: "A4", style: styles.page },
        hasHeaderContent
          ? createElement(
              View,
              { style: styles.headerBlock },
              parsed.name
                ? createElement(Text, { style: styles.name }, parsed.name)
                : createElement(Fragment),
              parsed.contactLine
                ? createElement(Text, { style: styles.contactLine }, parsed.contactLine)
                : createElement(Fragment)
            )
          : createElement(Fragment),
        ...bodyElements
      )
    );
    const blob = await pdf(doc).toBlob();
    saveAs(blob, filename);
    return;
  }

  if (isManual) {
    const manual = resume.content as unknown as ManualResumeData;

    const name = manual.name?.trim() || fallbackUser?.name || "";
    const contactLine = [manual.email, manual.phone, manual.location, manual.link]
      .filter((part) => part && part.trim())
      .join("   ·   ");
    const skills = (manual.skills ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const visible = (key: keyof typeof manual.sectionVisible) =>
      manual.sectionVisible?.[key] ?? true;

    const order = manual.sectionOrder?.length
      ? manual.sectionOrder
      : (["summary", "experience", "education", "skills", "custom"] as const);

    const sectionBuilders: Record<string, () => ReturnType<typeof createElement> | null> = {
      summary: () =>
        manual.summary?.trim()
          ? createElement(
              View,
              { key: "summary" },
              createElement(Text, { style: styles.sectionTitle }, "Professional Summary"),
              createElement(Text, { style: styles.paragraph }, manual.summary)
            )
          : null,

      skills: () =>
        skills.length > 0
          ? createElement(
              View,
              { key: "skills" },
              createElement(Text, { style: styles.sectionTitle }, "Skills"),
              createElement(Text, { style: styles.skillsRow }, skills.join("   ·   "))
            )
          : null,

      experience: () =>
        manual.experience?.length > 0
          ? createElement(
              View,
              { key: "experience" },
              createElement(Text, { style: styles.sectionTitle }, "Experience"),
              ...manual.experience.map((exp, i) => {
                const bullets = (exp.desc ?? "")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                return createElement(
                  View,
                  { key: exp.id ?? i, style: styles.expBlock },
                  createElement(
                    View,
                    { style: styles.expRow },
                    createElement(Text, { style: styles.expTitle }, exp.role),
                    createElement(Text, { style: styles.expDuration }, exp.dates)
                  ),
                  createElement(Text, { style: styles.expCompany }, exp.org),
                  ...bullets.map((point, j) =>
                    createElement(
                      View,
                      { key: j, style: styles.bullet },
                      createElement(Text, { style: styles.bulletDot }, "•"),
                      createElement(Text, { style: styles.bulletText }, point)
                    )
                  )
                );
              })
            )
          : null,

      education: () =>
        manual.education?.length > 0
          ? createElement(
              View,
              { key: "education" },
              createElement(Text, { style: styles.sectionTitle }, "Education"),
              ...manual.education.map((edu, i) => {
                const bullets = (edu.desc ?? "")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                return createElement(
                  View,
                  { key: edu.id ?? i, style: styles.expBlock },
                  createElement(
                    View,
                    { style: styles.expRow },
                    createElement(Text, { style: styles.expTitle }, edu.degree),
                    createElement(Text, { style: styles.expDuration }, edu.dates)
                  ),
                  createElement(Text, { style: styles.expCompany }, edu.org),
                  ...bullets.map((point, j) =>
                    createElement(
                      View,
                      { key: j, style: styles.bullet },
                      createElement(Text, { style: styles.bulletDot }, "•"),
                      createElement(Text, { style: styles.bulletText }, point)
                    )
                  )
                );
              })
            )
          : null,

      custom: () =>
        manual.custom?.length > 0
          ? createElement(
              View,
              { key: "custom" },
              createElement(Text, { style: styles.sectionTitle }, manual.customTitle || "Additional"),
              ...manual.custom.map((item, i) => {
                const bullets = (item.desc ?? "")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean);
                return createElement(
                  View,
                  { key: item.id ?? i, style: styles.expBlock },
                  createElement(
                    View,
                    { style: styles.expRow },
                    createElement(Text, { style: styles.expTitle }, item.heading),
                    createElement(Text, { style: styles.expDuration }, item.dates)
                  ),
                  item.org ? createElement(Text, { style: styles.expCompany }, item.org) : createElement(Fragment),
                  ...bullets.map((point, j) =>
                    createElement(
                      View,
                      { key: j, style: styles.bullet },
                      createElement(Text, { style: styles.bulletDot }, "•"),
                      createElement(Text, { style: styles.bulletText }, point)
                    )
                  )
                );
              })
            )
          : null,
    };

    const sections = order
      .filter((key) => visible(key as keyof typeof manual.sectionVisible))
      .map((key) => sectionBuilders[key]?.())
      .filter((el): el is ReturnType<typeof createElement> => Boolean(el));

    const doc = createElement(
      Document,
      null,
      createElement(
        Page,
        { size: "A4", style: styles.page },
        createElement(
          View,
          { style: styles.headerBlock },
          name ? createElement(Text, { style: styles.name }, name) : createElement(Fragment),
          manual.title?.trim()
            ? createElement(Text, { style: styles.titleLine }, manual.title)
            : createElement(Fragment),
          contactLine
            ? createElement(Text, { style: styles.contactLine }, contactLine)
            : createElement(Fragment)
        ),
        ...sections
      )
    );
    const blob = await pdf(doc).toBlob();
    saveAs(blob, filename);
    return;
  }

  const header = resolveResumeHeader(resume, fallbackUser);
  const contactLine = buildContactLine(header);

  const content = resume.content;
  const skills = content?.skills ?? [];
  const experience = content?.experience ?? [];
  const education = content?.education ?? [];
  const projects = content?.projects ?? [];
  const certifications = content?.certifications ?? [];
  const achievements = content?.achievements ?? [];

  const sections: ReturnType<typeof createElement>[] = [];

  if (content?.summary) {
    sections.push(
      createElement(
        View,
        { key: "summary" },
        createElement(Text, { style: styles.sectionTitle }, "Professional Summary"),
        createElement(Text, { style: styles.paragraph }, content.summary)
      )
    );
  }

  if (skills.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "skills" },
        createElement(Text, { style: styles.sectionTitle }, "Skills"),
        createElement(Text, { style: styles.skillsRow }, skills.join("   ·   "))
      )
    );
  }

  if (experience.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "experience" },
        createElement(Text, { style: styles.sectionTitle }, "Experience"),
        ...experience.map((exp, i) =>
          createElement(
            View,
            { key: i, style: styles.expBlock },
            createElement(
              View,
              { style: styles.expRow },
              createElement(Text, { style: styles.expTitle }, exp.job_title),
              createElement(Text, { style: styles.expDuration }, exp.duration)
            ),
            createElement(Text, { style: styles.expCompany }, exp.company),
            ...(exp.bullet_points ?? []).map((point, j) =>
              createElement(
                View,
                { key: j, style: styles.bullet },
                createElement(Text, { style: styles.bulletDot }, "•"),
                createElement(Text, { style: styles.bulletText }, point)
              )
            )
          )
        )
      )
    );
  }

  if (education.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "education" },
        createElement(Text, { style: styles.sectionTitle }, "Education"),
        renderBulletList(education, "education")
      )
    );
  }

  if (projects.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "projects" },
        createElement(Text, { style: styles.sectionTitle }, "Projects"),
        renderBulletList(projects, "projects")
      )
    );
  }

  if (certifications.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "certifications" },
        createElement(Text, { style: styles.sectionTitle }, "Certifications"),
        renderBulletList(certifications, "certifications")
      )
    );
  }

  if (achievements.length > 0) {
    sections.push(
      createElement(
        View,
        { key: "achievements" },
        createElement(Text, { style: styles.sectionTitle }, "Achievements"),
        renderBulletList(achievements, "achievements")
      )
    );
  }

  const doc = createElement(
    Document,
    null,
    createElement(
      Page,
      { size: "A4", style: styles.page },
      createElement(
        View,
        { style: styles.headerBlock },
        createElement(Text, { style: styles.name }, header.name),
        contactLine
          ? createElement(Text, { style: styles.contactLine }, contactLine)
          : createElement(Fragment)
      ),
      ...sections
    )
  );

  const blob = await pdf(doc).toBlob();
  saveAs(blob, filename);
}