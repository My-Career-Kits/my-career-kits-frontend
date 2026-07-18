"use client";
import { FileText, BarChart2, ArrowUpRight, Clock } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import StatsCard from "@/components/dashboard/StatsCard";

export function TheLedger() {
  return (
    <section className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title="By the numbers." />
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatsCard icon={FileText} title="Resumes built" value="480,000+" />
          <StatsCard icon={BarChart2} title="Interview rate lift" value="3×" trend="vs. unscored resumes" trendUp />
          <StatsCard icon={ArrowUpRight} title="Avg. score gain" value="+34 pts" trend="after one revision pass" trendUp />
          <StatsCard icon={Clock} title="Saved per search" value="9 hrs" />
        </div>
      </div>
    </section>
  );
}
