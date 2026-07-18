"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border p-4 flex items-start gap-3"
      style={{
        backgroundColor: "color-mix(in srgb, var(--danger) 10%, transparent)",
        borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
      }}
    >
      <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-medium" style={{ color: "var(--danger)" }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 text-sm transition-colors shrink-0 hover:opacity-80"
          style={{ color: "var(--danger)" }}
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      )}
    </motion.div>
  );
}
