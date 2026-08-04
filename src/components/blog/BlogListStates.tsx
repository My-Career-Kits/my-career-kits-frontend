import { FileText, WifiOff } from "lucide-react";

export function BlogEmptyState() {
  return (
    <div className="rounded-lg border border-border bg-surface/20 p-10 text-center">
      <div className="w-9 h-9 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center mx-auto mb-4">
        <FileText className="w-4 h-4 text-accent" />
      </div>
      <h2 className="text-base font-semibold text-text-primary mb-2">No posts published yet</h2>
      <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto mb-6">
        We&apos;re working on our first articles. Check back soon, or reach out if
        there&apos;s something specific you&apos;d like us to cover.
      </p>
      <a
        href="mailto:hello@mycareerkits.com?subject=Blog%20topic%20suggestion"
        className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/15 transition-colors"
      >
        Suggest a topic
      </a>
    </div>
  );
}

export function BlogFetchErrorState() {
  return (
    <div className="rounded-lg border border-danger/20 bg-danger/5 p-10 text-center">
      <div className="w-9 h-9 rounded-lg bg-danger/15 border border-danger/25 flex items-center justify-center mx-auto mb-4">
        <WifiOff className="w-4 h-4 text-danger" />
      </div>
      <h2 className="text-base font-semibold text-text-primary mb-2">
        Couldn&apos;t load posts
      </h2>
      <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto">
        Something went wrong reaching the server. Please refresh the page or try again shortly.
      </p>
    </div>
  );
}