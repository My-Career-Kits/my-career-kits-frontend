import { STRONG_VERBS, PASSIVE_PHRASES } from "./marketing-data";

export function bandForScore(score: number) {
  if (score >= 90) return { color: "#10B981", label: "Exceptional", className: "text-success" };
  if (score >= 75) return { color: "#00C2FF", label: "Strong", className: "text-accent" };
  if (score >= 60) return { color: "#F59E0B", label: "Average", className: "text-warning" };
  return { color: "#EF4444", label: "Needs work", className: "text-danger" };
}

export function scoreBullet(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return { score: 0, hasNumber: false, hasVerb: false, goodLength: false, noPassive: true };
  const lower = trimmed.toLowerCase();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const hasNumber = /\d/.test(trimmed);
  const firstWord = words[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "";
  const hasVerb = STRONG_VERBS.includes(firstWord);
  const goodLength = words.length >= 8 && words.length <= 30;
  const noPassive = !PASSIVE_PHRASES.some((p) => lower.includes(p));
  let score = 40;
  if (hasNumber) score += 20;
  if (hasVerb) score += 20;
  if (goodLength) score += 10;
  if (!noPassive) score -= 15;
  score = Math.max(0, Math.min(100, score));
  return { score, hasNumber, hasVerb, goodLength, noPassive };
}
