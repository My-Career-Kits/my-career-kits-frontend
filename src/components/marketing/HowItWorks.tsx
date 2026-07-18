"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { SectionHeading } from "./SectionHeading";

function TrajectoryFigure() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-100px" });
  const points: [number, number][] = [
    [0, 150], [80, 140], [160, 146], [240, 104], [320, 110], [400, 58], [480, 64], [560, 20],
  ];
  const path = points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  const pathLen = 900;

  return (
    <div ref={wrapRef} className="rounded-xl border border-border bg-surface p-5">
      <svg viewBox="0 0 560 170" className="w-full overflow-visible">
        <line x1="0" y1="150" x2="560" y2="150" stroke="var(--border)" strokeWidth="1" />
        <motion.path
          d={path}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeDasharray={pathLen}
          initial={{ strokeDashoffset: pathLen }}
          animate={{ strokeDashoffset: inView ? 0 : pathLen }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        />
        {points.map(([x, y], i) =>
          i === points.length - 1 ? (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r="5"
              fill="var(--success)"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 1, type: "spring", stiffness: 200, damping: 12 }}
            />
          ) : null
        )}
      </svg>
      <div className="mt-4 flex justify-between border-t border-border pt-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-text-tertiary">
        <span>First draft</span>
        <span>Tailored</span>
        <span>Scored</span>
        <span>Offer</span>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 py-16 lg:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <SectionHeading
          title="Every pass moves the line up."
          description="A rewritten bullet, a tailored letter, a fixed keyword gap — each compounds into a resume that converts. This is the same curve across resumes built here."
        />
        <TrajectoryFigure />
      </div>
    </section>
  );
}
