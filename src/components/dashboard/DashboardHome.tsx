"use client";
import Link from "next/link";
import { FileText, Mail, BarChart2, TrendingUp, Plus, Search, ArrowRight } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import RecentActivity from "@/components/dashboard/RecentActivity";
import { useResumeList } from "@/hooks/useResumeList";
import { useCoverLetterList } from "@/hooks/useCoverLetterList";
import { useResumeAtsScoreList } from "@/hooks/useAtsScoreResume";
import { useCoverLetterAtsScoreList } from "@/hooks/useAtsScoreCoverLetter";

// Averaging over the most recent 50 ATS scores fetched client-side.
// Swap for a backend "avg_score" field/endpoint if one becomes available —
// more accurate and cheaper than pulling up to 50 records just to average them.
const AVG_SAMPLE_SIZE = 50;

function average(scores: number[]) {
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

export default function DashboardHome() {
  const { data: resumes } = useResumeList();
  const { data: coverLetters } = useCoverLetterList();

  const { data: resumeScoreData } = useResumeAtsScoreList(1, AVG_SAMPLE_SIZE);
  const { data: clScoreData } = useCoverLetterAtsScoreList(1, AVG_SAMPLE_SIZE);

  const resumeScores = resumeScoreData?.results ?? [];
  const clScores = clScoreData?.results ?? [];

  const avgResumeScore = average(resumeScores.map((s) => s.score));
  const avgCLScore = average(clScores.map((s) => s.score));

  const totalResumeScans = resumeScoreData?.pagination.total_results ?? 0;
  const totalCLScans = clScoreData?.pagination.total_results ?? 0;

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">Dashboard</h1>
        <p className="text-text-secondary">Welcome back! Here&apos;s an overview of your career toolkit.</p>
      </div>

      {/* Stats — 4 cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={FileText} title="Total Resumes" value={resumes?.length ?? 0} href="/resume" />
        <StatsCard icon={Mail} title="Cover Letters" value={coverLetters?.length ?? 0} href="/cover-letter" />
        <StatsCard
          icon={BarChart2}
          title="Avg Resume ATS"
          value={avgResumeScore !== null ? `${avgResumeScore}/100` : "—"}
          trend={totalResumeScans ? `${totalResumeScans} scan${totalResumeScans !== 1 ? "s" : ""}` : "No analyses yet"}
          trendUp={totalResumeScans > 0}
          href="/ats-scorer/resume"
        />
        <StatsCard
          icon={TrendingUp}
          title="Avg Cover Letter ATS"
          value={avgCLScore !== null ? `${avgCLScore}/100` : "—"}
          trend={totalCLScans ? `${totalCLScans} scan${totalCLScans !== 1 ? "s" : ""}` : "No analyses yet"}
          trendUp={totalCLScans > 0}
          href="/ats-scorer/cover-letter"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: "/resume/generate", icon: FileText, label: "Generate Resume", desc: "AI-powered resume builder" },
            { href: "/cover-letter/generate", icon: Mail, label: "Write Cover Letter", desc: "Tailored to job descriptions" },
            { href: "/jobs", icon: Search, label: "Search Jobs", desc: "Find opportunities near you" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-4 p-5 rounded-xl border border-border bg-surface hover:border-accent/50 hover:shadow-[0_0_30px_rgba(0,194,255,0.08)] transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
                <action.icon className="w-5 h-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-text-primary text-sm">{action.label}</p>
                <p className="text-xs text-text-secondary">{action.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h5 className="font-semibold text-text-primary">Recent Resumes</h5>
            <Link href="/resume" className="text-xs text-accent hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <RecentActivity
            items={
              resumes?.slice(0, 3).map((r) => ({
                id: r.uuid,
                type: "resume" as const,
                title: r.title,
                date: r.updated_at,
                href: `/resume/${r.uuid}`,
              })) ?? []
            }
          />
          {!resumes?.length && (
            <Link href="/resume/generate" className="mt-3 flex items-center gap-2 text-sm text-accent hover:underline">
              <Plus className="w-4 h-4" /> Generate your first resume
            </Link>
          )}
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h5 className="font-semibold text-text-primary">Recent Cover Letters</h5>
            <Link href="/cover-letter" className="text-xs text-accent hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <RecentActivity
            items={
              coverLetters?.slice(0, 3).map((cl) => ({
                id: cl.uuid,
                type: "cover-letter" as const,
                title: cl.title,
                date: cl.updated_at,
                href: `/cover-letter/${cl.uuid}`,
              })) ?? []
            }
          />
          {!coverLetters?.length && (
            <Link href="/cover-letter/generate" className="mt-3 flex items-center gap-2 text-sm text-accent hover:underline">
              <Plus className="w-4 h-4" /> Write your first cover letter
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}