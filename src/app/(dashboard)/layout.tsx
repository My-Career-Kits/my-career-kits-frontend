"use client";

import { cloneElement, isValidElement } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import DashboardFooter from "@/components/layout/DashboardFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Every page wraps its content in <PageTransition>, whose root is a
  // motion.div with initial/animate/exit. AnimatePresence can only animate
  // an exit for a *keyed direct child* it's tracking — without a key tied
  // to the route, and without owning the child directly, the exit variant
  // was previously unreachable: React just unmounted the old page tree the
  // instant navigation happened. Cloning the key onto `children` (which
  // *is* that PageTransition motion.div, not a wrapper around it) is what
  // makes AnimatePresence actually see it as "this specific page, now
  // being removed" instead of an anonymous subtree.
  const routedChildren = isValidElement(children)
    ? cloneElement(children, { key: pathname })
    : children;

  return (
    <ProtectedRoute>
      <div className="h-screen bg-background flex overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <Topbar />
          <main className="flex-1 flex flex-col min-h-0 overflow-y-auto">
            <div className="flex-1 p-6">
              <AnimatePresence mode="wait">{routedChildren}</AnimatePresence>
            </div>
            <DashboardFooter />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}