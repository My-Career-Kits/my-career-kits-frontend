"use client";
import { X, Plus, type LucideIcon } from "lucide-react";
import { inputCls, errorTextCls, subCardCls } from "@/lib/documentToolUi";

// Static map -- Tailwind's JIT compiler needs literal class names in the
// source, so this can't be built dynamically as `md:grid-cols-${n}`.
const GRID_COLS: Record<number, string> = {
  1: "",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

export type FieldDef<T> =
  | {
      type: "text";
      key: Extract<keyof T, string>;
      placeholder: string;
    }
  | {
      type: "textarea";
      key: Extract<keyof T, string>;
      placeholder: string;
      rows?: number;
    }
  | {
      // Text field with an inline companion checkbox -- e.g. Experience's
      // "duration" input plus its "I currently work here" checkbox, which
      // locks the field to `lockedValue` and disables it when checked.
      type: "text-with-checkbox";
      key: Extract<keyof T, string>;
      placeholder: string;
      checkboxKey: Extract<keyof T, string>;
      checkboxLabel: string;
      lockedValue: string;
    };

interface RepeatableEntrySectionProps<
  T extends Record<string, any>,
  E extends Record<string, string | undefined>
> {
  icon: LucideIcon;
  label: string;
  /** Shown next to the label, e.g. "optional — leave blank, or fill in X & Y". */
  hint: string;
  entries: T[];
  errors: E[];
  /** Rows of fields; each inner array renders as one responsive grid row. */
  fieldRows: FieldDef<T>[][];
  isPending: boolean;
  onFieldChange: (i: number, key: Extract<keyof T, string>, value: string | boolean) => void;
  onBlurValidate: (i: number) => void;
  onAdd: () => void;
  onRemove: (i: number) => void;
}

export default function RepeatableEntrySection<
  T extends Record<string, any>,
  E extends Record<string, string | undefined>
>({
  icon: Icon,
  label,
  hint,
  entries,
  errors,
  fieldRows,
  isPending,
  onFieldChange,
  onBlurValidate,
  onAdd,
  onRemove,
}: RepeatableEntrySectionProps<T, E>) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
          <Icon className="w-3.5 h-3.5 text-text-tertiary" />
          {label} <span className="text-xs font-normal text-accent">({hint})</span>
        </label>
        <button
          type="button"
          disabled={isPending}
          onClick={onAdd}
          aria-label={`Add another ${label.toLowerCase()} entry`}
          className="px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 border border-accent/20 transition-colors flex items-center justify-center shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        {entries.map((entry, i) => {
          const errs = errors[i] ?? ({} as E);
          return (
            <div key={i} className={`relative ${subCardCls} space-y-3`}>
              {entries.length > 1 && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => onRemove(i)}
                  aria-label={`Remove this ${label.toLowerCase()} entry`}
                  className="absolute top-3 right-3 text-text-tertiary hover:text-danger transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {fieldRows.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className={row.length > 1 ? `grid grid-cols-1 ${GRID_COLS[row.length] ?? "md:grid-cols-2"} gap-3` : undefined}
                >
                  {row.map((field) => {
                    const fieldError = (errs as any)[field.key];

                    if (field.type === "textarea") {
                      return (
                        <div key={field.key}>
                          <textarea
                            disabled={isPending}
                            value={(entry[field.key] as string) ?? ""}
                            placeholder={field.placeholder}
                            onChange={(e) => onFieldChange(i, field.key, e.target.value)}
                            onBlur={() => onBlurValidate(i)}
                            rows={field.rows ?? 3}
                            className={`${inputCls(!!fieldError)} resize-none`}
                          />
                          {fieldError && <p className={errorTextCls}>{fieldError}</p>}
                        </div>
                      );
                    }

                    if (field.type === "text-with-checkbox") {
                      const checked = !!entry[field.checkboxKey];
                      return (
                        <div key={field.key}>
                          <div className="flex items-center gap-3">
                            <input
                              disabled={isPending || checked}
                              value={(entry[field.key] as string) ?? ""}
                              placeholder={field.placeholder}
                              onChange={(e) => onFieldChange(i, field.key, e.target.value)}
                              onBlur={() => onBlurValidate(i)}
                              className={inputCls(!!fieldError)}
                            />
                            <label className="flex items-center gap-1.5 text-xs text-text-secondary whitespace-nowrap shrink-0">
                              <input
                                type="checkbox"
                                disabled={isPending}
                                checked={checked}
                                onChange={(e) => onFieldChange(i, field.checkboxKey, e.target.checked)}
                                className="rounded border-border accent-accent"
                              />
                              {field.checkboxLabel}
                            </label>
                          </div>
                          {fieldError && <p className={errorTextCls}>{fieldError}</p>}
                        </div>
                      );
                    }

                    return (
                      <div key={field.key}>
                        <input
                          disabled={isPending}
                          value={(entry[field.key] as string) ?? ""}
                          placeholder={field.placeholder}
                          onChange={(e) => onFieldChange(i, field.key, e.target.value)}
                          onBlur={() => onBlurValidate(i)}
                          className={inputCls(!!fieldError)}
                        />
                        {fieldError && <p className={errorTextCls}>{fieldError}</p>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}