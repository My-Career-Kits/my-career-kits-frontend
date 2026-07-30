"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import ScoreRing from "@/components/shared/ScoreRing";
import { ATS_CHECKS } from "@/lib/marketing-data";
import { scoreBullet, bandForScore } from "@/lib/marketing-utils";

function LiveScorer() {
  const [text, setText] = useState(
    "Responsible for managing a small team and helping with daily operations."
  );

  const result = useMemo(() => scoreBullet(text), [text]);
  const band = bandForScore(result.score);

  return (
    <div className="mt-6 rounded-xl border border-border bg-background/30 p-5 transition-all hover:border-accent/30 hover:shadow-[0_0_30px_rgba(0,194,255,0.06)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-tertiary">
        Try it paste one of your own bullet points
      </p>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_140px]">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-xl border border-border bg-surface p-4 text-[14px] leading-relaxed text-text-primary outline-none transition-colors focus:border-accent/50"
          placeholder="e.g. Led a 6-person support team, cutting resolution time by 34%."
        />

        <div className="flex flex-col items-center justify-center lg:items-end">
          <span className="text-[12px] font-medium text-text-tertiary">
            live score
          </span>

          <div
            className={`text-[36px] font-bold leading-none ${band.className}`}
          >
            {result.score}
          </div>

          <span
            className="mt-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
            style={{
              color: band.color,
              backgroundColor: `${band.color}15`,
            }}
          >
            {band.label}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { label: "Strong verb", pass: result.hasVerb },
          { label: "Quantified", pass: result.hasNumber },
          { label: "Right length", pass: result.goodLength },
          { label: "No passive phrasing", pass: result.noPassive },
        ].map((tag) => (
          <span
            key={tag.label}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              tag.pass
                ? "border-success/40 text-success"
                : "border-border text-text-tertiary"
            }`}
          >
            {tag.pass ? (
              <Check className="h-3 w-3" />
            ) : (
              <X
                className="h-3 w-3"
                strokeWidth={1.5}
              />
            )}
            {tag.label}
          </span>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-text-tertiary">
        A quick heuristic, not the full model the real scorer also checks
        against the job posting you&apos;re applying to.
      </p>
    </div>
  );
}

export function TheScore() {
  return (
    <section id="score" className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <SectionHeading
            title="Know your score before a recruiter does."
            description="Applicant tracking software rejects most resumes before a person reads them. This runs the same read, in seconds."
          />

          <div className="rounded-xl border border-border bg-background/30 p-6 transition-all hover:border-accent/30">
            <div className="flex justify-center">
              <ScoreRing score={94} size={140} strokeWidth={9} />
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
              {ATS_CHECKS.map((check) => (
                <motion.li
                  key={check}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4 }}
                  className="flex items-start gap-3 text-[13.5px] text-text-secondary"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                    strokeWidth={2}
                  />
                  {check}
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        <LiveScorer />
      </div>
    </section>
  );
}