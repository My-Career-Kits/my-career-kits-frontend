"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, X } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
}

/**
 * Portals to document.body rather than rendering in place.
 *
 * Framer Motion applies an inline `transform` to any element it animates —
 * even at rest, `y: 0` leaves `transform: translateY(0px)` on the DOM node,
 * not `transform: none`. Any ancestor with a transform becomes a new
 * containing block for `position: fixed` descendants, silently turning
 * "fixed to the viewport" into "fixed to that ancestor's box" instead. This
 * modal is called from inside PageTransition (a motion.div) on every page
 * that uses it — list pages via ResumeCard/CoverLetterCard, both detail
 * pages — meaning the backdrop has likely never actually covered the full
 * viewport. Portalling to document.body sidesteps the problem entirely,
 * regardless of what animates between this component and the page root.
 */
export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description = "This action cannot be undone.",
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && onClose()}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-danger/10 border border-danger/20 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-danger" />
                </div>
                <h3 className="text-base font-semibold text-text-primary">Delete {title}</h3>
              </div>
              <button
                onClick={onClose}
                disabled={isDeleting}
                className="text-text-tertiary hover:text-text-secondary transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-text-secondary mb-6">{description}</p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={onClose}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm disabled:opacity-40 disabled:pointer-events-none"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg bg-danger/10 border border-danger/30 text-danger hover:bg-danger/20 transition-all text-sm disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}