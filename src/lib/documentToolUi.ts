// src/lib/documentToolUi.ts
//
// Single source of truth for text size, color, and spacing across the
// "document tools" -- Resume AND Cover Letter. Change a value here once
// and every page / component that imports it stays in sync -- no more
// hunting through individual files to fix a font size or button color.
//
// Naming note: this is intentionally NOT "resumeUi.ts". Resume and Cover
// Letter already share near-identical generate/upload/edit/preview
// layouts, so they share this one file. If a future tool (e.g. Jobs)
// needs its own tokens, give it its own file (e.g. jobsUi.ts) rather than
// dumping unrelated styles in here.

export const inputCls = (hasError = false) =>
  `w-full bg-background border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary/60 focus:border-accent focus:outline-none focus:shadow-[0_0_0_4px_rgba(0,194,255,0.08)] transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
    hasError ? "border-danger bg-danger/5" : "border-border hover:border-border-bright"
  }`;

export const labelCls = "block text-sm font-medium text-text-secondary mb-2";
export const errorTextCls = "mt-1.5 text-xs text-danger font-medium";

// Buttons
export const btnPrimaryCls =
  "px-5 py-2.5 rounded-lg bg-accent text-black text-sm font-semibold hover:bg-accent-dark transition-colors shadow-[0_0_20px_rgba(0,194,255,0.3)] disabled:opacity-50 disabled:pointer-events-none";

export const btnSecondaryCls =
  "px-5 py-2.5 rounded-lg border border-border bg-background text-text-secondary hover:text-text-primary hover:border-border-bright transition-all text-sm font-semibold";

export const btnGhostCls =
  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all";

export const btnAccentGhostCls =
  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all";

export const btnDangerGhostCls =
  "flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white/[0.04] text-text-secondary hover:text-danger hover:bg-danger/10 transition-all";

// Compact versions (detail-page sidebars, dense rows)
export const btnGhostSmCls =
  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-text-primary hover:bg-white/[0.08] transition-all";

export const btnAccentGhostSmCls =
  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-text-secondary hover:text-accent hover:bg-accent/10 transition-all";

export const btnDangerOutlineCls =
  "flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-danger/40 hover:bg-danger/10 text-danger text-sm font-medium transition-all disabled:opacity-50";

// Full-width form submit button (generate / upload pages)
export const submitBtnCls =
  "w-full py-3 rounded-xl bg-accent text-black font-semibold text-sm hover:bg-accent-dark active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(0,194,255,0.25)] disabled:opacity-70 disabled:pointer-events-none";

// Cards
export const cardCls = "rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm";
export const cardTightCls = "rounded-xl border border-border bg-surface p-6";
export const cardSmCls = "rounded-xl border border-border bg-surface p-5";
export const subCardCls = "rounded-xl border border-border bg-background/50 p-4";

// Page header block (h1 + subtitle), used on every tool page
export const pageHeaderCls = "text-2xl font-bold text-text-primary tracking-tight";
export const pageSubCls = "text-text-secondary mt-1 text-sm";

// Badges
export const badgeMutedCls =
  "px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary";
export const badgeMutedXsCls =
  "px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-white/[0.06] text-text-tertiary";
