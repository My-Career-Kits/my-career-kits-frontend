export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-text-primary mb-4">Contact Us</h1>
      <p className="text-text-secondary text-sm mb-10">
        We&apos;d love to hear from you. Reach out and we&apos;ll get back to you as soon
        as possible.
      </p>

      <div className="grid gap-6 sm:grid-cols-3 mb-10">
        <div>
          <h2 className="text-sm font-semibold text-text-primary mb-1">
            General Enquiries
          </h2>
          <a
            href="mailto:hello@mycareerkits.com"
            className="text-sm text-text-secondary hover:underline"
          >
            hello@mycareerkits.com
          </a>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-text-primary mb-1">Support</h2>
          <a
            href="mailto:support@mycareerkits.com"
            className="text-sm text-text-secondary hover:underline"
          >
            support@mycareerkits.com
          </a>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-text-primary mb-1">Press</h2>
          <a
            href="mailto:press@mycareerkits.com"
            className="text-sm text-text-secondary hover:underline"
          >
            press@mycareerkits.com
          </a>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-text-primary mb-1">
          Registered Address
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          Shenmibox Ltd
          <br />
          61 Grasmere Avenue, London, England, SW19 3DY
          <br />
          Company No: 16664418
        </p>
      </div>
    </div>
  );
}