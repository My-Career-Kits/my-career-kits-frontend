"use client";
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

export default function Home() {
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