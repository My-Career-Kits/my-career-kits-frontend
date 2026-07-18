"use client";

import { useState, useCallback, useRef } from "react";
import { UploadCloud, FileText, X, Loader2 } from "lucide-react";

const ACCEPTED_EXTENSIONS = ["pdf", "docx"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

// Matches the inputCls helper in generate/page.tsx exactly
const inputBorderCls = `rounded-xl border border-dashed border-border hover:border-border-bright hover:bg-white/[0.02]`;

interface ResumeUploadFormProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
}

export default function ResumeUploadForm({ onUpload, isUploading }: ResumeUploadFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = useCallback((file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      setValidationError("Only PDF and Word (.docx) files are supported.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setValidationError("File size cannot exceed 5MB.");
      setSelectedFile(null);
      return;
    }
    setValidationError(null);
    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) validateAndSetFile(file);
    },
    [validateAndSetFile]
  );

  const handleClear = () => {
    setSelectedFile(null);
    setValidationError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-accent bg-accent/5 shadow-[0_0_30px_rgba(0,194,255,0.1)]"
            : "border-border hover:border-border-bright hover:bg-white/[0.02]"
        } ${isUploading ? "pointer-events-none opacity-50" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) validateAndSetFile(file);
          }}
          className="hidden"
          disabled={isUploading}
        />

        {selectedFile ? (
          <>
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
              <FileText className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">{selectedFile.name}</p>
              <p className="text-xs text-text-tertiary mt-0.5">
                {(selectedFile.size / 1024).toFixed(0)} KB · ready to parse
              </p>
            </div>
            {!isUploading && (
              <button
                onClick={(e) => { e.stopPropagation(); handleClear(); }}
                className="absolute top-3 right-3 p-1 rounded-lg text-text-tertiary hover:text-danger hover:bg-danger/10 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-border flex items-center justify-center">
              <UploadCloud className="w-6 h-6 text-text-tertiary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">
                Drop your resume here, or click to browse
              </p>
              <p className="text-xs text-text-tertiary mt-1">PDF or DOCX · max 5 MB</p>
            </div>
          </>
        )}
      </div>

      {validationError && (
        <p className="text-sm text-danger font-medium">{validationError}</p>
      )}

      {/* Explanation note */}
      <div className="rounded-xl border border-border bg-background/50 px-4 py-3">
        <p className="text-xs text-text-tertiary leading-relaxed">
          <span className="text-text-secondary font-medium">What happens: </span>
          Text is extracted from your file and structured by AI into the same format as a generated
          resume — giving you full edit, preview, and ATS analysis on your existing resume.
        </p>
      </div>

      <button
        onClick={() => selectedFile && onUpload(selectedFile)}
        disabled={!selectedFile || isUploading}
        className="w-full py-3.5 rounded-xl bg-accent text-black font-bold text-base hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Parsing your resume with AI...
          </>
        ) : (
          <>
            <UploadCloud className="w-5 h-5" />
            Upload & Parse Resume
          </>
        )}
      </button>
    </div>
  );
}