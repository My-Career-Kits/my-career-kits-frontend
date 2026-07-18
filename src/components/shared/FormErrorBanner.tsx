"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

interface FormErrorBannerProps {
  message: string;
}

export default function FormErrorBanner({ message }: FormErrorBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4 p-3 rounded-lg border text-sm font-medium flex items-center gap-2"
      style={{
        backgroundColor: "color-mix(in srgb, var(--danger) 10%, transparent)",
        borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
        color: "var(--danger)",
      }}
    >
      <AlertTriangle className="w-4 h-4 shrink-0" />
      {message}
    </motion.div>
  );
}