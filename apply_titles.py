import re

files_titles = {
    "src/app/(auth)/login/page.tsx": "Sign In",
    "src/app/(auth)/signup/page.tsx": "Sign Up",
    "src/app/(auth)/forgot-password/page.tsx": "Forgot Password",
    "src/app/(auth)/reset-password/[uid]/[token]/page.tsx": "Reset Password",
    "src/app/(dashboard)/dashboard/page.tsx": "Dashboard",
    "src/app/(dashboard)/resume/page.tsx": "Resumes",
    "src/app/(dashboard)/resume/generate/page.tsx": "Generate Resume",
    "src/app/(dashboard)/resume/upload/page.tsx": "Upload Resume",
    "src/app/(dashboard)/resume/[uuid]/page.tsx": "Resume Details",
    "src/app/(dashboard)/resume/[uuid]/analysis/page.tsx": "Resume Analysis",
    "src/app/(dashboard)/cover-letter/page.tsx": "Cover Letters",
    "src/app/(dashboard)/cover-letter/generate/page.tsx": "Generate Cover Letter",
    "src/app/(dashboard)/cover-letter/upload/page.tsx": "Upload Cover Letter",
    "src/app/(dashboard)/cover-letter/[uuid]/page.tsx": "Cover Letter Details",
    "src/app/(dashboard)/cover-letter/[uuid]/analysis/page.tsx": "Cover Letter Analysis",
    "src/app/(dashboard)/jobs/page.tsx": "Job Search",
    "src/app/(dashboard)/settings/page.tsx": "Settings",
    "src/app/auth/google/callback/page.tsx": "Signing In...",
}

IMPORT_LINE = 'import { useDocumentTitle } from "@/hooks/useDocumentTitle";\n'

func_pattern = re.compile(
    r'(export\s+default\s+function\s+\w+\s*\([^)]*\)\s*(?::\s*[^\{]+)?\{)',
    re.DOTALL
)

for path, title in files_titles.items():
    try:
        with open(path, "r", encoding="utf-8") as f:
            content = f.read()
    except FileNotFoundError:
        print(f"SKIP (not found): {path}")
        continue

    if "useDocumentTitle" in content:
        print(f"SKIP (already has hook): {path}")
        continue

    import_lines = list(re.finditer(r'^import .+;\s*$', content, re.MULTILINE))
    if import_lines:
        last_import_end = import_lines[-1].end()
        content = content[:last_import_end] + "\n" + IMPORT_LINE.rstrip("\n") + content[last_import_end:]
    else:
        print(f"WARN (no imports found, prepending): {path}")
        content = IMPORT_LINE + content

    match = func_pattern.search(content)
    if not match:
        print(f"FAIL (no default export function found): {path}")
        continue

    insert_at = match.end()
    call_line = f'\n  useDocumentTitle("{title}");'
    content = content[:insert_at] + call_line + content[insert_at:]

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"OK: {path}")

print("Done.")