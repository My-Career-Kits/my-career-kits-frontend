"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { PARSE_FAILURES } from "@/lib/marketing-data";

function ParserExtractPreview() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-text-tertiary">What you see</span>
      <div className="mt-4 grid grid-cols-[1fr_1.6fr] gap-4">
        <div className="space-y-2.5 border-r border-border pr-4">
          <div className="h-2 w-[70%] rounded-sm bg-text-tertiary/60" />
          <div className="h-2 w-[85%] rounded-sm bg-border-bright" />
          <div className="mt-4 h-2 w-[60%] rounded-sm bg-text-tertiary/60" />
          <div className="h-2 w-[75%] rounded-sm bg-border-bright" />
        </div>
        <div className="space-y-2.5">
          <div className="h-2.5 w-[55%] rounded-sm bg-text-tertiary/60" />
          <div className="h-2 w-full rounded-sm bg-border-bright" />
          <div className="h-2 w-[90%] rounded-sm bg-border-bright" />
          <div className="mt-4 h-2.5 w-[45%] rounded-sm bg-text-tertiary/60" />
          <div className="h-2 w-[95%] rounded-sm bg-border-bright" />
        </div>
      </div>
      <p className="mt-4 text-[11.5px] text-text-tertiary">A clean two-column layout — skills sidebar, experience on the right.</p>
    </div>
  );
}

function ParserExtractRaw() {
  return (
    <div className="rounded-xl border border-danger/40 bg-surface p-5">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-danger">What the parser extracts</span>
      <p className="mt-4 font-mono text-[12.5px] leading-relaxed text-text-secondary">
        Jordan Alvarez Skills React Senior Engineer, TechCorp Node.js 2021—Present AWS
        Built and led migration Leadership Reduced latency by 40% Communication Python
        Managed a team of Docker cross-functional projects
      </p>
      <p className="mt-4 text-[11.5px] text-danger">
        Sidebar and body text interleaved, out of order — the words survive, the structure doesn&apos;t.
      </p>
    </div>
  );
}

export function ParsingFailures() {
  return (
    <section className="bg-surface/40 px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          title="A good-looking resume can still fail silently."
          description="Formatting that reads well to a person can scramble completely when a parser reads it first — with no error, no warning, and no way to know it happened."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ParserExtractPreview />
          <ParserExtractRaw />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border pt-6 sm:grid-cols-2">
          {PARSE_FAILURES.map((item) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35 }}
              className="flex items-start gap-2.5 text-[13px] text-text-secondary"
            >
              <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" strokeWidth={2} />
              {item}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
