"use client";
import { useRouter } from "next/navigation";
import DocumentPickerDropdown from "@/components/shared/DocumentPickerDropdown";
import AtsScorerEmptyState from "@/components/ats-scorer/AtsScorerEmptyState";

interface ScanEntryCardItem {
  uuid: string;
  title: string;
}

interface ScanEntryCardProps {
  docType: "resume" | "cover letter";
  items: ScanEntryCardItem[];
  isLoading: boolean;
  uploadHref: string;
  generateHref: string;
  scanBasePath: string; // "/ats-scorer/resume" or "/ats-scorer/cover-letter"
}

export default function ScanEntryCard({
  docType,
  items,
  isLoading,
  uploadHref,
  generateHref,
  scanBasePath,
}: ScanEntryCardProps) {
  const router = useRouter();

  if (isLoading) {
    return <div className="h-40 rounded-xl border border-border bg-surface animate-pulse" />;
  }

  if (items.length === 0) {
    return <AtsScorerEmptyState docType={docType} uploadHref={uploadHref} generateHref={generateHref} />;
  }

  const label = docType === "resume" ? "Choose a resume" : "Choose a cover letter";
  const placeholder = docType === "resume" ? "Select a resume..." : "Select a cover letter...";

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <DocumentPickerDropdown
        items={items}
        label={label}
        placeholder={placeholder}
        actionLabel="Run New Scan"
        onConfirm={(uuid) => router.push(`${scanBasePath}/${uuid}`)}
      />
    </div>
  );
}