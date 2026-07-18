import re

files = [
    "src/app/(auth)/login/page.tsx",
    "src/app/(auth)/signup/page.tsx",
    "src/app/(auth)/forgot-password/page.tsx",
    "src/app/(auth)/reset-password/[uid]/[token]/page.tsx",
    "src/app/(dashboard)/dashboard/page.tsx",
    "src/app/(dashboard)/resume/page.tsx",
    "src/app/(dashboard)/resume/generate/page.tsx",
    "src/app/(dashboard)/resume/upload/page.tsx",
    "src/app/(dashboard)/resume/[uuid]/page.tsx",
    "src/app/(dashboard)/resume/[uuid]/analysis/page.tsx",
    "src/app/(dashboard)/cover-letter/page.tsx",
    "src/app/(dashboard)/cover-letter/generate/page.tsx",
    "src/app/(dashboard)/cover-letter/upload/page.tsx",
    "src/app/(dashboard)/cover-letter/[uuid]/page.tsx",
    "src/app/(dashboard)/cover-letter/[uuid]/analysis/page.tsx",
    "src/app/(dashboard)/jobs/page.tsx",
    "src/app/(dashboard)/settings/page.tsx",
    "src/app/auth/google/callback/page.tsx",
]

for path in files:
    try:
        with open(path, "r", encoding="utf-8") as f:
            lines = f.readlines()
    except FileNotFoundError:
        print(f"SKIP (not found): {path}")
        continue

    new_lines = []
    removed = 0
    for line in lines:
        if 'useDocumentTitle' in line:
            removed += 1
            continue
        new_lines.append(line)

    if removed == 0:
        print(f"SKIP (nothing to remove): {path}")
        continue

    with open(path, "w", encoding="utf-8") as f:
        f.writelines(new_lines)
    print(f"OK ({removed} line(s) removed): {path}")

print("Done.")