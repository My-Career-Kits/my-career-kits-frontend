import type { Metadata } from "next";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog | MyCareerKits",
  description: "Career advice and product updates from MyCareerKits.",
};

export default function BlogPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[80px] bg-accent/4 blur-[60px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-20">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">
          Blog
        </p>
        <h1 className="text-3xl font-bold text-text-primary mb-4">
          Career advice, from the team building MyCareerKits.
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-12 max-w-xl">
          Notes on resumes, ATS systems, job searching, and what we&apos;re building —
          straight from the team at Shenmibox Ltd.
        </p>

        {/* Honest empty state — no fabricated posts */}
        <div className="rounded-lg border border-border bg-surface/20 p-10 text-center">
          <div className="w-9 h-9 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-4 h-4 text-accent" />
          </div>
          <h2 className="text-base font-semibold text-text-primary mb-2">
            No posts published yet
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto mb-6">
            We&apos;re working on our first articles. Check back soon, or reach out if
            there&apos;s something specific you&apos;d like us to cover.
          </p>
          <a
            href="mailto:hello@mycareerkits.com?subject=Blog%20topic%20suggestion"
            className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/15 transition-colors"
          >
            Suggest a topic
          </a>
        </div>
      </div>
    </div>
  );
}