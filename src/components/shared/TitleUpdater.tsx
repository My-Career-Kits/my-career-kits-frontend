"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function resolveTitle(pathname: string): string {
  // Marketing homepage
  if (pathname === "/") {
    return "MyCareerKits | Everything You Need To Land The Job";
  }

  // Dashboard
  if (pathname === "/dashboard") {
    return "Dashboard | MyCareerKits";
  }

  // Resume section
  if (pathname === "/resume") {
    return "Resume Builder | MyCareerKits";
  }

  if (pathname.startsWith("/resume/new")) {
    return "Create New Resume | MyCareerKits";
  }

  if (pathname.startsWith("/resume/upload")) {
    return "Upload Resume | MyCareerKits";
  }

  if (pathname.match(/^\/resume\/[^/]+$/)) {
    return "Resume Editor | MyCareerKits";
  }

  if (pathname.startsWith("/resume/") && pathname.includes("/scan")) {
    return "Resume ATS Scan | MyCareerKits";
  }


  // Cover letter section
  if (pathname === "/cover-letter") {
    return "Cover Letter Builder | MyCareerKits";
  }

  if (pathname.startsWith("/cover-letter/new")) {
    return "Create Cover Letter | MyCareerKits";
  }

  if (pathname.startsWith("/cover-letter/generate")) {
    return "Generate Cover Letter | MyCareerKits";
  }

  if (pathname.startsWith("/cover-letter/upload")) {
    return "Upload Cover Letter | MyCareerKits";
  }

  if (pathname.match(/^\/cover-letter\/[^/]+$/)) {
    return "Cover Letter Editor | MyCareerKits";
  }

  if (pathname.includes("/cover-letter/scan")) {
    return "Cover Letter ATS Scan | MyCareerKits";
  }


  // ATS Scorer
  if (pathname === "/ats-scorer") {
    return "ATS Resume Scorer | MyCareerKits";
  }

  if (pathname.startsWith("/ats-scorer/resume")) {
    return "Resume ATS Score | MyCareerKits";
  }

  if (pathname.startsWith("/ats-scorer/cover-letter")) {
    return "Cover Letter ATS Score | MyCareerKits";
  }


  // Jobs
  if (pathname === "/jobs") {
    return "Job Search | MyCareerKits";
  }


  // Settings
  if (pathname === "/settings") {
    return "Account Settings | MyCareerKits";
  }


  // Authentication
  if (pathname === "/login") {
    return "Sign In | MyCareerKits";
  }

  if (pathname === "/signup") {
    return "Create Account | MyCareerKits";
  }

  if (pathname === "/forgot-password") {
    return "Forgot Password | MyCareerKits";
  }

  if (pathname.startsWith("/reset-password")) {
    return "Reset Password | MyCareerKits";
  }


  // Marketing pages
  if (pathname.startsWith("/about")) {
    return "About | MyCareerKits";
  }

  if (pathname.startsWith("/blog")) {
    return "Blog | MyCareerKits";
  }

  if (pathname.startsWith("/careers")) {
    return "Careers | MyCareerKits";
  }

  if (pathname.startsWith("/contact")) {
    return "Contact | MyCareerKits";
  }

  if (pathname.startsWith("/privacy")) {
    return "Privacy Policy | MyCareerKits";
  }

  if (pathname.startsWith("/terms")) {
    return "Terms of Service | MyCareerKits";
  }


  return "MyCareerKits";
}


export default function TitleUpdater() {
  const pathname = usePathname();

  useEffect(() => {
    document.title = resolveTitle(pathname);
  }, [pathname]);

  return null;
}