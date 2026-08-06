"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Sparkles, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { parseBackendError } from "@/lib/api";
import FormErrorBanner from "@/components/shared/FormErrorBanner";

function CompleteHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithGoogle } = useAuth();
  const hasRun = useRef(false); // guard against StrictMode / refresh re-running with a spent code

  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
      router.replace(`/login?error=${encodeURIComponent(error)}`);
      return;
    }

    if (!code) {
      router.replace("/login?error=missing_code");
      return;
    }

    (async () => {
      try {
        await loginWithGoogle(code);
        router.push("/dashboard");
      } catch (err) {
        console.error("Google login exchange failed:", err);
        setErrorMsg(parseBackendError(err));
        setStatus("error");
      }
    })();
  }, [searchParams, loginWithGoogle, router]);

  if (status === "error") {
    return (
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">
            Sign-in didn&apos;t complete
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            We couldn&apos;t finish signing you in with Google.
          </p>
        </div>
        {errorMsg && <FormErrorBanner message={errorMsg} />}
        <Link
          href="/login"
          className="mt-6 block w-full text-center py-2.5 rounded-lg bg-accent text-black font-semibold hover:bg-accent-dark transition-all shadow-[0_0_20px_rgba(0,194,255,0.3)] hover:shadow-[0_0_30px_rgba(0,194,255,0.5)]"
        >
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 flex flex-col items-center justify-center min-h-[280px] gap-3">
      <Loader2 className="w-6 h-6 text-accent animate-spin" />
      <p className="text-sm text-text-secondary">Completing sign in…</p>
    </div>
  );
}

export default function GoogleCompletePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-accent/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-500/5 rounded-full blur-[100px]" />

      <div className="relative z-10 w-full max-w-md">
        <Suspense
          fallback={
            <div className="bg-surface border border-border rounded-2xl p-6 flex items-center justify-center min-h-[280px]">
              <Loader2 className="w-6 h-6 text-accent animate-spin" />
            </div>
          }
        >
          <CompleteHandler />
        </Suspense>
      </div>
    </div>
  );
}