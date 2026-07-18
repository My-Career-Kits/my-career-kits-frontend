"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { Shimmer } from "./Shimmer";

type ThemeName = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.classList.contains("light") ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next: ThemeName = theme === "light" ? "dark" : "light";
    const root = document.documentElement;
    root.classList.remove("dark", "light", "system");
    root.classList.add(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // localStorage unavailable — theme still applies for this session
    }
    setTheme(next);
  };

  if (theme === null) return <Shimmer className="h-9 w-9 rounded-lg" />;

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      aria-label="Toggle color theme"
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-tertiary transition-colors hover:border-border-bright hover:text-text-secondary"
    >
      {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </motion.button>
  );
}