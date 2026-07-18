"use client";
import { motion } from "framer-motion";

export function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-2xl"
    >
      <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] font-bold leading-[1.15] tracking-tight text-text-primary">
        {title}
      </h2>
      {description ? <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">{description}</p> : null}
    </motion.div>
  );
}
