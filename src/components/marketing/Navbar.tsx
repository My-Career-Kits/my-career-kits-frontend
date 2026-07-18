"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Shimmer } from "@/components/shared/Shimmer";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { NAV_LINKS } from "@/lib/marketing-data";
import Image from "next/image";

function AuthAction({ compact = false }: { compact?: boolean }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Shimmer className="h-9 w-28 rounded-xl" />;

  if (isAuthenticated) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-[13px] font-bold text-black transition-all hover:bg-accent-dark"
      >
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
    );
  }

  return (
    <div className={compact ? "flex items-center gap-3" : "flex items-center gap-4"}>
      <Link href="/login" className="text-[13.5px] font-medium text-text-secondary hover:text-text-primary">
        Sign in
      </Link>
      <Link
        href="/signup"
        className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-[13px] font-bold text-black transition-all hover:bg-accent-dark"
      >
        Get started
      </Link>
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Compute the real destination for each nav link based on auth state.
  // Logged in → straight to the tool. Logged out → login, with a redirect
  // back to the tool once they sign in. While auth is still resolving,
  // default to the direct route so the link isn't briefly wrong-looking.
  const resolvedLinks = NAV_LINKS.map((item) => ({
    ...item,
    href:
      !isLoading && !isAuthenticated
        ? `/login?redirect=${encodeURIComponent(item.href)}`
        : item.href,
  }));

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all ${
        scrolled ? "border-border bg-background/94 backdrop-blur-2xl" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="group inline-flex items-center gap-2.5">
            <Image src="/logo.png" alt="MyCareerKits" width={36} height={36} className="rounded-full" />
            <span className="text-sm font-bold tracking-tight text-text-primary">MyCareerKits</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {resolvedLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13.5px] font-medium text-text-secondary hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <AuthAction />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-primary"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-border bg-background lg:hidden"
          >
            <div className="flex flex-col gap-4 px-6 py-6">
              {resolvedLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm text-text-secondary"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 border-t border-border pt-4">
                <AuthAction compact />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}