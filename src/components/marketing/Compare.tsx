"use client";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { COMPARISON_ROWS } from "@/lib/marketing-data";

export function Compare() {
  return (
    <section className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          title="A template gives you a shape. This gives you a score."
          description="Most resume tools stop at formatting. The difference shows up in what happens after you hit submit."
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mt-10 overflow-hidden rounded-xl border border-border"
        >
          <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 bg-surface px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-tertiary">
            <span />
            <span className="w-28 text-center">Generic template</span>
            <span className="w-28 text-center text-accent">MyCareerKits</span>
          </div>
          {COMPARISON_ROWS.map((row, i) => (
            <div
              key={row.point}
              className={`grid grid-cols-[1fr_auto_auto] items-center gap-4 border-t border-border px-6 py-3.5 ${
                i % 2 === 0 ? "bg-surface/60" : "bg-transparent"
              }`}
            >
              <span className="text-[13px] text-text-secondary">{row.point}</span>
              <span className="flex w-28 justify-center">
                {row.template ? <Check className="h-4 w-4 text-text-tertiary" /> : <X className="h-4 w-4 text-text-tertiary" strokeWidth={1.5} />}
              </span>
              <span className="flex w-28 justify-center">
                {row.mck ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-text-tertiary" strokeWidth={1.5} />}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
