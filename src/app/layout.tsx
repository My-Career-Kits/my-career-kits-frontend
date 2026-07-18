import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import ClientProviders from "@/providers/ClientProviders";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "MyCareerKits — AI-Powered Career Platform",
  description: "Build resumes, find jobs, write cover letters with AI.",
  icons: {
    icon: "/logo-mark.png", // Points to public/logo-mark.png. Change to "/logo.png" if preferred.
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Changed from className="dark" to className="light" — ThemeProvider
    // overwrites this on mount from localStorage, but light is the correct
    // default for first-time visitors and SSR.
    <html lang="en" className="light">
      <body className={`${outfit.variable} font-sans`}>
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}