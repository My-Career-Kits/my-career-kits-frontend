import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-outfit)", "sans-serif"],
      },
      fontSize: {
        /* ── Larger, more readable scale ──
           Each size is ~6–12% bigger than Tailwind defaults, with
           tuned line-height and letter-spacing so nothing feels
           cramped or loose. */
        xs: [
          "0.8125rem", // 13px  (was 12px)
          { lineHeight: "1.5", letterSpacing: "0.01em" },
        ],
        sm: [
          "0.9375rem", // 15px  (was ~13px)
          { lineHeight: "1.5", letterSpacing: "0" },
        ],
        base: [
          "1.0625rem", // 17px  (was 15px)
          { lineHeight: "1.6", letterSpacing: "-0.01em" },
        ],
        lg: [
          "1.1875rem", // 19px  (was ~17px)
          { lineHeight: "1.5", letterSpacing: "-0.01em" },
        ],
        xl: [
          "1.375rem", // 22px  (was ~19px)
          { lineHeight: "1.3", letterSpacing: "-0.02em" },
        ],
        "2xl": [
          "1.625rem", // 26px  (was ~22px)
          { lineHeight: "1.25", letterSpacing: "-0.02em" },
        ],
        "3xl": [
          "1.9375rem", // 31px  (was ~28px)
          { lineHeight: "1.2", letterSpacing: "-0.02em" },
        ],
        "4xl": [
          "2.375rem", // 38px  (was ~34px)
          { lineHeight: "1.15", letterSpacing: "-0.025em" },
        ],
        "5xl": [
          "3rem", // 48px
          { lineHeight: "1.1", letterSpacing: "-0.03em" },
        ],
      },
      colors: {
        background: "var(--background)",
        surface: "var(--surface)",
        "surface-elevated": "var(--surface-elevated)",
        border: "var(--border)",
        "border-bright": "var(--border-bright)",
        accent: "var(--accent)",
        "accent-dark": "var(--accent-dark)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-tertiary": "var(--text-tertiary)",
      },
    },
  },
  plugins: [],
};

export default config;