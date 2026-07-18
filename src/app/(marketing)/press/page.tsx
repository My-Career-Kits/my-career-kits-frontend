import type { Metadata } from "next";
import { Mail, Image as ImageIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Press | MyCareerKits",
  description: "Press and media resources for MyCareerKits, built by Shenmibox Ltd.",
};

export default function PressPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[80px] bg-accent/4 blur-[60px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-20">
        <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-3">
          Press
        </p>
        <h1 className="text-3xl font-bold text-text-primary mb-4">
          Press &amp; Media
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-12 max-w-xl">
          MyCareerKits is built by Shenmibox Ltd, a technology company founded in
          2025 with one clear mission: to make career success accessible to everyone
          through the power of AI.
        </p>

        <div className="grid gap-6 sm:grid-cols-2 mb-12">
          <div className="rounded-lg border border-border bg-surface/20 p-6">
            <div className="w-9 h-9 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center mb-4">
              <Mail className="w-4 h-4 text-accent" />
            </div>
            <h2 className="text-sm font-semibold text-text-primary mb-1">
              Media enquiries
            </h2>
            <p className="text-sm text-text-secondary mb-3">
              For interviews, comment, or story enquiries, reach our press team
              directly.
            </p>
            <a
              href="mailto:press@mycareerkits.com"
              className="text-sm text-accent hover:underline"
            >
              press@mycareerkits.com
            </a>
          </div>

          <div className="rounded-lg border border-border bg-surface/20 p-6">
            <div className="w-9 h-9 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center mb-4">
              <ImageIcon className="w-4 h-4 text-accent" />
            </div>
            <h2 className="text-sm font-semibold text-text-primary mb-1">
              Brand assets
            </h2>
            <p className="text-sm text-text-secondary mb-3">
              Need our logo or brand assets for a story? Email us and we&apos;ll send
              over a press kit.
            </p>
            <a
              href="mailto:press@mycareerkits.com?subject=Brand%20assets%20request"
              className="text-sm text-accent hover:underline"
            >
              Request assets
            </a>
          </div>
        </div>

        {/* Honest empty state — no fabricated coverage */}
        <div>
          <h2 className="text-xs font-semibold text-text-primary mb-4 uppercase tracking-widest">
            In the news
          </h2>
          <div className="rounded-lg border border-border bg-surface/20 p-10 text-center">
            <p className="text-sm text-text-secondary">
              No press coverage yet — check back soon.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}