#!/usr/bin/env python3
"""
One-time migration: rewires every Cover Letter file to import from the
existing src/lib/documentToolUi.ts (created during the Resume pass) instead
of hardcoding Tailwind classes. Also fixes a real bug found along the way:
the Delete button on the Cover Letter detail page used hardcoded
red-800/950/400 instead of the danger design token, so it didn't respect
theme changes and didn't match Resume's delete button.

REQUIRES: src/lib/documentToolUi.ts must already exist (from the Resume
pass). This script does NOT create or modify it.

HOW TO RUN
  1. Copy this file into your project ROOT (same folder as package.json).
  2. Run:   python apply_shared_ui_cover_letter.py
  3. Read the printed report. [SKIP] means the exact string it expected
     wasn't found -- paste that file back to me if you see any.
  4. git diff, run the dev server, confirm cover-letter pages look right.
  5. Delete this script.
"""

import os

ROOT = os.getcwd()

def path(*parts):
    return os.path.join(ROOT, *parts)

def read(p):
    with open(p, "r", encoding="utf-8") as f:
        return f.read()

def write(p, content):
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)

REPORT = []

def edit_file(rel_path, ops):
    p = path(rel_path)
    if not os.path.exists(p):
        REPORT.append(f"[MISSING FILE] {rel_path}")
        return
    content = read(p)
    changed = False
    for label, old, new, replace_all in ops:
        count = content.count(old)
        if count == 0:
            REPORT.append(f"[SKIP] {rel_path} :: {label} (string not found)")
            continue
        if not replace_all and count > 1:
            REPORT.append(f"[WARN] {rel_path} :: {label} (found {count}x, expected 1 -- replaced first only)")
            content = content.replace(old, new, 1)
        else:
            content = content.replace(old, new)
        REPORT.append(f"[OK]   {rel_path} :: {label} ({'all' if replace_all else 1} occurrence{'s' if replace_all else ''})")
        changed = True
    if changed:
        write(p, content)


def check_ui_file_exists():
    p = path("src", "lib", "documentToolUi.ts")
    if not os.path.exists(p):
        REPORT.append("[MISSING FILE] src/lib/documentToolUi.ts -- run the Resume migration script first!")
        return False
    REPORT.append("[OK]   found existing src/lib/documentToolUi.ts")
    return True


# ---------------------------------------------------------------------------
def edit_cl_list_page():
    rel = os.path.join("src", "app", "(dashboard)", "cover-letter", "page.tsx")
    ops = [
        (
            "add import",
            'import { useRouter } from "next/navigation";',
            'import { useRouter } from "next/navigation";\nimport { pageHeaderCls, pageSubCls, btnPrimaryCls, btnSecondaryCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "header -> pageHeaderCls/pageSubCls",
            '            <h1 className="text-2xl font-bold text-text-primary">My Cover Letters</h1>\n'
            '            <p className="text-text-secondary mt-1 text-sm">\n'
            '              Manage and generate your cover letters\n'
            '            </p>',
            '            <h1 className={pageHeaderCls}>My Cover Letters</h1>\n'
            '            <p className={pageSubCls}>\n'
            '              Manage and generate your cover letters\n'
            '            </p>',
            False,
        ),
        (
            "Upload File link -> btnSecondaryCls",
            'className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-background text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm font-semibold"',
            'className={`inline-flex items-center gap-2 ${btnSecondaryCls}`}',
            False,
        ),
        (
            "Generate New link -> btnPrimaryCls",
            'className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"',
            'className={`inline-flex items-center gap-2 ${btnPrimaryCls}`}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_generate_page():
    rel = os.path.join("src", "app", "(dashboard)", "cover-letter", "generate", "page.tsx")
    ops = [
        (
            "add import",
            'import { parseBackendError } from "@/lib/api";',
            'import { parseBackendError } from "@/lib/api";\nimport { inputCls, pageHeaderCls, pageSubCls, submitBtnCls, cardCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "remove local inputCls definition",
            '// ---------------------------------------------------------------------------\n'
            '// Shared input class builder — text-sm to match the rest of the app\n'
            '// (ResumeEditForm / CoverLetterEditForm both use text-sm; this page was the\n'
            '// one outlier at text-base)\n'
            '// ---------------------------------------------------------------------------\n'
            'const inputCls = (hasError: boolean) =>\n'
            '  `w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] transition-all disabled:opacity-60 disabled:cursor-not-allowed ${\n'
            '    hasError ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"\n'
            '  }`;\n\n',
            '',
            False,
        ),
        (
            "header -> pageHeaderCls/pageSubCls",
            '          <h1 className="text-2xl font-bold text-text-primary tracking-tight">\n'
            '            Create Cover Letter\n'
            '          </h1>\n'
            '          <p className="text-text-secondary mt-1 text-sm">\n'
            '            Align your profile with any targeted role description using AI coaching mechanics.\n'
            '          </p>',
            '          <h1 className={pageHeaderCls}>\n'
            '            Create Cover Letter\n'
            '          </h1>\n'
            '          <p className={pageSubCls}>\n'
            '            Align your profile with any targeted role description using AI coaching mechanics.\n'
            '          </p>',
            False,
        ),
        (
            "card wrapper -> cardCls",
            '<div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm">',
            '<div className={`relative overflow-hidden ${cardCls}`}>',
            False,
        ),
        (
            "job_description textarea -> inputCls(...)",
            'className={`w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] resize-none transition-all disabled:opacity-60 disabled:cursor-not-allowed ${\n'
            '                  errors.job_description ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"\n'
            '                }`}',
            'className={`${inputCls(!!errors.job_description)} resize-none`}',
            False,
        ),
        (
            "submit button -> submitBtnCls",
            'className="w-full py-3 rounded-xl bg-accent text-black font-semibold text-sm hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-70 disabled:pointer-events-none"',
            'className={submitBtnCls}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_upload_page():
    rel = os.path.join("src", "app", "(dashboard)", "cover-letter", "upload", "page.tsx")
    ops = [
        (
            "add import",
            'import { parseBackendError } from "@/lib/api";',
            'import { parseBackendError } from "@/lib/api";\nimport { cardCls, pageHeaderCls, pageSubCls, submitBtnCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "header -> pageHeaderCls/pageSubCls",
            '          <h1 className="text-2xl font-bold text-text-primary tracking-tight">\n'
            '            Upload Cover Letter\n'
            '          </h1>\n'
            '          <p className="text-text-secondary mt-1 text-sm">\n'
            '            Already have a cover letter? Upload it to save and analyze it here.\n'
            '          </p>',
            '          <h1 className={pageHeaderCls}>\n'
            '            Upload Cover Letter\n'
            '          </h1>\n'
            '          <p className={pageSubCls}>\n'
            '            Already have a cover letter? Upload it to save and analyze it here.\n'
            '          </p>',
            False,
        ),
        (
            "card wrapper -> cardCls",
            '<div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm space-y-6">',
            '<div className={`relative overflow-hidden ${cardCls} space-y-6`}>',
            False,
        ),
        (
            "submit button -> submitBtnCls",
            'className="w-full py-3 rounded-xl bg-accent text-black font-semibold text-sm hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-70 disabled:pointer-events-none"',
            'className={submitBtnCls}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_detail_page():
    rel = os.path.join("src", "app", "(dashboard)", "cover-letter", "[uuid]", "page.tsx")
    ops = [
        (
            "add import",
            'import type { CoverLetterContent } from "@/types";',
            'import type { CoverLetterContent } from "@/types";\n'
            'import {\n'
            '  cardTightCls,\n'
            '  cardSmCls,\n'
            '  btnGhostSmCls,\n'
            '  btnAccentGhostSmCls,\n'
            '  btnPrimaryCls,\n'
            '  btnDangerOutlineCls,\n'
            '  badgeMutedXsCls,\n'
            '} from "@/lib/documentToolUi";',
            False,
        ),
        (
            "preview card wrapper -> cardTightCls",
            'className="rounded-xl border border-border bg-surface p-6"',
            'className={cardTightCls}',
            False,
        ),
        (
            "source badge -> badgeMutedXsCls",
            'className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary"',
            'className={badgeMutedXsCls}',
            False,
        ),
        (
            "Edit button -> btnGhostSmCls",
            'className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"',
            'className={btnGhostSmCls}',
            False,
        ),
        (
            "PDF button -> btnAccentGhostSmCls",
            'className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all disabled:opacity-50 disabled:pointer-events-none"',
            'className={`${btnAccentGhostSmCls} disabled:opacity-50 disabled:pointer-events-none`}',
            False,
        ),
        (
            "Details sidebar card -> cardSmCls",
            'className="rounded-xl border border-border bg-surface p-5"',
            'className={cardSmCls}',
            False,
        ),
        (
            "Actions sidebar card -> cardSmCls + space-y-3",
            'className="rounded-xl border border-border bg-surface p-5 space-y-3"',
            'className={`${cardSmCls} space-y-3`}',
            False,
        ),
        (
            "Get ATS Score button -> btnPrimaryCls",
            'className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"',
            'className={`w-full flex items-center justify-center gap-2 ${btnPrimaryCls}`}',
            False,
        ),
        (
            "Delete button -> btnDangerOutlineCls (BUG FIX: was hardcoded red, now uses danger token)",
            'className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-800 hover:bg-red-950 text-red-400 text-sm font-medium transition-all disabled:opacity-50"',
            'className={`w-full ${btnDangerOutlineCls}`}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_card():
    rel = os.path.join("src", "components", "cover-letter", "CoverLetterCard.tsx")
    ops = [
        (
            "add import",
            'import { queryClient } from "@/lib/queryClient";',
            'import { queryClient } from "@/lib/queryClient";\nimport { btnGhostCls, btnAccentGhostCls, btnDangerGhostCls, badgeMutedCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "source badge -> badgeMutedCls (was text-[10px], now matches ResumeCard's text-xs)",
            'className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary shrink-0"',
            'className={`${badgeMutedCls} shrink-0`}',
            False,
        ),
        (
            "View link -> btnGhostCls (now matches ResumeCard's size)",
            'className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all"',
            'className={btnGhostCls}',
            False,
        ),
        (
            "ATS Score button -> btnAccentGhostCls",
            'className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all"',
            'className={btnAccentGhostCls}',
            False,
        ),
        (
            "Delete button -> btnDangerGhostCls",
            'className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-danger hover:bg-danger/10 transition-all ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100"',
            'className={`${btnDangerGhostCls} ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100`}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_edit_form():
    rel = os.path.join("src", "components", "cover-letter", "CoverLetterEditForm.tsx")
    ops = [
        (
            "add import",
            'import CoverLetterRawTextEditForm from "./CoverLetterRawTextEditForm";',
            'import CoverLetterRawTextEditForm from "./CoverLetterRawTextEditForm";\nimport { inputCls, btnPrimaryCls, btnSecondaryCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "greeting/sign_off inputs -> inputCls(false) [all occurrences]",
            'className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,194,255,0.1)]"',
            'className={inputCls(false)}',
            True,
        ),
        (
            "paragraph textareas -> inputCls(false) + resize-none [all occurrences]",
            'className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none focus:shadow-[0_0_0_3px_rgba(0,194,255,0.1)] resize-none"',
            'className={`${inputCls(false)} resize-none`}',
            True,
        ),
        (
            "Save Changes button -> btnPrimaryCls",
            'className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"',
            'className={btnPrimaryCls}',
            False,
        ),
        (
            "Cancel button -> btnSecondaryCls",
            'className="px-5 py-2.5 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm"',
            'className={btnSecondaryCls}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_raw_text_edit_form():
    rel = os.path.join("src", "components", "cover-letter", "CoverLetterRawTextEditForm.tsx")
    ops = [
        (
            "add import",
            'import { motion } from "framer-motion";',
            'import { motion } from "framer-motion";\nimport { btnPrimaryCls, btnSecondaryCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "Save Changes button -> btnPrimaryCls",
            'className="px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"',
            'className={btnPrimaryCls}',
            False,
        ),
        (
            "Cancel button -> btnSecondaryCls",
            'className="px-5 py-2.5 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm"',
            'className={btnSecondaryCls}',
            False,
        ),
    ]
    edit_file(rel, ops)


def edit_cl_upload_form():
    rel = os.path.join("src", "components", "cover-letter", "CoverLetterUploadForm.tsx")
    ops = [
        (
            "add import",
            'import { UploadCloud, FileText, X, Loader2 } from "lucide-react";',
            'import { UploadCloud, FileText, X, Loader2 } from "lucide-react";\nimport { submitBtnCls } from "@/lib/documentToolUi";',
            False,
        ),
        (
            "submit button -> submitBtnCls",
            'className="w-full py-3.5 rounded-xl bg-accent text-black font-bold text-base hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none"',
            'className={submitBtnCls}',
            False,
        ),
    ]
    edit_file(rel, ops)


def main():
    print("Applying shared documentToolUi system to the Cover Letter tool...\n")
    if not check_ui_file_exists():
        print("\n".join(REPORT))
        print("\nAborting further edits -- create src/lib/documentToolUi.ts first (Resume pass).")
        return

    edit_cl_list_page()
    edit_cl_generate_page()
    edit_cl_upload_page()
    edit_cl_detail_page()
    edit_cl_card()
    edit_cl_edit_form()
    edit_cl_raw_text_edit_form()
    edit_cl_upload_form()

    print("\n".join(REPORT))
    ok = sum(1 for r in REPORT if r.startswith("[OK]"))
    skip = sum(1 for r in REPORT if r.startswith("[SKIP]"))
    warn = sum(1 for r in REPORT if r.startswith("[WARN]"))
    missing = sum(1 for r in REPORT if r.startswith("[MISSING"))
    print(f"\nDone. {ok} applied, {warn} warnings, {skip} skipped, {missing} missing files.")
    if skip or missing:
        print("Review [SKIP]/[MISSING] lines above -- paste those files back to me if any appear.")
    print("\nNext: git diff, run the dev server, check cover-letter list/generate/upload/detail/card, then delete this script.")


if __name__ == "__main__":
    main()