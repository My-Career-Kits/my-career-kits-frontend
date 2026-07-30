"use client";
import dynamic from "next/dynamic";
import { Toaster } from "sonner";
import QueryProvider from "@/providers/QueryProvider";
import AuthProvider from "@/providers/AuthProvider";
const ThemeProvider = dynamic(() => import("@/providers/ThemeProvider"), {
  ssr: false,
});
export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            closeButton
            toastOptions={{
              style: {
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              },
              classNames: {
                error: '!bg-[var(--danger-bg)] !border-[var(--danger-border)] !text-danger',
                closeButton: '!bg-[var(--danger-bg)] !border-[var(--danger-border)] !text-danger hover:!text-danger',
              },
            }}
          />
        </ThemeProvider>
      </AuthProvider>
    </QueryProvider>
  );
}