"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { User } from "lucide-react";

export default function Topbar() {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-border bg-background flex items-center justify-end pl-16 pr-6 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-shrink-0">
        <ThemeToggle />
        <div className="w-px h-6 bg-border" />
        {/* Previously a static display block — this info sits in an
            interactive header with zero action on click, while the same
            data (as "Settings") is a real nav target in Sidebar. Making it
            a link closes that gap. */}
        <motion.div whileTap={{ scale: 0.97 }}>
          <Link
            href="/settings"
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 -mx-2 -my-1.5 transition-colors hover:bg-white/[0.04]"
          >
            <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
              <User className="w-4 h-4 text-accent" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-text-primary">
                {user?.name || user?.email || "User"}
              </p>
              <p className="text-xs text-text-secondary">{user?.email}</p>
            </div>
          </Link>
        </motion.div>
      </div>
    </header>
  );
}