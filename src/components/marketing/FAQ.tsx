"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { FAQS } from "@/lib/marketing-data";

function FAQRow({ q, a, isOpen, onClick }: { q: string; a: string; isOpen: boolean; onClick: () => void }) {
  return (
    <div className="border-b border-border py-4">
      <button onClick={onClick} className="flex w-full items-center justify-between gap-4 text-left">
        <span className="text-[14.5px] font-semibold text-text-primary">{q}</span>
        {isOpen ? <Minus className="h-4 w-4 shrink-0 text-text-tertiary" /> : <Plus className="h-4 w-4 shrink-0 text-text-tertiary" />}
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pt-3 text-[13.5px] leading-relaxed text-text-secondary">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section id="faq" className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-3xl">
        <SectionHeading title="Notes." />
        <div className="mt-8">
          {FAQS.map((faq, i) => (
            <FAQRow key={faq.q} q={faq.q} a={faq.a} isOpen={openIndex === i} onClick={() => setOpenIndex(openIndex === i ? null : i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
