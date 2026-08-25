"use client";
import { useRef } from "react";
import { GripVertical, X, Plus } from "lucide-react";
import { inputCls, subCardCls, labelCls } from "@/lib/documentToolUi";

export interface EntryFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "textarea";
}

interface DraggableEntryListProps {
  /** Unique id for this list -- used to scope the drag-drop DOM container. */
  listId: string;
  items: Array<Record<string, any> & { id: string }>;
  /** First two fields render side-by-side; the rest stack full-width. */
  fields: EntryFieldSpec[];
  onUpdate: (id: string, key: string, value: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  addLabel: string;
}

function getDragAfterElement(container: Element, y: number) {
  const els = Array.from(container.querySelectorAll("[data-id]:not(.dragging)"));
  return els.reduce<{ offset: number; element: Element | null }>(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) return { offset, element: child };
      return closest;
    },
    { offset: -Infinity, element: null }
  ).element;
}

export default function DraggableEntryList({
  listId,
  items,
  fields,
  onUpdate,
  onAdd,
  onRemove,
  onReorder,
  addLabel,
}: DraggableEntryListProps) {
  const dragId = useRef<string | null>(null);
  const domId = `entry-list-${listId}`;

  const handleDragStart = (id: string) => {
    dragId.current = id;
  };
  const handleDragEnd = () => {
    const container = document.getElementById(domId);
    if (!container) return;
    const ids = Array.from(container.querySelectorAll("[data-id]")).map((el) => el.getAttribute("data-id")!);
    onReorder(ids);
    dragId.current = null;
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const container = e.currentTarget;
    const after = getDragAfterElement(container, e.clientY);
    const dragging = container.querySelector(`[data-id="${dragId.current}"]`);
    if (!dragging) return;
    if (after) container.insertBefore(dragging, after);
    else container.appendChild(dragging);
  };

  const [firstField, secondField, ...restFields] = fields;
  const topRow = [firstField, secondField].filter(Boolean) as EntryFieldSpec[];

  return (
    <div>
      <div id={domId} className="space-y-3" onDragOver={handleDragOver}>
        {items.map((item) => (
          <div key={item.id} data-id={item.id} className={`group relative ${subCardCls} space-y-3`}>
            <div className="flex items-center justify-between">
              <span
                draggable
                onDragStart={() => handleDragStart(item.id)}
                onDragEnd={handleDragEnd}
                className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wide text-text-tertiary cursor-grab active:cursor-grabbing select-none"
              >
                <GripVertical className="w-3.5 h-3.5" /> Drag to reorder
              </span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="text-text-tertiary hover:text-danger transition-colors"
                  aria-label="Remove entry"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {topRow.length > 0 && (
              <div className={topRow.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-3" : undefined}>
                {topRow.map((f) => (
                  <div key={f.key}>
                    <label className={labelCls}>{f.label}</label>
                    <input
                      value={item[f.key] ?? ""}
                      onChange={(e) => onUpdate(item.id, f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputCls(false)}
                    />
                  </div>
                ))}
              </div>
            )}

            {restFields.map((f) =>
              f.type === "textarea" ? (
                <div key={f.key}>
                  <label className={labelCls}>{f.label}</label>
                  <textarea
                    value={item[f.key] ?? ""}
                    onChange={(e) => onUpdate(item.id, f.key, e.target.value)}
                    placeholder={f.placeholder}
                    rows={3}
                    className={`${inputCls(false)} resize-y`}
                  />
                </div>
              ) : (
                <div key={f.key}>
                  <label className={labelCls}>{f.label}</label>
                  <input
                    value={item[f.key] ?? ""}
                    onChange={(e) => onUpdate(item.id, f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className={inputCls(false)}
                  />
                </div>
              )
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="w-full mt-3 py-2.5 rounded-xl border border-dashed border-border text-sm text-text-secondary hover:border-accent/40 hover:text-accent transition-colors flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" /> {addLabel}
      </button>
    </div>
  );
}