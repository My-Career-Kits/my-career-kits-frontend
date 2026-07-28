"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { buildGoogleAuthUrl } from "@/lib/googleAuth";
import { useAuth } from "@/hooks/useAuth";
import { parseBackendError } from "@/lib/api";

export default function GoogleAuthButton() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isProcessingRef = useRef(false); // guards against duplicate postMessage handling

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.source !== "google-auth-callback") return;
      if (isProcessingRef.current) return; // ignore duplicate messages
      isProcessingRef.current = true;

      if (pollRef.current) clearInterval(pollRef.current);
      popupRef.current?.close();

      const { code, error } = event.data;

      if (error || !code) {
        setErrorMsg(error ? `Google sign-in failed: ${error}` : "No authorization code received.");
        setIsLoading(false);
        isProcessingRef.current = false;
        return;
      }

      try {
        await loginWithGoogle(code);
        router.push("/dashboard");
      } catch (err) {
        const parsed = parseBackendError(err);
        console.error("Google login exchange failed:", err);
        setErrorMsg(parsed);
        setIsLoading(false);
      } finally {
        isProcessingRef.current = false;
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [loginWithGoogle, router]);

  const handleClick = () => {
    setErrorMsg(null);
    setIsLoading(true);
    const width = 480;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    popupRef.current = window.open(
      buildGoogleAuthUrl(),
      "google-oauth",
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (!popupRef.current) {
      setErrorMsg("Popup blocked. Please allow popups for this site.");
      setIsLoading(false);
      return;
    }

    pollRef.current = setInterval(() => {
      if (popupRef.current?.closed) {
        clearInterval(pollRef.current!);
        setIsLoading(false);
      }
    }, 500);
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className="w-full py-2.5 rounded-lg bg-background border border-border text-text-primary text-sm font-medium hover:border-accent/40 hover:bg-accent/5 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.93z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
        )}
        {isLoading ? "Waiting for Google…" : "Continue with Google"}
      </button>
      {errorMsg && (
        <p className="text-xs text-red-500 text-center">{errorMsg}</p>
      )}
    </div>
  );
}