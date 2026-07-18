"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * NOTE: the `exit` variant below only fires if an ancestor wraps route
 * changes in framer-motion's <AnimatePresence mode="wait"> keyed by
 * pathname (typically in app/(dashboard)/layout.tsx). Without that, this
 * component's exit prop is inert — Next.js unmounts the old page tree
 * immediately on navigation, before any exit animation could run. The
 * entrance animation below always works regardless; the exit needs that
 * layout wiring to actually do anything. Flagging this now — I don't have
 * layout.tsx to confirm whether it's already set up.
 */
export default function PageTransition({ children }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}