"use client";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import { Shimmer } from "@/components/shared/Shimmer";
import { SectionHeading } from "./SectionHeading";
import { SERVICES, type Service } from "@/lib/marketing-data";

function ToolCard({ service }: { service: Service }) {
  const { isAuthenticated, isLoading } = useAuth();
  const goTo = useProtectedRoute();

  return (
    <motion.button
      onClick={() => goTo(service.route)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 text-left transition-all hover:border-accent/50 hover:shadow-[0_0_30px_rgba(0,194,255,0.08)]"
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 transition-colors group-hover:bg-accent/20">
            {service.icon}
          </div>
          <span className="text-[11px] text-text-tertiary">{service.index}</span>
        </div>
        <h3 className="mt-4 text-[16px] font-semibold text-text-primary">{service.title}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-text-secondary">{service.description}</p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-3.5">
        <span className="text-[11.5px] text-text-tertiary">{service.metric}</span>
        <span className="flex items-center gap-1 text-[12.5px] font-semibold text-accent">
          {isLoading ? <Shimmer className="h-4 w-12 rounded" /> : isAuthenticated ? "Open" : "Try free"}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </motion.button>
  );
}

export function Toolkit() {
  return (
    <section id="toolkit" className="px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          title="Four tools. One continuous pass."
          description="Each works standalone, or together — from a blank page to a submitted application."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <ToolCard key={service.index} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
