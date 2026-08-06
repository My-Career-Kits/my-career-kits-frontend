import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import ClientProviders from "@/providers/ClientProviders";
import TitleUpdater from "@/components/shared/TitleUpdater";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap", // Prevents invisible text while font loads
});

export const metadata: Metadata = {
  title: "MyCareerKits | AI-Powered Career Platform",
  description: "Build resumes, find jobs, write cover letters with AI.",
  icons: {
    icon: "/logo-mark.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} font-sans antialiased`}>
        <TitleUpdater />
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}