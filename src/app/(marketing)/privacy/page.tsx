import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | MyCareerKits",
  description: "How Shenmibox Ltd collects, uses, and protects your personal data.",
};

const DATA_CATEGORIES = [
  {
    title: "2.1 Account and identity data",
    what: "Name, email address, password (stored as a hash), date of birth (if provided), profile photo (optional).",
    why: "To create and secure your Account, authenticate you, and communicate with you about the Services.",
    basis: "Performance of a contract (Art. 6(1)(b)) — we need this to provide the Service you signed up for.",
  },
  {
    title: "2.2 Career and resume data",
    what: "Your work history, job titles, employers, education, skills, certifications, salary expectations (if entered), career goals, uploaded CVs/resumes, cover letters, and any text you input into our AI tools.",
    why: "To generate resumes, cover letters, ATS scores, and interview materials; to personalise recommendations; to power the \u201cApply Kit\u201d tracker.",
    basis: "Performance of a contract (Art. 6(1)(b)) — this data is the core input our Services need to function. Where we use anonymised/aggregated versions of this data to improve our AI models, we rely on legitimate interests (Art. 6(1)(f)), balanced against your right to object (see Section 6).",
    note: "Special note on special category data: CV and work history data may incidentally reveal special category data under Article 9 UK GDPR (for example, health information disclosed in an employment gap explanation, trade union membership listed under previous roles, or information that could indicate religious/political affiliation through volunteer history). We do not intentionally request special category data, and we ask that you avoid including it in your uploads where possible. Where it is unavoidably present in content you choose to submit, we process it only to the extent necessary to provide the Service, on the basis of Article 9(2)(a) (your explicit consent, given by choosing to submit that content) or Article 9(2)(e) (data manifestly made public by you, where applicable).",
  },
  {
    title: "2.3 Payment and billing data",
    what: "Billing name, billing address, and payment confirmation. We do not directly store full card numbers; these are handled by our payment processor, Stripe, which is PCI-DSS compliant.",
    why: "To process Subscription payments and Kit Pass purchases, issue invoices, and handle refunds.",
    basis: "Performance of a contract (Art. 6(1)(b)) and compliance with legal obligation (Art. 6(1)(c)) for tax/accounting records.",
  },
  {
    title: "2.4 Usage and technical data",
    what: "IP address, browser type, device type, operating system, pages visited, time spent on features, click patterns, log files, and cookie identifiers (see Section 8).",
    why: "To operate, secure, and improve the Site; to diagnose technical issues; for analytics on feature usage.",
    basis: "Legitimate interests (Art. 6(1)(f)) — keeping the Service running securely and improving it. For non-essential cookies/analytics, we rely on your consent (see Section 8).",
  },
  {
    title: "2.5 Communications data",
    what: "Records of emails, support tickets, live chat transcripts, and survey responses you send us.",
    why: "To respond to enquiries, provide customer support, and improve our Services based on feedback.",
    basis: "Legitimate interests (Art. 6(1)(f)) and, where you\u2019ve contacted us about a contractual matter, performance of a contract (Art. 6(1)(b)).",
  },
  {
    title: "2.6 Marketing data",
    what: "Your email address and engagement history with our marketing emails (opens, clicks), where you have opted in.",
    why: "To send you newsletters, product updates, and career tips.",
    basis: "Consent (Art. 6(1)(a)) for marketing emails to individuals, in line with the Privacy and Electronic Communications Regulations (PECR). You can withdraw consent at any time (see Section 6).",
  },
  {
    title: "2.7 Data from third parties",
    what: "If you choose to import data via LinkedIn or another third-party integration, we collect the profile data you authorise us to access.",
    why: "To pre-fill your resume or profile and save you time.",
    basis: "Consent (Art. 6(1)(a)) — given at the point you authorise the integration.",
  },
];

const SHARING_TABLE = [
  { recipient: "Cloud hosting providers", purpose: "Storing Account and resume data securely", safeguard: "Data processing agreement (DPA) in place" },
  { recipient: "Payment processor", purpose: "Processing payments", safeguard: "PCI-DSS compliant provider" },
  { recipient: "AI model providers", purpose: "Generating resumes, cover letters, ATS scores", safeguard: "Contractual restriction on using your data for their own training, DPA in place" },
  { recipient: "Email/communications providers", purpose: "Sending transactional and marketing emails", safeguard: "DPA in place" },
  { recipient: "Analytics providers", purpose: "Understanding site usage, improving the product", safeguard: "Data minimised/pseudonymised where possible" },
  { recipient: "Customer support tools", purpose: "Managing support tickets", safeguard: "DPA in place" },
  { recipient: "Professional advisers (lawyers, accountants, auditors)", purpose: "Where necessary for our legitimate business operations", safeguard: "Confidentiality obligations apply" },
  { recipient: "Law enforcement / regulators", purpose: "Where required by law, court order, or to protect our legal rights", safeguard: "Disclosed only to the extent legally required" },
  { recipient: "A buyer, in the event of a merger, acquisition, or sale of business assets", purpose: "Business continuity", safeguard: "You will be notified if your data is transferred this way, and given the chance to exercise your rights beforehand where practicable" },
];

const RIGHTS_TABLE = [
  { right: "Right to be informed", meaning: "To know how we use your data — this Policy is part of that." },
  { right: "Right of access", meaning: "To request a copy of the personal data we hold about you." },
  { right: "Right to rectification", meaning: "To have inaccurate or incomplete data corrected." },
  { right: "Right to erasure (\u201cright to be forgotten\u201d)", meaning: "To request deletion of your data, subject to legal exceptions (e.g. we may need to retain billing records for tax purposes)." },
  { right: "Right to restrict processing", meaning: "To ask us to pause processing your data in certain circumstances, e.g. while we verify an accuracy dispute." },
  { right: "Right to data portability", meaning: "To receive your data (e.g. resume content) in a structured, machine-readable format, or have it transferred to another provider, where technically feasible." },
  { right: "Right to object", meaning: "To object to processing based on legitimate interests, or to direct marketing at any time (and we will stop marketing processing immediately upon objection)." },
  { right: "Rights related to automated decision-making", meaning: "Our ATS scoring and AI suggestions are advisory tools, not automated decisions with legal or similarly significant effect on you (we do not use AI to automatically reject or approve job applications). If this changes, we will update this Policy and provide additional safeguards, including the right to request human review." },
  { right: "Right to withdraw consent", meaning: "Where processing is based on consent (e.g. marketing emails, LinkedIn import), you can withdraw it at any time without affecting past lawful processing." },
];

const RETENTION_TABLE = [
  { category: "Account and resume data", period: "For as long as your Account is active, plus 12 months after closure, in case you wish to reactivate, after which it is deleted or anonymised" },
  { category: "Billing/invoice records", period: "1 year from the end of the relevant tax year, to comply with UK HMRC requirements" },
  { category: "Marketing data", period: "Until you withdraw consent or unsubscribe, or after 12 months of inactivity" },
  { category: "Support communications", period: "6 months from the date of the last interaction" },
  { category: "Usage/log data", period: "6 months, then aggregated/anonymised" },
];

function DataTable({
  rows,
  headers,
}: {
  rows: string[][];
  headers: string[];
}) {
  return (
    <div className="overflow-x-auto my-4">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-300">
            {headers.map((h) => (
              <th
                key={h}
                className="text-left font-semibold text-text-primary py-2 pr-4 align-top"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-gray-200">
              {row.map((cell, j) => (
                <td key={j} className="py-3 pr-4 align-top text-text-secondary">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary mb-2">Privacy Policy</h1>
      <p className="text-sm text-text-secondary mb-10">Last updated: July 2026</p>

      <div className="space-y-10 text-sm text-text-secondary leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            1. Introduction
          </h2>
          <div className="space-y-3">
            <p>
              1.1 Shenmibox Ltd (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;,
              &quot;our&quot;) operates MyCareerKits.com and related AI career tools
              (the &quot;Services&quot;). This Privacy Policy explains what personal
              data we collect, why, how we use and protect it, who we share it with,
              and what rights you have over it.
            </p>
            <p>
              1.2 We are the data controller of your personal data for the purposes of
              the UK General Data Protection Regulation (&quot;UK GDPR&quot;) and the
              Data Protection Act 2018.
            </p>
            <p>
              1.3 Data Controller details: Shenmibox Ltd, Registered office: 61
              Grasmere Avenue, London, England, SW19 3DY, Company number: 16664418,
              Contact for data protection matters:{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>
            </p>
            <p>
              1.4 This Policy applies to anyone who visits the Site, creates an
              Account, or uses the Services, and should be read alongside our{" "}
              <a href="/terms" className="text-text-primary hover:underline">
                Terms and Conditions
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            2. What personal data we collect, and why — broken down by category
          </h2>
          <p className="mb-4">
            This is the core of the policy. Each category below sets out what we
            collect, why (the purpose), and the lawful basis we rely on under Article
            6 (and Article 9, where relevant) of UK GDPR.
          </p>
          <div className="space-y-6">
            {DATA_CATEGORIES.map((cat) => (
              <div key={cat.title}>
                <h3 className="text-base font-semibold text-text-primary mb-2">
                  {cat.title}
                </h3>
                <p className="mb-1">
                  <span className="font-medium text-text-primary">What: </span>
                  {cat.what}
                </p>
                <p className="mb-1">
                  <span className="font-medium text-text-primary">Why: </span>
                  {cat.why}
                </p>
                <p>
                  <span className="font-medium text-text-primary">Lawful basis: </span>
                  {cat.basis}
                </p>
                {"note" in cat && cat.note && (
                  <p className="mt-2 italic">{cat.note}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            3. AI processing of your data
          </h2>
          <div className="space-y-3">
            <p>
              3.1 When you use our AI tools (resume builder, cover letter generator,
              ATS analysis, interview prep), your inputs are processed — in some cases
              by third-party AI model providers acting as our processors — to generate
              outputs for you.
            </p>
            <p>
              3.2 We use models provided by OpenAI, Anthropic, Google, Microsoft under
              contractual terms that prohibit that provider from using your data to
              train their own general-purpose models, unless you are separately
              informed and asked for consent.
            </p>
            <p>
              3.3 We may use anonymised or aggregated data (with identifying details
              removed) to evaluate and improve our own AI features. Where we do this,
              we take reasonable steps to ensure the data cannot reasonably be linked
              back to you.
            </p>
            <p>
              3.4 You can request further detail on which categories of data are sent
              to AI processors by contacting us at{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            4. Who we share your data with
          </h2>
          <p className="mb-2">
            We do not sell your personal data. We share it only in the following
            circumstances:
          </p>
          <DataTable
            headers={["Recipient", "Purpose", "Example safeguard"]}
            rows={SHARING_TABLE.map((r) => [r.recipient, r.purpose, r.safeguard])}
          />
          <p>
            We require all third-party processors to handle your data under written
            contracts compliant with Article 28 UK GDPR, including confidentiality and
            security obligations.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            5. International data transfers
          </h2>
          <div className="space-y-3">
            <p>
              5.1 Some of our processors (for example, certain cloud hosting or AI
              providers) may store or process data outside the UK, including in the
              United States or EU.
            </p>
            <p>
              5.2 Where we transfer personal data outside the UK, we ensure one of the
              following safeguards is in place: (a) the destination country has UK
              &quot;adequacy&quot; status; (b) the recipient is certified under a
              recognised framework (such as the EU-US Data Privacy Framework, where
              extended to the UK); or (c) we use the UK International Data Transfer
              Agreement (IDTA) or the UK Addendum to the EU Standard Contractual
              Clauses.
            </p>
            <p>
              5.3 You can request a copy of the relevant safeguard by contacting{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            6. Your rights
          </h2>
          <p className="mb-2">
            Under UK GDPR, you have the following rights in relation to your personal
            data. To exercise any of these, contact{" "}
            <a
              href="mailto:support@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              support@mycareerkits.com
            </a>
            . We will respond within one month, as required by law (extendable by a
            further two months for complex requests, with notice to you).
          </p>
          <DataTable
            headers={["Right", "What it means"]}
            rows={RIGHTS_TABLE.map((r) => [r.right, r.meaning])}
          />
          <p>
            6.1 You also have the right to lodge a complaint with the UK supervisory
            authority, the Information Commissioner&apos;s Office (ICO), at
            ico.org.uk or 0303 123 1113, though we would welcome the opportunity to
            address your concern directly first.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            7. Data retention
          </h2>
          <p className="mb-2">
            7.1 We retain personal data only for as long as necessary for the purposes
            set out in this Policy, or as required by law. Specifically:
          </p>
          <DataTable
            headers={["Data category", "Retention period"]}
            rows={RETENTION_TABLE.map((r) => [r.category, r.period])}
          />
          <p>
            7.2 If you delete your Account, we will delete or anonymise your personal
            data within a reasonable period, except where we are legally required to
            retain certain records (e.g. financial records) or where data has already
            been anonymised for analytics/model improvement purposes and can no longer
            be linked to you.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            8. Cookies and similar technologies
          </h2>
          <div className="space-y-3">
            <p>
              8.1 We use cookies and similar technologies to operate the Site and
              understand how it&apos;s used. Categories include:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Strictly necessary cookies — required for login, security, and core
                functionality. These cannot be switched off.
              </li>
              <li>
                Performance/analytics cookies — help us understand usage patterns
                (e.g. via tools such as Google Analytics). Used only with your
                consent.
              </li>
              <li>
                Functionality cookies — remember your preferences (e.g. saved resume
                drafts, display settings).
              </li>
              <li>
                Marketing/advertising cookies — used to measure the effectiveness of
                our marketing and, where applicable, retarget ads. Used only with your
                consent.
              </li>
            </ul>
            <p>
              8.2 On your first visit, you will be shown a cookie banner allowing you
              to accept or reject non-essential cookies, in compliance with the
              Privacy and Electronic Communications Regulations (PECR). You can change
              your preferences at any time via our{" "}
              <a href="/cookies" className="text-text-primary hover:underline">
                cookie settings
              </a>
              .
            </p>
            <p>
              8.3 A full list of cookies in use, including their names, purposes, and
              durations, is available in our{" "}
              <a href="/cookies" className="text-text-primary hover:underline">
                Cookie Policy
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            9. Data security
          </h2>
          <div className="space-y-3">
            <p>
              9.1 We implement appropriate technical and organisational measures to
              protect your personal data, including encryption of data in transit
              (TLS), access controls limiting staff access to personal data on a
              need-to-know basis, regular security reviews, and secure cloud
              infrastructure with reputable providers.
            </p>
            <p>
              9.2 No method of transmission or storage is 100% secure. While we work
              hard to protect your data, we cannot guarantee absolute security, and
              you provide information at your own risk.
            </p>
            <p>
              9.3 In the event of a personal data breach that poses a risk to your
              rights and freedoms, we will notify the ICO within 72 hours of becoming
              aware of it (as required by law) and will notify affected users without
              undue delay where the breach poses a high risk to you.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            10. Children&apos;s privacy
          </h2>
          <p>
            Our Services are intended for users aged 16 and over (see our Terms and
            Conditions). We do not knowingly collect personal data from children under
            16. If we become aware that we have inadvertently collected such data, we
            will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            11. Automated decision-making and profiling
          </h2>
          <div className="space-y-3">
            <p>
              11.1 We use automated processing to generate ATS match scores, keyword
              suggestions, and content recommendations. These are advisory outputs
              intended to assist you — they do not result in any automated decision
              being made about you by a third party (such as automatic rejection from
              a job), since the actual hiring decision always rests with the employer
              or recruiter you choose to apply to.
            </p>
            <p>
              11.2 We do not currently use your data for automated profiling that
              produces legal or similarly significant effects on you. If this changes
              in future, we will update this Policy and provide you with the right to
              request human intervention, as required by Article 22 UK GDPR.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            12. Changes to this Privacy Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in
            our practices, technology, legal requirements, or the Services we offer.
            Material changes will be communicated via email or an in-app notice before
            they take effect. The &quot;Last updated&quot; date at the top of this
            Policy indicates when it was last revised.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            13. How to contact us
          </h2>
          <p>
            For any questions about this Privacy Policy or how we handle your personal
            data, contact:
            <br />
            Shenmibox Ltd, Trading as MyCareerKits.com
            <br />
            Registered office: 61 Grasmere Avenue, London, England, SW19 3DY
            <br />
            Company number: 16664418
            <br />
            Privacy contact:{" "}
            <a
              href="mailto:support@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              support@mycareerkits.com
            </a>
          </p>
          <p className="mt-3">
            You also have the right to contact the Information Commissioner&apos;s
            Office (ICO): Website: ico.org.uk, Helpline: 0303 123 1113
          </p>
        </section>
      </div>
    </div>
  );
}