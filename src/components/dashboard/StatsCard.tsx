"use client";
import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  href?: string;
}

export default function StatsCard({ title, value, icon: Icon, trend, trendUp, href }: StatsCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-[var(--accent-bg)] border border-[var(--accent-border)] flex items-center justify-center">
          <Icon className="w-5 h-5 text-accent" />
        </div>
        {trend && (
          <span
            className={`text-sm font-medium px-2.5 py-1 rounded-full ${
              trendUp
                ? "bg-[var(--success-bg)] text-success"
                : "bg-text-tertiary/10 text-text-tertiary"
            }`}
          >
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-text-primary mb-1">{value}</p>
      <p className="text-base text-text-secondary">{title}</p>
    </>
  );

  const className =
    "rounded-xl border border-border bg-surface p-5 hover:border-border-bright transition-all duration-200" +
    (href ? " block cursor-pointer hover:shadow-[0_0_30px_rgba(0,194,255,0.08)]" : "");

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}