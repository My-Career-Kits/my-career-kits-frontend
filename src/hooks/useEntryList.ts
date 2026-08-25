"use client";
import { useState, useCallback } from "react";

/**
 * Generic list-of-structured-entries state manager.
 *
 * Replaces the 5 nearly-identical entry-array state blocks that used to be
 * hand-copied per section (experience / education / projects /
 * certifications / achievements) in resume/generate/page.tsx. Each block
 * had its own copy of: entries state, errors state, an update fn, a
 * validate-one fn, a validate-all fn, an add fn (which validates the last
 * entry first), and a remove fn. This hook is that logic, written once.
 *
 * Usage:
 *   const exp = useEntryList<ExpEntry, ExpErrors>(emptyExp, validateExp);
 *   exp.entries        // T[]
 *   exp.errors         // E[]
 *   exp.updateEntry(i, (entry) => ({ ...entry, job_title: "x" }), ["job_title"])
 *   exp.validateOne(exp.entries[i], i)
 *   exp.validateAll()
 *   exp.addEntry()     // validates the last entry first, same as before
 *   exp.removeEntry(i)
 */
export function useEntryList<T, E extends Record<string, string | undefined>>(
  emptyEntry: () => T,
  validateEntry: (entry: T) => E
) {
  const [entries, setEntries] = useState<T[]>([emptyEntry()]);
  const [errors, setErrors] = useState<E[]>([{} as E]);

  // Takes a full updater function (not just a field/value pair) so callers
  // can implement cross-field behavior -- e.g. Experience's "I currently
  // work here" checkbox locking `duration` to "Present" when checked.
  const updateEntry = useCallback(
    (i: number, updater: (entry: T) => T, clearErrorKeys: (keyof E)[] = []) => {
      setEntries((prev) => prev.map((e, idx) => (idx === i ? updater(e) : e)));
      if (clearErrorKeys.length) {
        setErrors((prev) => {
          const copy = [...prev];
          const current = { ...(copy[i] ?? ({} as E)) };
          clearErrorKeys.forEach((k) => {
            current[k] = undefined;
          });
          copy[i] = current;
          return copy;
        });
      }
    },
    []
  );

  const validateOne = useCallback(
    (entry: T, i: number) => {
      const errs = validateEntry(entry);
      setErrors((prev) => {
        const copy = [...prev];
        copy[i] = errs;
        return copy;
      });
      return Object.values(errs).every((v) => !v);
    },
    [validateEntry]
  );

  const validateAll = useCallback(() => {
    let ok = true;
    entries.forEach((e, i) => {
      if (!validateOne(e, i)) ok = false;
    });
    return ok;
  }, [entries, validateOne]);

  const addEntry = useCallback(() => {
    const lastIndex = entries.length - 1;
    if (!validateOne(entries[lastIndex], lastIndex)) return;
    setEntries((prev) => [...prev, emptyEntry()]);
    setErrors((prev) => [...prev, {} as E]);
  }, [entries, validateOne, emptyEntry]);

  const removeEntry = useCallback((i: number) => {
    setEntries((prev) => prev.filter((_, idx) => idx !== i));
    setErrors((prev) => prev.filter((_, idx) => idx !== i));
  }, []);

  return {
    entries,
    setEntries,
    errors,
    setErrors,
    updateEntry,
    validateOne,
    validateAll,
    addEntry,
    removeEntry,
  };
}