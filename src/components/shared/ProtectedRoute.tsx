"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { AlertTriangle, RefreshCw, ShieldAlert } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If set, the route also requires the authenticated user to have this role. */
  requiredRole?: "author";
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isError, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const hasRequiredRole = !requiredRole || user?.role === requiredRole;

  // Redirect must happen as a side effect, not during render. Only fire
  // once auth state has actually settled (not loading, not a server error) —
  // otherwise we'd redirect on the transient "not authenticated yet" state
  // that exists before the /me/ query resolves.
  useEffect(() => {
    if (!isLoading && !isError && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isError, isAuthenticated, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-danger/10 border border-danger/30 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-danger" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">Server Unavailable</h1>
          <p className="text-sm text-text-secondary mb-8">
            Cannot connect to the server. Please check your connection or try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Brief flash before the redirect effect above fires — intentionally
    // not blank forever, just a one-frame gap while router.replace runs.
    return null;
  }

  // Authenticated, but missing the required role — do NOT redirect to
  // /login (they're already logged in correctly, just not permitted here).
  // Show a clear denial instead. This is UX only: the backend independently
  // re-checks the role on every write, so this screen is not the security
  // boundary — it just avoids showing a broken page to someone who can't
  // use it.
  if (!hasRequiredRole) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-warning/10 border border-warning/30 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-10 h-10 text-warning" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">Access Restricted</h1>
          <p className="text-sm text-text-secondary mb-8">
            You don&apos;t have permission to view this page.
          </p>
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)]"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}