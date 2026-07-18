"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface ResumeRawTextEditFormProps {
  rawText: string;
  onSave: (rawText: string) => void;
  onCancel: () => void;
}

/**
 * Editor for UPLOADED resumes. These have no structured `content` (no
 * personal_info, no experience[], etc.) — only the flat extracted
 * `raw_text` — so there's nothing to put in the field-based ResumeEditForm.
 * This gives the person a plain textarea instead, which is honest about
 * what's actually editable.
 *
 * Use this whenever resume.source === "uploaded"; use ResumeEditForm
 * otherwise. Same onSave/onCancel shape as ResumeEditForm so the parent
 * page can switch between the two with one conditional.
 */
export default function ResumeRawTextEditForm({
  rawText,
  onSave,
  onCancel,
}: ResumeRawTextEditFormProps) {
  const [text, setText] = useState(rawText);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm text-text-secondary mb-1.5">
          Resume text
        </label>
        <p className="text-xs text-text-tertiary mb-2">
          This is an uploaded file, so it's stored as plain text rather than
          separate fields. Edit it directly below.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={22}
          className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-text-primary leading-relaxed focus:border-accent focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,194,255,0.1)] resize-y font-mono"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => onSave(text)}
          className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
        >
          Save Changes
        </button>
        <button
          onClick={onCancel}
          className="px-5 py-2.5 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
}