import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | MyCareerKits",
  description: "Terms and Conditions for MyCareerKits.com, operated by Shenmibox Ltd.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        Terms and Conditions
      </h1>
      <p className="text-sm text-text-secondary mb-1">
        MyCareerKits.com — Operated by Shenmibox Ltd, a company registered in England
        and Wales
      </p>
      <p className="text-sm text-text-secondary mb-10">Last updated: July 2026</p>

      <div className="space-y-10 text-sm text-text-secondary leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            1. Who we are and what these Terms cover
          </h2>
          <div className="space-y-3">
            <p>
              1.1 MyCareerKits.com (the &quot;Site&quot;, the &quot;Service&quot;,
              &quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is owned and operated by
              Shenmibox Ltd (&quot;Company&quot;), a company registered in England and
              Wales under company number 16664418, with its registered office at 61
              Grasmere Avenue, London, England, SW19 3DY.
            </p>
            <p>
              1.2 These Terms and Conditions (&quot;Terms&quot;) govern your access to
              and use of the Site and any related tools, including our AI resume
              builder, AI cover letter generator, ATS (Applicant Tracking System)
              analysis tools, job search and job tracking features, interview
              preparation tools, and any other career-related products or services we
              offer (together, the &quot;Services&quot;).
            </p>
            <p>
              1.3 By creating an account, accessing, or using the Services, you agree
              to be bound by these Terms. If you do not agree, you must not use the
              Services.
            </p>
            <p>
              1.4 These Terms should be read alongside our{" "}
              <a href="/privacy" className="text-text-primary hover:underline">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a href="/cookies" className="text-text-primary hover:underline">
                Cookie Policy
              </a>
              , which form part of your agreement with us. Where there is a direct
              conflict between this document and the Privacy Policy on data-handling
              matters, the Privacy Policy takes precedence.
            </p>
            <p>
              1.5 We may update these Terms from time to time in accordance with
              Section 19. The version in force is the one published on the Site at the
              time you use the Services.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            2. Definitions
          </h2>
          <dl className="space-y-2">
            <div>
              <dt className="font-medium text-text-primary inline">&quot;Account&quot;</dt>{" "}
              <dd className="inline">
                means the registered user account you create to access the Services.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary inline">&quot;Content&quot;</dt>{" "}
              <dd className="inline">
                means any text, documents, images, or data submitted, uploaded, or
                generated through the Services, including AI-generated outputs.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary inline">
                &quot;User Content&quot;
              </dt>{" "}
              <dd className="inline">
                means any Content you upload, submit, or input, including resumes,
                CVs, work history, personal details, and job descriptions.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary inline">
                &quot;Generated Content&quot;
              </dt>{" "}
              <dd className="inline">
                means resumes, cover letters, interview answers, ATS scores,
                suggestions, or other outputs produced by our AI tools based on your
                User Content or prompts.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary inline">
                &quot;Subscription&quot;
              </dt>{" "}
              <dd className="inline">
                means any paid plan, pass, or recurring billing arrangement for the
                Services.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary inline">
                &quot;you&quot; / &quot;your&quot;
              </dt>{" "}
              <dd className="inline">means the individual or entity using the Services.</dd>
            </div>
          </dl>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            3. Eligibility and account registration
          </h2>
          <div className="space-y-3">
            <p>
              3.1 You must be at least 16 years old to use the Services. If you are
              under 18, you confirm you have the consent of a parent or guardian.
            </p>
            <p>
              3.2 You must provide accurate, current, and complete information when
              registering, and keep that information up to date.
            </p>
            <p>
              3.3 You are responsible for maintaining the confidentiality of your
              login credentials and for all activity that occurs under your Account.
              Notify us immediately at{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>{" "}
              if you suspect unauthorised use of your Account.
            </p>
            <p>
              3.4 We reserve the right to refuse registration, suspend, or terminate
              any Account at our reasonable discretion, including where we suspect
              fraud, misuse, or breach of these Terms (see Section 14).
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            4. Description of the Services
          </h2>
          <div className="space-y-3">
            <p>
              4.1 MyCareerKits provides AI-assisted career tools, which may include,
              without limitation:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Resume Kit — resume/CV building, formatting, and AI rewriting tools,
                plus ATS compatibility scoring.
              </li>
              <li>
                Cover Letter Kit — AI-generated cover letters tailored to a job
                description and your resume.
              </li>
              <li>Apply Kit — job application tracking and one-click resume tailoring.</li>
              <li>
                Interview Kit — AI-generated interview questions, draft answers, and
                company research summaries.
              </li>
              <li>Switch Kit — tools aimed at career changers reframing prior experience.</li>
              <li>Any other features, tools, or kits we introduce from time to time.</li>
            </ul>
            <p>
              4.2 The specific features available to you depend on whether you hold a
              free account or an active Subscription, as set out on our Pricing page.
            </p>
            <p>
              4.3 We may add, modify, suspend, or discontinue any part of the Services
              at any time. Where reasonably possible, we will give advance notice of
              any change that materially reduces functionality you are paying for.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            5. Important: nature of AI-generated content and no guarantee of outcomes
          </h2>
          <div className="space-y-3">
            <p>
              5.1 AI limitations. Generated Content is produced using artificial
              intelligence and automated systems. While we aim for accuracy and
              relevance, AI-generated text can contain errors, omissions,
              inaccuracies, or content that does not reflect your actual experience,
              qualifications, or intentions.
            </p>
            <p>
              5.2 Your responsibility to review. You are solely responsible for
              reviewing, verifying, fact-checking, and approving any Generated Content
              before using it, submitting it to an employer, recruiter, or any third
              party, or relying on it in any way. Do not submit any resume, cover
              letter, or other document containing information you have not
              personally verified to be true and accurate.
            </p>
            <p>
              5.3 No guarantee of employment outcomes. We do not guarantee that using
              the Services will result in interview invitations, job offers, or any
              other employment outcome. ATS match scores, &quot;interview
              likelihood&quot; indicators, and similar features are estimates based on
              available data and algorithms, not predictions or assurances.
            </p>
            <p>
              5.4 No professional advice. The Services (including AI-generated
              interview answers, career guidance, or research summaries) do not
              constitute legal, financial, immigration, or professional
              career-coaching advice, and should not be relied upon as such.
            </p>
            <p>
              5.5 Honesty obligation. You agree not to use the Services to
              misrepresent your qualifications, experience, identity, or credentials
              to any third party, including current or prospective employers. We
              accept no liability for consequences arising from inaccurate or
              misleading information you choose to submit using our tools.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            6. Subscriptions, payments, and cancellation
          </h2>
          <div className="space-y-3">
            <p>
              6.1 Free tier. We offer a free tier with limited functionality, as
              described on the Site at any given time. Features available on the free
              tier may change.
            </p>
            <p>
              6.2 Paid plans. Paid Subscriptions and one-off &quot;Kit Pass&quot;
              purchases are billed in accordance with the pricing and billing terms
              shown at checkout, in GBP unless otherwise stated, inclusive of
              applicable UK VAT where required.
            </p>
            <p>
              6.3 Recurring billing. Where you purchase a recurring Subscription, it
              will automatically renew at the end of each billing period at the
              then-current price, unless you cancel before the renewal date. We will
              give you reasonable advance notice of any price increase before it takes
              effect on a renewal.
            </p>
            <p>
              6.4 Cancellation. You may cancel a recurring Subscription at any time
              via your Account settings or by contacting{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>
              . Cancellation takes effect at the end of the current billing period; you
              will retain access until then, and we do not provide pro-rata refunds
              for the unused portion of a billing period except as set out in Section
              6.6.
            </p>
            <p>
              6.5 Right to cancel (Consumer Contracts Regulations 2013). If you are a
              consumer based in the UK, you ordinarily have a legal right to cancel a
              contract for digital services within 14 days of purchase without giving
              a reason (&quot;cooling-off period&quot;), under the Consumer Contracts
              (Information, Cancellation and Additional Charges) Regulations 2013.
              However, by requesting immediate access to a paid feature (for example,
              downloading a resume or unlocking AI tailoring) before the 14-day period
              ends, you expressly acknowledge and agree that you lose this right to
              cancel once performance of that digital content/service has begun, in
              accordance with Regulation 37 of those Regulations. We will ask for this
              acknowledgment at the point of purchase.
            </p>
            <p>
              6.6 Refunds. Outside of the statutory cooling-off period described
              above, refunds are provided at our discretion or where required by law
              (for example, under the Consumer Rights Act 2015 if the Service is not
              as described, not fit for purpose, or not of satisfactory quality). To
              request a refund, contact{" "}
              <a
                href="mailto:support@mycareerkits.com"
                className="text-text-primary hover:underline"
              >
                support@mycareerkits.com
              </a>{" "}
              with your Account details and reason for the request.
            </p>
            <p>
              6.7 Failed payments. If a payment fails, we may suspend access to paid
              features until payment is successful.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            7. User Content: ownership, licence, and your responsibilities
          </h2>
          <div className="space-y-3">
            <p>
              7.1 You own your content. You retain ownership of all User Content you
              submit (your personal details, work history, resumes, etc.).
            </p>
            <p>
              7.2 Licence to us. By submitting User Content, you grant Shenmibox Ltd a
              worldwide, non-exclusive, royalty-free licence to host, store, process,
              reproduce, and use that User Content solely for the purposes of: (a)
              operating and providing the Services to you; (b) improving and training
              our underlying systems in anonymised or aggregated form, unless you opt
              out via your Account privacy settings where such an option is available;
              and (c) complying with our legal obligations.
            </p>
            <p>
              7.3 Accuracy. You warrant that any User Content you submit is accurate,
              that you have the right to submit it, and that it does not infringe any
              third party&apos;s rights or any applicable law.
            </p>
            <p>
              7.4 Generated Content ownership. Subject to Section 5, you own the
              Generated Content produced specifically for you based on your inputs,
              for your personal use in your job search. This does not extend to our
              underlying templates, design assets, software, prompts, or models, which
              remain our property or that of our licensors (see Section 8).
            </p>
            <p>
              7.5 No resale. You may not resell, sublicense, or redistribute Generated
              Content or templates as a standalone product or service to third
              parties.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            8. Intellectual property
          </h2>
          <div className="space-y-3">
            <p>
              8.1 All rights, title, and interest in the Site, the Services, our
              software, AI models and prompts, templates, designs, trademarks
              (including &quot;MyCareerKits&quot;), logos, and all underlying
              technology are owned by or licensed to Shenmibox Ltd, and are protected
              by UK and international intellectual property laws.
            </p>
            <p>
              8.2 Nothing in these Terms transfers any intellectual property rights to
              you except the limited rights expressly granted to use the Services and
              Generated Content for your personal, non-commercial job search purposes.
            </p>
            <p>
              8.3 You must not copy, modify, reverse-engineer, decompile, scrape, or
              create derivative works from the Site, our software, or our templates,
              except where permitted by law or with our prior written consent.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            9. Data protection and privacy
          </h2>
          <div className="space-y-3">
            <p>
              9.1 We are a &quot;data controller&quot; for the purposes of UK GDPR and
              the Data Protection Act 2018 in respect of the personal data we collect
              from you, including account details, resume content, work history,
              contact details, payment information (processed via our payment
              provider), and usage data.
            </p>
            <p>
              9.2 We collect and store personal data including the contents of
              resumes, cover letters, and job application information in order to
              provide the Services, in the same manner as comparable
              career-technology platforms. Full details of what we collect, why, our
              lawful bases for processing, retention periods, your rights (including
              access, correction, deletion, restriction, portability, and objection),
              and how to exercise them are set out in our{" "}
              <a href="/privacy" className="text-text-primary hover:underline">
                Privacy Policy
              </a>
              .
            </p>
            <p>
              9.3 We use appropriate technical and organisational measures to protect
              your data, but no system is completely secure, and you acknowledge that
              you provide information at your own risk.
            </p>
            <p>
              9.4 We may share data with trusted third-party processors (for example,
              cloud hosting, payment processing, analytics, and customer support
              providers) under data processing agreements that require them to
              protect your data to a standard consistent with UK GDPR. We do not sell
              your personal data to third parties.
            </p>
            <p>
              9.5 If we transfer personal data outside the UK, we will ensure an
              appropriate transfer mechanism is in place (such as the UK International
              Data Transfer Agreement or adequacy regulations), as detailed in the
              Privacy Policy.
            </p>
            <p>
              9.6 You have the right to lodge a complaint with the UK Information
              Commissioner&apos;s Office (ICO) at ico.org.uk if you believe we have not
              handled your data appropriately, though we would appreciate the chance
              to resolve any concern directly first via{" "}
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
            10. Acceptable use
          </h2>
          <div className="space-y-3">
            <p>10.1 You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                use the Services for any unlawful purpose, or to commit fraud
                (including misrepresenting qualifications or identity to employers);
              </li>
              <li>
                upload content that is defamatory, infringing, discriminatory,
                obscene, or that violates the rights of any third party;
              </li>
              <li>
                attempt to gain unauthorised access to our systems, other
                users&apos; accounts, or data;
              </li>
              <li>
                use bots, scrapers, or automated means to access the Services beyond
                normal use, or to extract data at scale;
              </li>
              <li>
                resell, white-label, or commercially redistribute the Services
                without a separate written agreement with us;
              </li>
              <li>upload another person&apos;s personal data without their consent;</li>
              <li>
                use the Services to generate spam, mass unsolicited applications, or
                content intended to deceive automated hiring systems through
                manipulation rather than legitimate qualification matching.
              </li>
            </ul>
            <p>
              10.2 We reserve the right to investigate suspected violations and to
              suspend or terminate access where we reasonably believe a breach has
              occurred.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            11. Third-party links, job listings, and integrations
          </h2>
          <div className="space-y-3">
            <p>
              11.1 The Services may display job listings, links to third-party job
              boards, or integrate with third-party platforms (e.g. LinkedIn import).
              We do not control and are not responsible for the accuracy, legality, or
              availability of third-party content, including whether job listings are
              genuine, current, or still open.
            </p>
            <p>
              11.2 Any dealings you have with employers, recruiters, or third-party
              platforms found through the Services are solely between you and that
              third party. We are not a party to, and accept no liability arising
              from, your application process, interviews, offers, or employment
              relationships.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            12. Disclaimers
          </h2>
          <div className="space-y-3">
            <p>
              12.1 The Services are provided &quot;as is&quot; and &quot;as
              available.&quot; To the fullest extent permitted by law, we exclude all
              implied warranties, representations, and conditions, except those which
              cannot be excluded under the Consumer Rights Act 2015 (such as the
              requirement that services be performed with reasonable care and skill).
            </p>
            <p>
              12.2 We do not warrant that the Services will be uninterrupted,
              error-free, or completely secure, or that any ATS score, keyword match,
              or AI suggestion is fully accurate or will be interpreted consistently
              by every employer&apos;s actual ATS system, which we do not control.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            13. Limitation of liability
          </h2>
          <div className="space-y-3">
            <p>
              13.1 Nothing in these Terms excludes or limits our liability for: death
              or personal injury caused by our negligence; fraud or fraudulent
              misrepresentation; or any other liability that cannot be excluded or
              limited under English law.
            </p>
            <p>
              13.2 Subject to Section 13.1, our total liability to you arising out of
              or in connection with these Terms or your use of the Services, whether
              in contract, tort (including negligence), or otherwise, shall not exceed
              the greater of: (a) the total amount you paid us in the 12 months
              preceding the event giving rise to the claim; or (b) £100.
            </p>
            <p>
              13.3 Subject to Section 13.1, we shall not be liable for any indirect,
              special, or consequential loss, including loss of profits, loss of
              opportunity (including loss of a job offer or interview), or loss of
              data, arising from your use of, or inability to use, the Services.
            </p>
            <p>
              13.4 You acknowledge that decisions made by employers, recruiters, or
              hiring systems are outside our control, and we are not liable for any
              employment outcome (or lack thereof) connected to your use of the
              Services.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            14. Suspension and termination
          </h2>
          <div className="space-y-3">
            <p>
              14.1 You may close your Account at any time via your Account settings or
              by contacting us. Closing your Account does not entitle you to a refund
              except as set out in Section 6.
            </p>
            <p>
              14.2 We may suspend or terminate your access to the Services, with or
              without notice, if: (a) you breach these Terms; (b) we reasonably
              suspect fraudulent, illegal, or abusive activity; (c) required to do so
              by law or a competent authority; or (d) we discontinue the Services
              generally, in which case we will give reasonable notice where
              practicable.
            </p>
            <p>
              14.3 On termination, your right to use the Services ceases immediately.
              We may retain certain data after termination as required by law or as
              set out in our Privacy Policy, and you may request export or deletion of
              your data in accordance with Section 9.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            15. Indemnity
          </h2>
          <p>
            To the extent permitted by law, you agree to indemnify and hold harmless
            Shenmibox Ltd, its directors, employees, and agents against any claims,
            losses, liabilities, and reasonable costs (including legal fees) arising
            from: (a) your breach of these Terms; (b) your misuse of the Services; (c)
            any User Content you submit that infringes a third party&apos;s rights or
            applicable law; or (d) any misrepresentation you make to a third party
            using Generated Content.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            16. Force majeure
          </h2>
          <p>
            We shall not be liable for any failure or delay in performing our
            obligations under these Terms where such failure or delay results from
            events outside our reasonable control, including but not limited to
            internet or hosting outages, third-party AI provider failures, natural
            disasters, industrial action, or governmental action.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            17. Complaints
          </h2>
          <p>
            If you have a complaint about the Services, please contact us first at{" "}
            <a
              href="mailto:support@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              support@mycareerkits.com
            </a>{" "}
            so we can try to resolve it. We aim to respond to all complaints within a
            reasonable time. If you remain unsatisfied and you are a UK consumer, you
            may be entitled to refer certain disputes to an alternative dispute
            resolution (ADR) provider; details will be provided on request.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            18. Severability
          </h2>
          <p>
            If any provision of these Terms is found by a court or competent
            authority to be invalid, unlawful, or unenforceable, that provision will
            be deemed deleted to the minimum extent necessary, and the remaining
            provisions will continue in full force and effect.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            19. Changes to these Terms
          </h2>
          <p>
            We may revise these Terms from time to time to reflect changes in our
            Services, legal or regulatory requirements, or business practices. Where
            changes are material, we will provide reasonable notice (for example, by
            email or an in-app notice) before they take effect. Continued use of the
            Services after changes take effect constitutes acceptance of the revised
            Terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            20. Entire agreement
          </h2>
          <p>
            These Terms, together with our Privacy Policy and Cookie Policy,
            constitute the entire agreement between you and Shenmibox Ltd in relation
            to your use of the Services, and supersede any prior agreements or
            understandings, whether written or oral.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            21. Governing law and jurisdiction
          </h2>
          <div className="space-y-3">
            <p>21.1 These Terms are governed by the laws of England and Wales.</p>
            <p>
              21.2 Any dispute arising out of or in connection with these Terms or the
              Services shall be subject to the exclusive jurisdiction of the courts of
              England and Wales, save that if you are a consumer resident in Scotland
              or Northern Ireland, you may also bring proceedings in your local
              courts.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            22. Contact us
          </h2>
          <p>
            Shenmibox Ltd
            <br />
            Trading as MyCareerKits.com
            <br />
            Registered office: 61 Grasmere Avenue, London, England, SW19 3DY
            <br />
            Company number: 16664418
            <br />
            Email:{" "}
            <a
              href="mailto:support@mycareerkits.com"
              className="text-text-primary hover:underline"
            >
              support@mycareerkits.com
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}