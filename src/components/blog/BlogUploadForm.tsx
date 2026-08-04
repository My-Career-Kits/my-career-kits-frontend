"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileText, X, AlertCircle } from "lucide-react";
import { useUploadBlog } from "@/hooks/useUploadBlog";
import { parseBackendError } from "@/lib/api";

const MAX_SIZE_MB = 10;

export default function BlogUploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const uploadBlog = useUploadBlog();
  const router = useRouter();

  function validateAndSetFile(selected: File | null) {
    setLocalError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    const isDocx = selected.name.toLowerCase().endsWith(".docx");
    if (!isDocx) {
      setLocalError("Only .docx files are supported.");
      setFile(null);
      return;
    }
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      setLocalError(`File is too large. Max size is ${MAX_SIZE_MB}MB.`);
      setFile(null);
      return;
    }
    setFile(selected);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    try {
      const blog = await uploadBlog.mutateAsync(file);
      // Don't publish yet — send them to the preview/edit screen so they can
      // see exactly how it'll render and fix anything before it goes live.
      router.push(`/blog/edit/${blog.uuid}`);
    } catch {
      // Error is already surfaced via toast inside useUploadBlog's onError.
      // Swallow here so this doesn't also throw an unhandled rejection.
    }
  }

  const uploadError =
    uploadBlog.isError && !localError ? parseBackendError(uploadBlog.error) : null;

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-surface p-6">
      <label
        htmlFor="blog-file"
        className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border hover:border-accent/40 transition-colors py-12 cursor-pointer"
      >
        {file ? (
          <>
            <FileText className="w-8 h-8 text-accent" />
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-primary font-medium">{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  validateAndSetFile(null);
                }}
                className="text-text-tertiary hover:text-danger transition-colors"
                aria-label="Remove selected file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <span className="text-[11px] text-text-tertiary">
              {(file.size / 1024 / 1024).toFixed(1)}MB
            </span>
          </>
        ) : (
          <>
            <UploadCloud className="w-8 h-8 text-text-tertiary" />
            <span className="text-sm text-text-secondary">Click to select a .docx file</span>
            <span className="text-[11px] text-text-tertiary">Max {MAX_SIZE_MB}MB</span>
          </>
        )}
        <input
          id="blog-file"
          type="file"
          accept=".docx"
          className="hidden"
          onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
        />
      </label>

      {(localError || uploadError) && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2.5">
          <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
          <p className="text-xs text-danger leading-relaxed">{localError ?? uploadError}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!file || uploadBlog.isPending}
        className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-black text-sm font-semibold py-3 hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploadBlog.isPending ? (
          <>
            <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            Uploading...
          </>
        ) : (
          "Upload & Preview"
        )}
      </button>
    </form>
  );
}