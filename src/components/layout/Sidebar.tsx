"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  LayoutDashboard,
  FileText,
  Mail,
  Briefcase,
  Settings,
  Menu,
  X,
  LogOut,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Resumes", href: "/resume", icon: FileText },
  { label: "ATS Scorer", href: "/ats-scorer", icon: BarChart3 },
  { label: "Job Search", href: "/jobs", icon: Briefcase },
  { label: "Cover Letters", href: "/cover-letter", icon: Mail },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Escape closes whichever overlay is open — neither the mobile drawer nor
  // the logout modal previously had a keyboard dismiss path.
  useEffect(() => {
    if (!mobileOpen && !showLogoutModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showLogoutModal) setShowLogoutModal(false);
      else if (mobileOpen) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, showLogoutModal]);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-3.5 left-4 z-50 w-9 h-9 rounded-lg bg-surface border border-border flex items-center justify-center text-text-primary"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40 w-[260px] h-screen bg-background border-r border-border flex flex-col flex-shrink-0 transition-transform duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo — was text-lg, the only place this wordmark rendered larger
            than every other instance of it in the app (Navbar, Footer both
            use text-sm). Matched now. */}
       <div className="h-16 flex items-center px-6 border-b border-border flex-shrink-0">
            <Link href="/dashboard" className="flex items-center gap-2.5">
                <Image src="/logo.png" alt="MyCareerKits" width={32} height={32} className="rounded-full" />
                <span className="text-sm font-bold tracking-tight text-text-primary">
                MyCareerKits
                </span>
            </Link>
        </div>

        {/* Nav — active state is now a spring-animated shared-element pill
            (layoutId) that slides between items on navigation, instead of
            an instant class swap. */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "text-accent"
                    : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="absolute inset-0 rounded-lg bg-accent/10 border-l-2 border-accent"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <item.icon className="relative w-5 h-5 flex-shrink-0" />
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        {/* Divider now matches DashboardFooter's accent glow line instead
            of a plain solid border — these are the two "closing" edges of
            the app shell (sidebar bottom, page bottom) and should read as
            the same visual language. */}
        <div className="relative p-3 flex-shrink-0">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent" />
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:bg-white/[0.04] hover:text-text-primary transition-all w-full"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Logout confirmation modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowLogoutModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.15 }}
              className="fixed z-50 inset-0 flex items-center justify-center pointer-events-none px-4"
            >
              <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-sm p-6 pointer-events-auto">
                <div className="w-12 h-12 rounded-full bg-danger/10 border border-danger/20 flex items-center justify-center mx-auto mb-4">
                  <LogOut className="w-5 h-5 text-danger" />
                </div>

                <h2 className="text-base font-semibold text-text-primary text-center mb-1">
                  Sign out?
                </h2>
                <p className="text-sm text-text-secondary text-center mb-6">
                  You will be returned to the login page. Any unsaved changes will be lost.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="flex-1 px-4 py-2.5 rounded-lg border border-border text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setShowLogoutModal(false);
                      logout();
                    }}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-sm font-medium text-danger hover:bg-danger/20 transition-all"
                  >
                    Yes, sign out
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}