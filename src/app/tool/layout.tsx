import Link from "next/link";

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="shrink-0 border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/tool" className="flex items-center gap-2 font-semibold tracking-tight text-text-primary">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text- font-bold text-black">M</span>
            MyCareerKits <span className="font-normal text-text-secondary">/ Tools</span>
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline text-text-secondary">No signup. File deleted after editing.</span>
            <Link href="/tool/pdf-editor" className="rounded-full bg-accent px-3 py-1.5 font-medium text-black hover:bg-accent-dark hover:text-white transition">
              PDF Editor
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}