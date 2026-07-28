"use client";
import { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

interface DocumentSelectItem {
  uuid: string;
  title: string;
}

interface DocumentSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  items: DocumentSelectItem[];
  placeholder: string;
}

const DocumentSelect = forwardRef<HTMLSelectElement, DocumentSelectProps>(
  ({ items, placeholder, className, ...selectProps }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          {...selectProps}
          className={
            className ??
            "w-full appearance-none bg-background border border-border rounded-xl px-4 py-2.5 pr-10 text-sm text-text-primary hover:border-border-bright focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          }
        >
          <option value="">{placeholder}</option>
          {items.map((item) => (
            <option key={item.uuid} value={item.uuid}>
              {item.title}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-text-tertiary absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    );
  }
);

DocumentSelect.displayName = "DocumentSelect";
export default DocumentSelect;