import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { pageHeaderCls, pageSubCls, cardCls } from "@/lib/documentToolUi";

export const metadata = {
  title: "Free Tools - MyCareerKits",
  description: "Free public tools. No signup. No saving to DB.",
};

export default function ToolHub() {
  return (
    <div>
      <h1 className={pageHeaderCls}>Tools</h1>
      <p className={pageSubCls}>Public tools. No signup, no saving. Your file lives only in your browser session and temp storage, then it is deleted.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/tool/pdf-editor" className={`${cardCls} block transition hover:border-border-bright`}>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 border border-accent/20 text-accent">
              <FileText className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold text-text-primary">PDF Text Editor</span>
          </div>
          <p className="mt-3 text-sm text-text-secondary">
            Edit text in any PDF like Word. Paragraphs reflow, lines move down, images shift. Soft breaks auto, hard breaks you control.
          </p>
          <div className="mt-3 flex items-center gap-1 text-sm font-medium text-accent">
            Open editor <ArrowRight className="h-4 w-4" />
          </div>
        </Link>
        <div className={`${cardCls} opacity-60`}>
          <div className="text-lg font-semibold text-text-primary">More tools coming</div>
          <p className="mt-1 text-sm text-text-secondary">We will add tools here one by one in the same /tool shell.</p>
        </div>
      </div>
    </div>
  );
}