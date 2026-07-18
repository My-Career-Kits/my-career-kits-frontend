import type { Metadata } from "next";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers | MyCareerKits",
  description: "Careers at MyCareerKits, built by Shenmibox Ltd.",
};

export default function CareersPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Top glow — matches Footer's accent aesthetic */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[80px] bg-accent/4 blur-[60px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-20">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">
          Careers
        </p>
        <h1 className="text-3xl font-bold text-text-primary mb-4">
          We&apos;re building the team as we build the product.
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-12 max-w-xl">
          MyCareerKits is built by Shenmibox Ltd, a technology company founded in
          2025. We&apos;re a new company, but we move with purpose — backed by a team
          committed to innovation, quality, and putting people first.
        </p>

        {/* Empty state — no open roles */}
        <div className="rounded-lg border border-border bg-surface/20 p-10 text-center">
          <h2 className="text-base font-semibold text-text-primary mb-2">
            No open roles right now
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto mb-6">
            We&apos;re a small team and we hire deliberately. When a role opens,
            it&apos;ll be listed here first. If you think you&apos;d be a strong fit
            for where we&apos;re headed, we&apos;d still like to hear from you.
          </p>
          <a
            href="mailto:hello@mycareerkits.com?subject=Speculative%20application"
            className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/15 transition-colors"
          >
            <Mail className="w-4 h-4" />
            Send us your CV
          </a>
        </div>
      </div>
    </div>
  );
}