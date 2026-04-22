import { Severity } from "./types";

export const SEVERITY_BADGE: Record<Severity, string> = {
  high:   "bg-red-900/40    text-red-400    ring-1 ring-red-500/30",
  medium: "bg-amber-900/40  text-amber-400  ring-1 ring-amber-500/30",
  low:    "bg-slate-800     text-slate-400  ring-1 ring-slate-600/30",
};

export const SEVERITY_DOT: Record<Severity, string> = {
  high:   "bg-red-500",
  medium: "bg-amber-400",
  low:    "bg-slate-500",
};

export const EFFORT_BADGE: Record<string, string> = {
  low:    "bg-emerald-900/40 text-emerald-400 ring-1 ring-emerald-500/30",
  medium: "bg-blue-900/40   text-blue-400   ring-1 ring-blue-500/30",
  high:   "bg-purple-900/40 text-purple-400  ring-1 ring-purple-500/30",
};

export const ASSESSMENT_COLOR: Record<string, string> = {
  excellent: "text-emerald-400 bg-emerald-900/30 border-emerald-700/40",
  good:      "text-blue-400   bg-blue-900/30   border-blue-700/40",
  fair:      "text-amber-400  bg-amber-900/30  border-amber-700/40",
  poor:      "text-red-400    bg-red-900/30    border-red-700/40",
  critical:  "text-red-300    bg-red-950/60    border-red-600/60",
};

export const RISK_COLOR: Record<string, string> = {
  low:      "text-emerald-400",
  medium:   "text-amber-400",
  high:     "text-red-400",
  critical: "text-red-300",
};

export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 65) return "text-blue-400";
  if (score >= 50) return "text-amber-400";
  return "text-red-400";
}

export function scoreBarColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 65) return "bg-blue-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

export function limitColor(pct: number): string {
  if (pct >= 90) return "bg-red-500";
  if (pct >= 70) return "bg-amber-400";
  return "bg-emerald-500";
}

export function formatMB(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb} MB`;
}
