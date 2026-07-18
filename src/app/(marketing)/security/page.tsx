import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Security | MyCareerKits",
  description: "How MyCareerKits protects your data — encryption, access control, and incident response.",
};

const COMPLIANCE_TABLE = [
  { standard: "UK GDPR & Data Protection Act 2018", status: "Compliant — see our GDPR Policy" },
  { standard: "WCAG 2.1 AA (Accessibility)", status: "In progress — see our Accessibility Statement" },
  { standard: "OWASP Top 10", status: "Applied in development practice" },
  { standard: "PCI DSS (via payment provider)", status: "Handled by Stripe" },
  { standard: "ISO/IEC 27001", status: "Amazon Web Services — AWS" },
  { standard: "SOC 2", status: "Amazon Web Services — AWS" },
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

export default function SecurityPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary mb-2">Security</h1>
      <p className="text-sm text-text-secondary mb-1">
        Website: mycareerkits.com — Operated by Shenmibox Ltd, registered in England
        &amp; Wales, Company No. 16664418, registered office 61 Grasmere Avenue,
        London, England, SW19 3DY
      </p>
      <p className="text-sm text-text-secondary mb-10">
        Last Updated: July 2026 — Next Review: July 2027
      </p>

      <div className="space-y-10 text-sm text-text-secondary leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            Our Commitment to Security
          </h2>
          <div className="space-y-3">
            <p>
              At MyCareerKits, security is not an afterthought — it is built into
              every layer of our platform. We are responsible for the career data,
              personal information, and account credentials of our users, and we
              treat that responsibility seriously.
            </p>
            <p>
              This page explains the technical and organisational measures we have in
              place to protect your data, how we respond to security incidents, how
              you can report vulnerabilities, and what you can do to keep your own
              account secure.
            </p>
            <p>
              For information on how your personal data is collected, used, and
              retained, please refer to our{" "}
              <a href="/privacy" className="text-text-primary hover:underline">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a href="/gdpr" className="text-text-primary hover:underline">
                GDPR Policy
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            1. Data Encryption
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                1.1 Encryption in Transit
              </h3>
              <p className="mb-2">
                All data transmitted between your browser (or device) and our servers
                is encrypted using TLS 1.2 or higher (Transport Layer Security). This
                means that any information you send to or receive from MyCareerKits —
                including login credentials, resume content, and payment details — is
                protected from interception during transmission.
              </p>
              <p className="mb-2">
                We enforce HTTPS across the entire mycareerkits.com domain. Any
                attempt to access our Site over an unencrypted HTTP connection is
                automatically redirected to HTTPS.
              </p>
              <p className="mb-1">We also implement:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  HTTP Strict Transport Security (HSTS) — which instructs browsers to
                  always use HTTPS when communicating with our domain, even if a user
                  types &quot;http://&quot; manually.
                </li>
                <li>
                  Secure and HttpOnly cookie flags — to prevent cookies from being
                  accessed via unencrypted connections or client-side scripts.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                1.2 Encryption at Rest
              </h3>
              <p className="mb-2">
                All personal data stored on our servers is encrypted at rest using
                AES-256 (Advanced Encryption Standard with a 256-bit key), the same
                standard used by financial institutions and government agencies
                globally.
              </p>
              <p className="mb-1">This includes:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Your account information (name, email address, preferences)</li>
                <li>Resume and cover letter content you create or save on our platform</li>
                <li>Any documents or files uploaded to our platform</li>
                <li>Payment-related data (see Section 3 for how payment data is handled specifically)</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                1.3 Encryption of Backups
              </h3>
              <p>
                Data backups are also encrypted using AES-256 before being stored.
                Backup storage is separate from our production environment and access
                is strictly controlled.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            2. Access Control
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                2.1 Internal Access — Need-to-Know Basis
              </h3>
              <p className="mb-1">
                Access to user data within Shenmibox Ltd is granted strictly on a
                need-to-know basis. This means:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Only personnel who require access to personal data to perform their specific job role are granted it.</li>
                <li>Access permissions are role-based and reviewed regularly.</li>
                <li>Access is revoked immediately upon a team member leaving the organisation or changing roles.</li>
                <li>No member of our team has blanket, unrestricted access to all user data.</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                2.2 Authentication Controls — Internal Systems
              </h3>
              <p className="mb-1">
                All internal systems that process or store user data are protected by:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Strong password requirements — minimum length and complexity enforced.</li>
                <li>Multi-Factor Authentication (MFA) — required for all team members accessing production systems, cloud infrastructure, and administrative tools.</li>
                <li>Single Sign-On (SSO) — used where available to centralise identity management and reduce credential sprawl.</li>
                <li>Session timeouts — inactive sessions on internal tools are automatically terminated.</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                2.3 Privileged Access Management
              </h3>
              <p className="mb-1">
                Access to our production database, cloud infrastructure, and
                administrative dashboards is:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Restricted to a small number of authorised engineers.</li>
                <li>Logged and audited — every access event is recorded with a timestamp, user identity, and action taken.</li>
                <li>Subject to approval workflows for any sensitive or bulk data access.</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                2.4 User Account Security
              </h3>
              <p className="mb-1">Your MyCareerKits account is protected by:</p>
              <ul className="list-disc pl-5 space-y-1 mb-2">
                <li>
                  Password hashing — your password is never stored in plain text. We
                  use a strong, industry-standard hashing algorithm (such as bcrypt)
                  with a unique salt per user, meaning even in the event of a breach,
                  raw passwords are not exposed.
                </li>
                <li>
                  Account lockout — repeated failed login attempts trigger a temporary
                  lockout to protect against brute-force attacks.
                </li>
                <li>
                  Email verification — new accounts require email verification before
                  full access is granted.
                </li>
                <li>
                  Password reset security — reset links expire after a short window
                  and can only be used once.
                </li>
              </ul>
              <p>
                We strongly encourage users to enable two-factor authentication (2FA)
                on their accounts wherever this is offered.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            3. Payment Security
          </h2>
          <div className="space-y-3">
            <p>
              MyCareerKits does not store, process, or transmit payment card data
              directly. All payment transactions are handled by Stripe, a PCI DSS
              Level 1 certified payment processor — the highest level of payment
              security certification available.
            </p>
            <p>This means:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Your card number, CVV, and billing details are entered directly into
                the payment provider&apos;s secure environment — not our servers.
              </li>
              <li>
                We only receive a non-sensitive token that represents your payment
                method, which is used to process future charges without ever exposing
                your actual card data.
              </li>
              <li>
                All payment data is subject to the payment provider&apos;s own
                security standards and is covered by their compliance certifications.
              </li>
            </ul>
            <p>
              For more information on how Stripe handles payment and its security,
              please visit:{" "}
              <a
                href="https://stripe.com/docs/security"
                className="text-text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                stripe.com/docs/security
              </a>
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            4. Infrastructure and Platform Security
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                4.1 Cloud Hosting
              </h3>
              <p className="mb-1">
                Our platform is hosted on Amazon Web Services, a leading cloud
                infrastructure provider with its own robust security certifications,
                including:
              </p>
              <ul className="list-disc pl-5 space-y-1 mb-2">
                <li>ISO/IEC 27001 — Information security management</li>
                <li>SOC 2 Type II — Security, availability, and confidentiality</li>
                <li>PCI DSS — Payment card data security</li>
              </ul>
              <p>
                We make use of the provider&apos;s security features including
                private networks, firewalls, and managed identity and access
                management tools.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                4.2 Network Security
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Firewalls — our infrastructure is protected by network-level and
                  application-level firewalls that restrict inbound and outbound
                  traffic to only what is explicitly necessary.
                </li>
                <li>
                  DDoS Protection — we use DDoS mitigation services to protect against
                  distributed denial-of-service attacks that could disrupt platform
                  availability.
                </li>
                <li>
                  Intrusion Detection — we monitor our network for unusual patterns
                  and potential intrusion attempts.
                </li>
                <li>
                  Web Application Firewall (WAF) — an application-layer firewall is
                  in place to detect and block common web attack patterns, including
                  SQL injection, cross-site scripting (XSS), and other OWASP Top 10
                  vulnerabilities.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                4.3 Application Security
              </h3>
              <p className="mb-1">
                Our development practices are guided by security best practices,
                including:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>OWASP Top 10 — our development team is trained to identify and mitigate the most common web application security risks.</li>
                <li>Secure coding standards — we follow established secure coding guidelines throughout our development lifecycle.</li>
                <li>Code reviews — all code changes are reviewed before deployment, with security as a key consideration.</li>
                <li>Dependency management — we regularly audit and update third-party libraries and dependencies to patch known vulnerabilities.</li>
                <li>Environment separation — our development, staging, and production environments are fully separated. Real user data is never used in development or testing environments.</li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary mb-1">
                4.4 Vulnerability Scanning and Penetration Testing
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>We use automated vulnerability scanning tools to continuously assess our platform for known security weaknesses.</li>
                <li>We conduct, or commission independent third parties to conduct, penetration testing on a regular basis — at minimum annually and following any significant platform changes.</li>
                <li>Results of penetration tests are acted upon promptly, with critical and high-severity findings prioritised for immediate remediation.</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            5. Data Backup and Recovery
          </h2>
          <div className="space-y-2">
            <p>
              We maintain regular encrypted backups of all critical data to ensure
              business continuity and data recovery in the event of an incident.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Backup frequency: Daily automated backups, with point-in-time recovery available</li>
              <li>Backup retention: Backups retained for 30 days</li>
              <li>Backup storage: Encrypted and stored in a geographically separate location from primary production data.</li>
              <li>Recovery testing: We regularly test our backup and recovery procedures to ensure data can be restored within acceptable timeframes.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            6. Third-Party Security
          </h2>
          <div className="space-y-3">
            <p>
              We work with carefully selected third-party service providers — such as
              cloud infrastructure, payment processors, analytics tools, and email
              platforms. Before engaging any provider that will process or have access
              to user data, we assess their security practices, including:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Review of their security documentation and certifications (e.g. ISO 27001, SOC 2)</li>
              <li>Confirmation of encryption in transit and at rest</li>
              <li>Data Processing Agreements (DPAs) where required under UK GDPR</li>
            </ul>
            <p>
              We do not sell or share your data with third parties for their own
              commercial purposes. For further information on our third-party data
              sharing, see our{" "}
              <a href="/gdpr" className="text-text-primary hover:underline">
                GDPR Policy
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            7. Security Incident Response
          </h2>
          <div className="space-y-3">
            <p>
              Despite best efforts, no system can guarantee 100% security. In the
              event of a security incident affecting user data, we follow a
              structured response procedure:
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Detection and triage — We identify, contain, and assess the scope of the incident as quickly as possible.</li>
              <li>Containment — We isolate affected systems to prevent further damage or data exposure.</li>
              <li>Investigation — We determine the root cause, what data was affected, and how many users are impacted.</li>
              <li>Notification — Where a breach is likely to result in risk to individuals&apos; rights and freedoms, we notify the Information Commissioner&apos;s Office (ICO) within 72 hours as required under UK GDPR. Affected users are notified without undue delay where there is a high risk to them personally.</li>
              <li>Remediation — We fix the underlying vulnerability and implement measures to prevent recurrence.</li>
              <li>Post-incident review — We conduct a thorough review to understand what happened and improve our processes.</li>
            </ol>
            <p>
              For detailed information on our data breach procedures and your rights
              in the event of a breach, see our{" "}
              <a href="/gdpr" className="text-text-primary hover:underline">
                GDPR Policy
              </a>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            8. Responsible Disclosure — Reporting a Vulnerability
          </h2>
          <div className="space-y-3">
            <p>
              We take vulnerability reports from the security community seriously. If
              you have discovered a potential security vulnerability in our platform,
              we ask you to report it to us responsibly.
            </p>
            <p>
              Please contact: Email:{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>{" "}
              — Subject line: &quot;Responsible Disclosure&quot;
            </p>
            <p className="font-medium text-text-primary">What to Include in Your Report:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>A clear description of the vulnerability</li>
              <li>The affected URL, endpoint, or component</li>
              <li>Steps to reproduce the issue (proof of concept where possible)</li>
              <li>The potential impact you believe the vulnerability may have</li>
              <li>Your contact details (optional, but helpful for follow-up)</li>
            </ul>
            <p className="font-medium text-text-primary">Our Commitment to You:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>We will acknowledge your report within 3 business days.</li>
              <li>We will investigate and provide an initial assessment within 10 business days.</li>
              <li>We will keep you updated on our progress if you have provided contact details.</li>
              <li>We will not take legal action against researchers who report vulnerabilities in good faith and in accordance with this policy.</li>
              <li>Where appropriate, we will credit you for your discovery (if you wish to be credited).</li>
            </ul>
            <p className="font-medium text-text-primary">Responsible Disclosure Guidelines:</p>
            <p>To ensure responsible disclosure, we ask that you:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Do not access, modify, delete, or exfiltrate user data beyond what is strictly necessary to demonstrate the vulnerability.</li>
              <li>Do not perform denial-of-service attacks, spam, social engineering, or physical security attacks.</li>
              <li>Do not publicly disclose the vulnerability until we have had a reasonable opportunity to investigate and remediate it (we request a minimum of 90 days before public disclosure).</li>
              <li>Do report the vulnerability to us as soon as you discover it.</li>
              <li>Do act in good faith with the goal of improving security for our users.</li>
            </ul>
            <p>
              We do not currently operate a formal bug bounty programme, but we are
              grateful for responsible security research and will acknowledge
              contributions where appropriate.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            9. Your Role in Keeping Your Account Secure
          </h2>
          <div className="space-y-2">
            <p>
              Security is a shared responsibility. Here is what you can do to protect
              your MyCareerKits account:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Use a strong, unique password — do not reuse passwords from other services. Consider using a password manager.</li>
              <li>
                Be alert to phishing — we will never ask for your password via email.
                If you receive a suspicious message claiming to be from MyCareerKits,
                do not click any links and contact us at{" "}
                <a
                  href="mailto:support@mycareerkits.com"
                  className="text-text-primary hover:underline"
                >
                  support@mycareerkits.com
                </a>
                .
              </li>
              <li>Log out on shared devices — always log out of your account when using a shared or public device.</li>
              <li>Keep your email address up to date — your email is used for account recovery; make sure it is current and secure.</li>
              <li>Report anything suspicious — if you notice unusual activity in your account (e.g. emails you didn&apos;t request, documents you didn&apos;t create), contact us immediately.</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            10. Compliance and Certifications
          </h2>
          <p className="mb-2">
            We align our security practices with recognised standards and frameworks:
          </p>
          <Table
            headers={["Standard / Framework", "Status"]}
            rows={COMPLIANCE_TABLE.map((r) => [r.standard, r.status])}
          />
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            11. Contact Us — Security Enquiries
          </h2>
          <p>
            For general security questions or concerns that are not vulnerability
            disclosures:
            <br />
            Email:{" "}
            <a
              href="mailto:security@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              security@mycareerkits.com
            </a>
            <br />
            General support:{" "}
            <a
              href="mailto:support@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              support@mycareerkits.com
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            12. Changes to This Page
          </h2>
          <p>
            We review and update this Security page at least annually or following
            any significant change to our security practices or infrastructure. The
            &quot;Last Updated&quot; date at the top of this page reflects the most
            recent revision.
          </p>
        </section>
      </div>
    </div>
  );
}