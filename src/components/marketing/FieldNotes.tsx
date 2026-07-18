"use client";
import { motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";
import { FIELD_NOTES } from "@/lib/marketing-data";

export function FieldNotes() {
  return (
    <section className="bg-surface/40 px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          title="Specific problems, not testimonial filler."
          description="The failure modes we see most — broken parsing, generic letters, missed keywords — and what changed once they were fixed."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {FIELD_NOTES.map((note, i) => (
            <motion.div
              key={note.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <p className="text-[13.5px] leading-relaxed text-text-primary">&quot;{note.quote}&quot;</p>
              <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-[11px] font-bold text-accent">
                  {note.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-text-primary">{note.name}</p>
                  <p className="text-[11px] text-text-tertiary">{note.detail}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
