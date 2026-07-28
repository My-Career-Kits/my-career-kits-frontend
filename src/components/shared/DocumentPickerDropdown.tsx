"use client";
import { useState } from "react";
import { ScanSearch } from "lucide-react";
import DocumentSelect from "@/components/shared/DocumentSelect";

interface DocumentPickerItem {
  uuid: string;
  title: string;
}

interface DocumentPickerDropdownProps {
  items: DocumentPickerItem[];
  label: string;
  placeholder: string;
  actionLabel: string;
  onConfirm: (uuid: string) => void;
  disabled?: boolean;
}

export default function DocumentPickerDropdown({
  items,
  label,
  placeholder,
  actionLabel,
  onConfirm,
  disabled = false,
}: DocumentPickerDropdownProps) {
  const [selected, setSelected] = useState("");

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-2">{label}</label>
        <DocumentSelect
          items={items}
          placeholder={placeholder}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          disabled={disabled}
        />
      </div>

      <button
        onClick={() => selected && onConfirm(selected)}
        disabled={!selected || disabled}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] disabled:opacity-50 disabled:pointer-events-none"
      >
        <ScanSearch className="w-4 h-4" /> {actionLabel}
      </button>
    </div>
  );
}