"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, X, Loader2, Sparkles } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import AIProcessingIndicator from "@/components/shared/AIProcessingIndicator";
import { useUploadResume } from "@/hooks/useUploadResume";
import { parseBackendError } from "@/lib/api";

const ACCEPTED_EXTENSIONS = ["pdf", "docx", "doc"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB — matches backend ResumeUploadSerializer

const AI_STAGES = [
  "Reading your document...",
  "Extracting resume content...",
  "Preparing your resume...",
];

function getExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

function validateFile(file: File): string | null {
  const ext = getExtension(file.name);
  if (!ACCEPTED_EXTENSIONS.includes(ext)) {
    return "Only PDF and Word documents (.pdf, .docx, .doc) are allowed.";
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "File size cannot exceed 5MB.";
  }
  return null;
}

export default function ResumeUploadPage() {
  const router = useRouter();
  const uploadMutation = useUploadResume();
  const inputRef = useRef<HTMLInputElement>(null);
  const isUploading = uploadMutation.isPending;

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelected = useCallback((file: File) => {
    const error = validateFile(file);
    if (error) {
      setFileError(error);
      setSelectedFile(null);
      return;
    }
    setFileError("");
    setSelectedFile(file);
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isUploading) setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setFileError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    try {
      const result = await uploadMutation.mutateAsync(selectedFile);
      toast.success("Resume uploaded successfully!");
      router.push(`/resume/${result.uuid}`);
    } catch (err) {
      toast.error(parseBackendError(err), { duration: 6000 });
    }
  };

  return (
    <PageTransition>
      <div className="max-w-xl mx-auto py-4 relative">
        <AIProcessingIndicator stages={AI_STAGES} isVisible={isUploading} />

        <div className="mb-6 text-center md:text-left">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Upload Resume
          </h1>
          <p className="text-text-secondary mt-1 text-sm">
            Already have a resume? Upload it as a PDF or Word document to save and
            analyze it here.
          </p>
        </div>

        {/* No more whole-card opacity/scale freeze — the dropzone and file
            row disable individually, and a slim top progress bar carries
            the "something is happening" signal, matching the cover-letter
            upload page. */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-8 md:p-10 shadow-sm">
          <AnimatePresence>
            {isUploading && (
              <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden">
                <motion.div
                  className="h-full w-1/3 bg-accent"
                  initial={{ x: "-100%" }}
                  animate={{ x: "300%" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            )}
          </AnimatePresence>

          {!selectedFile ? (
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onClick={() => !isUploading && inputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-20 text-center transition-all ${
                isUploading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
              } ${
                isDragging
                  ? "border-accent bg-accent/5"
                  : fileError
                  ? "border-danger bg-danger/5"
                  : "border-border hover:border-border-bright hover:bg-white/[0.02]"
              }`}
            >
              <UploadCloud className="w-9 h-9 text-text-tertiary" />
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Drag &amp; drop your resume here
                </p>
                <p className="text-xs text-text-tertiary mt-1">
                  or click to browse — PDF, DOCX, or DOC, up to 5MB
                </p>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={onInputChange}
                disabled={isUploading}
                className="hidden"
              />
            </div>
          ) : (
            <div className="flex items-center gap-4 rounded-xl border border-border bg-background/50 px-5 py-4">
              <FileText className="w-7 h-7 text-accent shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-text-tertiary">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
              {!isUploading && (
                <button
                  onClick={clearSelectedFile}
                  className="text-text-tertiary hover:text-danger transition-colors shrink-0"
                  aria-label="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {fileError && <p className="mt-3 text-xs text-danger font-medium">{fileError}</p>}

          <div className="pt-6">
            <button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="w-full py-3 rounded-xl bg-accent text-black font-semibold text-sm hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-70 disabled:pointer-events-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isUploading ? (
                  <motion.span
                    key="pending"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2.5"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading &amp; processing...
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2.5"
                  >
                    <Sparkles className="w-4 h-4 fill-current" />
                    Upload Resume
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}