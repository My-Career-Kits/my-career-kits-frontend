"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTypewriter } from "@/hooks/useTypewriter";
import { Shimmer } from "@/components/shared/Shimmer";
import { ROLE_TITLES, EXAMPLE_BULLETS } from "@/lib/marketing-data";
import { scoreBullet, bandForScore } from "@/lib/marketing-utils";

function PrimaryCTA({ href, children }: { href: string; children: ReactNode }) {
  return (
    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 100, damping: 15 }}>
      <Link
        href={href}
        className="inline-flex items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-[14.5px] font-bold text-black transition-all hover:bg-accent-dark"
      >
        {children}
      </Link>
    </motion.div>
  );
}

function LiveGenerationExhibit() {
  const line = useTypewriter(EXAMPLE_BULLETS, 38, 2000, 16);
  const revealed = line.trim().length > 6;
  const result = scoreBullet(line);
  const band = bandForScore(revealed ? result.score : 0);

  const tags = [
    { label: "Strong verb", pass: revealed && result.hasVerb },
    { label: "Quantified", pass: revealed && result.hasNumber },
    { label: "Right length", pass: revealed && result.goodLength },
    { label: "No passive phrasing", pass: revealed && result.noPassive },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border border-border bg-surface"
    >
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-border-bright" />
        <span className="h-2.5 w-2.5 rounded-full bg-border-bright" />
        <span className="h-2.5 w-2.5 rounded-full bg-border-bright" />
        <span className="ml-3 truncate text-[11px] text-text-tertiary">mycareerkits.com/resume/generate</span>
      </div>

      <div className="p-5">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-text-tertiary">
          Writing your next bullet
        </span>

        <p className="mt-3 min-h-[52px] text-[16px] leading-relaxed text-text-primary">
          {line}
          <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-accent align-middle" />
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag.label}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors duration-300 ${
                  tag.pass ? "border-success/40 text-success" : "border-border text-text-tertiary"
                }`}
              >
                {tag.pass ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" strokeWidth={1.5} />}
                {tag.label}
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1.5 pl-3">
            <span className="text-[12px] text-text-tertiary">score</span>
            <span className={`text-[20px] font-bold leading-none ${band.className}`}>
              {revealed ? result.score : "—"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const { isAuthenticated, isLoading } = useAuth();
  const role = useTypewriter(ROLE_TITLES);

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px]"
        style={{ background: "radial-gradient(60% 60% at 20% 0%, var(--accent-glow), transparent 70%)" }}
      />
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-text-tertiary">
            Resume · Cover letter · ATS check · Job search
          </p>

          <h1 className="mt-5 text-[clamp(2.2rem,4.4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-text-primary">
            Most resumes are rejected by <span className="text-accent">software</span>, not people.
          </h1>

          <div className="mt-5 flex items-center text-[16px] text-text-secondary">
            <span>Written for&nbsp;</span>
            <span className="font-semibold text-text-primary">{role}</span>
            <span className="ml-0.5 inline-block h-5 w-[2px] animate-pulse bg-accent" />
          </div>

          <p className="mt-6 max-w-lg text-[15.5px] leading-relaxed text-text-secondary">
            MyCareerKits reads your resume the way an applicant tracking system does,
            marks what&apos;s costing you interviews, and rewrites it — then does the same
            for your cover letter and your job search.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            {isLoading ? (
              <Shimmer className="h-12 w-40 rounded-xl" />
            ) : (
              <PrimaryCTA href={isAuthenticated ? "/dashboard" : "/signup"}>
                {isAuthenticated ? "Open dashboard" : "Start free"}
                <ArrowUpRight className="h-4 w-4" />
              </PrimaryCTA>
            )}
            <a href="#toolkit" className="text-[13.5px] font-medium text-text-secondary underline-offset-4 hover:underline">
              See the toolkit
            </a>
          </div>
        </div>

        <LiveGenerationExhibit />
      </div>
    </section>
  );
}
