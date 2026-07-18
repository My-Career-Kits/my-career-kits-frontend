"use client";

import { useAuth } from "@/hooks/useAuth";
import { Hero } from "@/components/marketing/Hero";
import { Toolkit } from "@/components/marketing/Toolkit";
import { ParsingFailures } from "@/components/marketing/ParsingFailures";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { TheScore } from "@/components/marketing/TheScore";
import { Compare } from "@/components/marketing/Compare";
import { FieldNotes } from "@/components/marketing/FieldNotes";
import { TheLedger } from "@/components/marketing/TheLedger";
import { FAQ } from "@/components/marketing/FAQ";
import { Closing } from "@/components/marketing/Closing";
import DashboardHome from "@/components/dashboard/DashboardHome";

export default function Home() {
  const { isAuthenticated, isLoading, isError } = useAuth();

  // /me/ check in flight — render nothing but a spinner so a logged-in
  // user never sees a flash of marketing content first.
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Confirmed session -> render dashboard content in place. URL stays "/".
  if (isAuthenticated && !isError) {
    return <DashboardHome />;
  }

  // Not authenticated (or /me/ errored) -> marketing landing page.
  return (
    <>
      <Hero />
      <Toolkit />
      <ParsingFailures />
      <HowItWorks />
      <TheScore />
      <Compare />
      <FieldNotes />
      <TheLedger />
      <FAQ />
      <Closing />
    </>
  );
}