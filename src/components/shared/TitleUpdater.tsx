"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/resume": "Resumes",
  "/resume/generate": "Generate Resume",
  "/resume/upload": "Upload Resume",
  "/cover-letter": "Cover Letters",
  "/cover-letter/generate": "Generate Cover Letter",
  "/cover-letter/upload": "Upload Cover Letter",
  "/ats-scorer": "ATS Scorer",
  "/jobs": "Job Search",
  "/settings": "Settings",
  "/login": "Sign In",
  "/signup": "Sign Up",
  "/forgot-password": "Forgot Password",
};

function resolveTitle(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith("/ats-scorer/resume")) return "Resume ATS Score";
  if (pathname.startsWith("/ats-scorer/cover-letter")) return "Cover Letter ATS Score";
  if (pathname.startsWith("/resume/")) return "Resume Details";
  if (pathname.startsWith("/cover-letter/") && pathname.endsWith("/analysis")) return "Cover Letter Analysis";
  if (pathname.startsWith("/cover-letter/")) return "Cover Letter Details";
  if (pathname.startsWith("/reset-password")) return "Reset Password";
  return "MyCareerKits";
}

export default function TitleUpdater() {
  const pathname = usePathname();

  useEffect(() => {
    document.title = `${resolveTitle(pathname)} | MyCareerKits`;
  }, [pathname]);

  return null;
}