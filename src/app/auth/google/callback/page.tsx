"use client";
import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function CallbackHandler() {
  const searchParams = useSearchParams();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (window.opener) {
      window.opener.postMessage(
        { source: "google-auth-callback", code, error },
        window.location.origin
      );
      // give the message loop a tick to actually dispatch before the tab closes
      setTimeout(() => window.close(), 100);
    } else {
      // Not opened as a popup (direct nav, opener blocked, refreshed tab, etc.)
      // Fall back to a full-page redirect so the user isn't stuck on a spinner.
      const target = error
        ? `/login?error=${encodeURIComponent(error)}`
        : code
        ? `/auth/google/complete?code=${encodeURIComponent(code)}`
        : "/login?error=missing_code";
      window.location.replace(target);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
        <p className="text-sm text-text-secondary">Completing sign in…</p>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}