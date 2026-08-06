"use client";
import { FileText, ScanSearch } from "lucide-react";

interface DocumentScanSummaryItem {
  uuid: string;
  title: string;
  scan_count: number;
}

interface DocumentScanSummaryListProps {
  items: DocumentScanSummaryItem[];
  selectedUuid: string;
  onSelect: (uuid: string) => void;
}

export default function DocumentScanSummaryList({
  items,
  selectedUuid,
  onSelect,
}: DocumentScanSummaryListProps) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {items.map((item) => {
        const isSelected = item.uuid === selectedUuid;
        return (
          <button
            key={item.uuid}
            onClick={() => onSelect(item.uuid)}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
              isSelected
                ? "border-accent bg-accent/5"
                : "border-border bg-surface hover:border-border-bright"
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <FileText className="w-[18px] h-[18px] text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-medium text-text-primary truncate">{item.title}</p>
              <p className="flex items-center gap-1 text-sm text-text-tertiary mt-0.5">
                <ScanSearch className="w-3.5 h-3.5" />
                {item.scan_count > 0
                  ? `${item.scan_count} ATS scan${item.scan_count > 1 ? "s" : ""}`
                  : "Not scanned yet"}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}