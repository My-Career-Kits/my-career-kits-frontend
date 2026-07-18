"use client";

import Link from "next/link";

export default function DashboardFooter() {
  return (
    // shrink-0 is the actual fix: without it, this footer had no protection
    // from Flexbox's shrink algorithm. Its sibling (the flex-1 content area)
    // has flex-basis:0%, which gives it zero weight in shrink distribution —
    // so whenever content overflowed, 100% of the required shrinkage landed
    // on this footer instead, crushing it toward 0px height. Sidebar and
    // Topbar were already protected with shrink-0; this was the one flex
    // child in the chain missing it.
    <footer className="relative border-t border-border mt-8 overflow-hidden shrink-0">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent" />

      <div className="px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-text-tertiary">
          © {new Date().getFullYear()} MyCareerKits. A product of Shenmibox Ltd.
        </p>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            className="text-xs text-text-tertiary hover:text-accent transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-xs text-text-tertiary hover:text-accent transition-colors"
          >
            Terms of Service
          </Link>
          <Link
            href="/cookies"
            className="text-xs text-text-tertiary hover:text-accent transition-colors"
          >
            Cookie Policy
          </Link>
          <Link
            href="/contact"
            className="text-xs text-text-tertiary hover:text-accent transition-colors"
          >
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}