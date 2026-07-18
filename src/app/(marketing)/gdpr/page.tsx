import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GDPR Policy | MyCareerKits",
  description: "How Shenmibox Ltd complies with UK GDPR in operating MyCareerKits.",
};

const LAWFUL_BASIS_TABLE = [
  { basis: "Contract (Art. 6(1)(b))", when: "Processing necessary to provide our service to you — e.g. creating your account, generating your resume or cover letter, processing your subscription payment." },
  { basis: "Legitimate Interests (Art. 6(1)(f))", when: "Improving our platform, detecting and preventing fraud, maintaining security, sending service-related communications. We always balance our interests against yours and do not use this basis where it could override your rights." },
  { basis: "Legal Obligation (Art. 6(1)(c))", when: "Where we are required to process or retain data to comply with UK law (e.g. financial records for HMRC, responding to lawful legal requests)." },
  { basis: "Consent (Art. 6(1)(a))", when: "Marketing emails (where you have explicitly opted in), non-essential cookies (managed via our Cookie Policy and consent banner). Consent can be withdrawn at any time." },
];

const TRANSFER_PROVIDERS = [
  { provider: "AWS / Google Cloud", country: "USA" },
  { provider: "Stripe", country: "USA" },
  { provider: "Google", country: "USA" },
];

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto my-3">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-300">
            {headers.map((h) => (
              <th key={h} className="text-left font-semibold text-text-primary py-2 pr-4 align-top">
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

export default function GdprPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary mb-6">GDPR Policy</h1>

      <div className="space-y-10 text-sm text-text-secondary leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            1. Introduction and Scope
          </h2>
          <div className="space-y-3">
            <p>
              Shenmibox Ltd, operating the platform MyCareerKits (&quot;we,&quot;
              &quot;us,&quot; &quot;our&quot;), is committed to protecting the privacy
              and personal data of every individual who interacts with our website,
              platform, and services.
            </p>
            <p>This GDPR Policy sets out:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Our legal obligations under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018 (DPA 2018)</li>
              <li>The principles we apply when processing personal data</li>
              <li>Your rights as a data subject and how to exercise them</li>
              <li>How we handle data transfers, breaches, and third-party processors</li>
            </ul>
            <p className="font-medium text-text-primary">What this policy is not:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                It is not our{" "}
                <a href="/privacy" className="text-text-primary hover:underline">
                  Privacy Policy
                </a>
                , which contains the specific detail of what data we collect, why, and
                how long we keep it.
              </li>
              <li>
                It is not our{" "}
                <a href="/cookies" className="text-text-primary hover:underline">
                  Cookie Policy
                </a>
                , which deals specifically with tracking technologies.
              </li>
              <li>
                It is not our{" "}
                <a href="/terms" className="text-text-primary hover:underline">
                  Terms &amp; Conditions
                </a>
                , which govern platform usage rules.
              </li>
            </ul>
            <p>
              This policy should be read together with those documents, but it does
              not repeat them. Where reference is necessary, we point you to the
              correct document.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            2. Who We Are — Data Controller Details
          </h2>
          <div className="space-y-3">
            <p>
              Under UK GDPR, Shenmibox Ltd is the Data Controller for personal data
              collected through mycareerkits.com and its associated services. This
              means we determine the purposes and means of processing your personal
              data.
            </p>
            <p>
              Data Controller: Shenmibox Ltd, 61 Grasmere Avenue, SW19 3DY, England
              &amp; Wales
              <br />
              Company Number: 16664418
            </p>
            <p>
              Contact for Data Protection Matters: Email:{" "}
              <a
                href="mailto:hello@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                hello@mycareerkits.com
              </a>{" "}
              (If you have a specific data rights request, please email with the
              subject line: &quot;Data Subject Request&quot;)
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            3. The UK GDPR Principles We Follow
          </h2>
          <p className="mb-4">
            Under Article 5 of UK GDPR, all personal data we process must comply with
            the following principles. These are not aspirational — they are legal
            obligations we have embedded into how we operate:
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.1 Lawfulness, Fairness and Transparency
              </h3>
              <p>
                We only process personal data where we have a lawful basis to do so
                (see Section 4). We are transparent about what data we collect, why we
                collect it, and how it is used through this policy, our Privacy
                Policy, and our Cookie Policy.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.2 Purpose Limitation
              </h3>
              <p>
                We collect personal data only for specified, explicit, and legitimate
                purposes, and we do not process it in ways that are incompatible with
                those purposes. For example, data you provide to build a resume is
                used to deliver that service — not repurposed for unrelated commercial
                activities without your knowledge.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.3 Data Minimisation
              </h3>
              <p>
                We collect only the data that is adequate, relevant, and necessary for
                the purpose for which it is processed. We do not ask for data we do
                not need.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.4 Accuracy
              </h3>
              <p>
                We take reasonable steps to ensure personal data we hold is accurate
                and kept up to date. You can correct your data at any time (see
                Section 7).
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.5 Storage Limitation
              </h3>
              <p>
                We do not retain personal data for longer than is necessary for the
                purpose for which it was collected. Our specific retention periods are
                set out in our Privacy Policy.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.6 Integrity and Confidentiality
              </h3>
              <p>
                We process personal data in a manner that ensures appropriate security
                — including protection against unauthorised or unlawful processing,
                accidental loss, destruction, or damage — using appropriate technical
                and organisational measures (see Section 9).
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                3.7 Accountability
              </h3>
              <p>
                We are responsible for, and able to demonstrate compliance with, all
                of the principles above. We maintain internal records of our
                processing activities and review them regularly.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            4. Lawful Basis for Processing
          </h2>
          <p className="mb-2">
            Under UK GDPR Article 6, every processing activity must rest on at least
            one of the following lawful bases. We rely on the bases set out below,
            depending on the type of processing:
          </p>
          <Table
            headers={["Lawful Basis", "When We Use It"]}
            rows={LAWFUL_BASIS_TABLE.map((r) => [r.basis, r.when])}
          />
          <p>
            Where we rely on Legitimate Interests, we have conducted a Legitimate
            Interests Assessment (LIA) to confirm that our interests are not
            overridden by your rights and freedoms. You may request a summary of any
            LIA by contacting us at{" "}
            <a
              href="mailto:hello@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              hello@mycareerkits.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            5. Special Category Data
          </h2>
          <div className="space-y-3">
            <p>
              Certain types of personal data are subject to higher protection under UK
              GDPR Article 9. These are:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Racial or ethnic origin</li>
              <li>Political opinions</li>
              <li>Religious or philosophical beliefs</li>
              <li>Trade union membership</li>
              <li>Genetic data</li>
              <li>Biometric data (where used for identification)</li>
              <li>Health data</li>
              <li>Sex life or sexual orientation</li>
            </ul>
            <p>
              MyCareerKits does not intentionally collect special category data.
              However, in some cases, users voluntarily include such information
              within their resume or cover letter content (for example, noting a
              disability, health condition, or protected characteristic). Where this
              occurs:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                The data is processed solely for the purpose of fulfilling the
                resume/cover letter service you have requested.
              </li>
              <li>
                The legal basis for processing is explicit consent (Art. 9(2)(a))
                given by you when you enter the data and use our service.
              </li>
              <li>
                We do not analyse, profile, or share this data beyond what is
                necessary to deliver your requested output.
              </li>
            </ul>
            <p>
              If you do not wish this type of data to be processed, simply do not
              include it in your document content.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            6. Children&apos;s Data
          </h2>
          <div className="space-y-3">
            <p>
              Our Service is directed at individuals aged 18 and over. We do not
              knowingly collect personal data from anyone under the age of 18.
            </p>
            <p>
              If we become aware that we have inadvertently collected data from a
              person under 18, we will delete it promptly. If you believe a
              child&apos;s data has been submitted to our platform without parental
              consent, please contact us at{" "}
              <a
                href="mailto:hello@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                hello@mycareerkits.com
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            7. Your Rights as a Data Subject
          </h2>
          <p className="mb-4">
            Under UK GDPR, you have the following rights in relation to your personal
            data. We are committed to honouring these rights without undue delay and,
            in most cases, within one calendar month of receiving a verifiable
            request.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.1 Right to Be Informed (Art. 13 &amp; 14)
              </h3>
              <p>
                You have the right to know how and why your data is being used. This
                policy, together with our Privacy Policy and Cookie Policy, fulfils
                this obligation.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.2 Right of Access (Art. 15)
              </h3>
              <p>
                You have the right to request a copy of all personal data we hold
                about you (also known as a Subject Access Request or SAR). We will
                provide this in a commonly used, machine-readable format where
                possible.
                <br />
                How to exercise: email{" "}
                <a
                  href="mailto:hello@mycareerkits.com"
                  className="text-text-primary hover:underline"
                >
                  hello@mycareerkits.com
                </a>{" "}
                with the subject line &quot;Subject Access Request.&quot;
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.3 Right to Rectification (Art. 16)
              </h3>
              <p>
                If any personal data we hold about you is inaccurate or incomplete,
                you have the right to have it corrected. In most cases, you can update
                your data directly through your account settings.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.4 Right to Erasure / &quot;Right to Be Forgotten&quot; (Art. 17)
              </h3>
              <p className="mb-1">
                You may request that we delete your personal data. This right applies
                where:
              </p>
              <ul className="list-disc pl-5 space-y-1 mb-2">
                <li>The data is no longer necessary for the purpose it was collected.</li>
                <li>You withdraw consent (where consent was the lawful basis).</li>
                <li>You object to processing and we have no overriding legitimate grounds.</li>
                <li>The data has been unlawfully processed.</li>
              </ul>
              <p>
                Important: This right is not absolute. We may be required to retain
                certain data to comply with a legal obligation (e.g. financial
                records). Where this applies, we will explain what we must retain and
                why.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.5 Right to Restriction of Processing (Art. 18)
              </h3>
              <p>
                You have the right to request that we restrict processing of your data
                (i.e. we hold it but do not use it) in certain circumstances, such as
                while you contest the accuracy of data we hold.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.6 Right to Data Portability (Art. 20)
              </h3>
              <p>
                Where processing is based on consent or contract and carried out by
                automated means, you have the right to receive your personal data in a
                structured, commonly used, machine-readable format (e.g. JSON or CSV),
                and to have it transmitted to another controller where technically
                feasible.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.7 Right to Object (Art. 21)
              </h3>
              <p>
                You have the right to object to processing of your personal data based
                on legitimate interests or for direct marketing purposes. Where you
                object to direct marketing, we will cease processing immediately. For
                other legitimate-interests-based processing, we will assess whether
                our grounds override your rights.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                7.8 Rights Related to Automated Decision-Making (Art. 22)
              </h3>
              <p className="mb-1">
                You have the right not to be subject to decisions made solely by
                automated processing — including profiling — that produce legal or
                similarly significant effects on you.
              </p>
              <p>
                Our position: MyCareerKits uses AI to generate document content based
                on your inputs. This is a creative/assistive tool — not an automated
                decision-making process that produces legal or significant effects on
                you as defined by Article 22. You remain in full control of the output
                and are free to edit or discard it.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            8. How to Exercise Your Rights
          </h2>
          <div className="space-y-3">
            <p>
              To submit any data subject request:
              <br />
              Email:{" "}
              <a
                href="mailto:hello@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                hello@mycareerkits.com
              </a>
              <br />
              Subject line: &quot;Data Subject Request — [Type of Request]&quot;
            </p>
            <p>
              We may need to verify your identity before processing your request. We
              will not charge a fee for reasonable requests. If a request is
              manifestly unfounded or excessive, we reserve the right to charge a
              reasonable administrative fee or refuse the request, in which case we
              will explain our reasoning.
            </p>
            <p>
              Response time: We aim to respond within 30 days. If the request is
              complex or we receive a high volume, we may extend this by a further two
              months (60 days), but we will notify you within the first 30 days if
              this extension applies.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            9. Data Security
          </h2>
          <div className="space-y-3">
            <p>
              We take the security of your personal data seriously. We have
              implemented the following technical and organisational measures to
              protect it:
            </p>
            <p className="font-medium text-text-primary">Technical Measures:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>All data transmitted to and from our Site is encrypted using TLS (Transport Layer Security / HTTPS).</li>
              <li>Passwords are stored using industry-standard hashing (not stored in plain text).</li>
              <li>Access to personal data within our systems is restricted to authorised personnel on a need-to-know basis.</li>
              <li>We conduct regular security reviews of our platform infrastructure.</li>
              <li>Data backups are encrypted and stored securely.</li>
            </ul>
            <p className="font-medium text-text-primary">Organisational Measures:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Internal data protection policies are in place for all staff and contractors who handle personal data.</li>
              <li>We assess third-party processors for their own security standards before engaging them.</li>
              <li>We maintain a record of processing activities (ROPA) as required under UK GDPR Article 30.</li>
            </ul>
            <p>
              Despite these measures, no system is 100% secure. In the event of a
              breach, we have procedures in place (see Section 10).
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            10. Data Breach Procedures
          </h2>
          <p className="mb-3">
            We have a documented internal Data Breach Response Procedure. In summary:
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                10.1 Detection and Containment
              </h3>
              <p>
                Upon becoming aware of a suspected breach, our team will immediately
                work to contain the breach and assess its scope.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                10.2 Assessment
              </h3>
              <p className="mb-1">We will assess:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>What data has been affected</li>
                <li>How many individuals are affected</li>
                <li>The likely consequences and severity of risk</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                10.3 Notification to the ICO
              </h3>
              <p>
                Under UK GDPR Article 33, where a breach is likely to result in a risk
                to the rights and freedoms of individuals, we will notify the
                Information Commissioner&apos;s Office (ICO) within 72 hours of
                becoming aware of the breach.
                <br />
                ICO contact: ico.org.uk/make-a-complaint/data-security-concerns
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                10.4 Notification to Affected Individuals
              </h3>
              <p className="mb-1">
                Where a breach is likely to result in a high risk to the rights and
                freedoms of individuals, we will notify affected users without undue
                delay, explaining:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>The nature of the breach</li>
                <li>A contact point for further information</li>
                <li>The likely consequences</li>
                <li>The measures we are taking to address the breach</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                10.5 Record-Keeping
              </h3>
              <p>
                All breaches — whether notifiable or not — will be recorded in our
                internal breach log, including the facts of the breach, its effects,
                and remedial actions taken.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            11. Data Retention
          </h2>
          <div className="space-y-3">
            <p>
              We retain personal data only for as long as is necessary for the
              purposes for which it was collected, subject to any legal retention
              obligations.
            </p>
            <p>
              Our specific retention periods by data category are detailed in our
              Privacy Policy. In general:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Account data: Retained for the duration of your account and deleted within 30 days of account closure upon request.</li>
              <li>Payment/financial data: Retained for 12 months as required by HMRC financial record-keeping rules.</li>
              <li>Resume and document content: Retained while your account is active; deleted upon account closure or earlier upon request.</li>
              <li>Marketing preferences: Retained until you withdraw consent or opt out.</li>
            </ul>
            <p>
              When data is no longer required, it is securely deleted or anonymised so
              it can no longer be linked to you.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            12. International Data Transfers
          </h2>
          <div className="space-y-3">
            <p>
              MyCareerKits may use third-party service providers (such as cloud
              hosting, analytics, or payment processors) that store or process data
              outside the UK. Where this occurs, we ensure appropriate safeguards are
              in place as required under UK GDPR Chapter V.
            </p>
            <p>These safeguards may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Adequacy decisions — transfers to countries the UK Secretary of State has deemed to provide an adequate level of data protection.</li>
              <li>International Data Transfer Agreements (IDTAs) — the UK-specific standard contractual clauses approved by the ICO for transfers to countries without an adequacy decision.</li>
              <li>UK Addendum to EU Standard Contractual Clauses — where applicable.</li>
            </ul>
            <p>Our key third-party providers and their transfer mechanisms are:</p>
            <Table
              headers={["Provider", "Country"]}
              rows={TRANSFER_PROVIDERS.map((r) => [r.provider, r.country])}
            />
            <p>
              You may request further information about specific transfer safeguards
              by contacting us at{" "}
              <a
                href="mailto:hello@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                hello@mycareerkits.com
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            13. Third-Party Data Processors
          </h2>
          <div className="space-y-3">
            <p>
              We use carefully selected third parties to help us deliver our Service.
              Where these third parties process personal data on our behalf, they do
              so as Data Processors under UK GDPR Article 28, and we require them to:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Process data only on our documented instructions</li>
              <li>Implement appropriate technical and organisational security measures</li>
              <li>Not engage further sub-processors without our authorisation</li>
              <li>Assist us in meeting our data subject rights obligations</li>
              <li>Delete or return personal data upon termination of the relationship</li>
            </ul>
            <p>
              We have Data Processing Agreements (DPAs) in place with all processors
              who handle personal data on our behalf. A summary of our key processors
              is available on request.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            14. Links to Third-Party Websites
          </h2>
          <p>
            Our Site may contain links to third-party websites (for example, job
            boards or employer sites). We are not responsible for the data practices
            of third parties. If you click a third-party link, please review their own
            privacy and data protection policies. This GDPR Policy applies only to
            mycareerkits.com and our own services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            15. Changes to This Policy
          </h2>
          <div className="space-y-3">
            <p>
              We review and update this GDPR Policy periodically to ensure it remains
              accurate and compliant with applicable law. When we make material
              changes, we will:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Update the &quot;Last Updated&quot; date at the top of this document.</li>
              <li>Notify you of significant changes via email or a prominent notice on our Site.</li>
            </ul>
            <p>
              Continued use of our Service after the revised policy is posted
              constitutes acceptance of the updated policy.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            16. Complaints and Supervisory Authority
          </h2>
          <div className="space-y-3">
            <p>
              If you believe we have not handled your personal data in accordance with
              UK GDPR, you have the right to lodge a complaint with the Information
              Commissioner&apos;s Office (ICO) — the UK&apos;s data protection
              supervisory authority.
            </p>
            <p>
              ICO Website: ico.org.uk
              <br />
              ICO Helpline: 0303 123 1113
              <br />
              ICO Complaint Form: ico.org.uk/make-a-complaint
            </p>
            <p>
              We would, however, appreciate the opportunity to resolve any concern
              directly before you contact the ICO. Please reach out to us first at{" "}
              <a
                href="mailto:hello@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                hello@mycareerkits.com
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            17. Contact Us
          </h2>
          <p>
            For any questions, concerns, or requests relating to this GDPR Policy or
            our data protection practices:
            <br />
            Email:{" "}
            <a
              href="mailto:hello@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              hello@mycareerkits.com
            </a>
          </p>
          <p className="mt-2">Subject line suggestions:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>&quot;Data Subject Request — SAR / Erasure / Rectification / Objection / Portability&quot;</li>
            <li>&quot;GDPR Query&quot;</li>
            <li>&quot;Data Breach Report&quot;</li>
          </ul>
        </section>
      </div>
    </div>
  );
}