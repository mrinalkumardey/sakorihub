import type { DeadlineState, JobCategory } from "@/types/job";

/**
 * Shared Tailwind class recipes for job surfaces (cards, drawer, job page).
 * Keeping them in one place means a category always keeps the same accent
 * colour and a deadline pill always keeps the same tone.
 */

export interface CategoryAccent {
  /** Category pill: border + soft tint + text. */
  badge: string;
  /** Monogram square: border + soft tint + text + ring. */
  monogram: string;
  /** Left rail colour on its own. */
  edge: string;
  /** Left rail on cards, with its hover tone. */
  left: string;
  /** Solid accent for small bars and dots. */
  rail: string;
}

/**
 * Category accents so listings are scannable at a glance: the 4px left edge,
 * the monogram square (soft tint + ring) and the category pill all share the
 * same tone.
 */
export const CATEGORY_ACCENTS: Record<JobCategory, CategoryAccent> = {
  "Assam Govt": {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    monogram:
      "border-emerald-200 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    edge: "border-l-emerald-500",
    left: "border-l-emerald-500 hover:border-l-emerald-600",
    rail: "bg-emerald-500",
  },
  "Central / PSU": {
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    monogram:
      "border-indigo-200 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100",
    edge: "border-l-indigo-500",
    left: "border-l-indigo-500 hover:border-l-indigo-600",
    rail: "bg-indigo-500",
  },
  "Private & Banking": {
    badge: "border-teal-200 bg-teal-50 text-teal-800",
    monogram: "border-teal-200 bg-teal-50 text-teal-700 ring-1 ring-teal-100",
    edge: "border-l-teal-500",
    left: "border-l-teal-500 hover:border-l-teal-600",
    rail: "bg-teal-500",
  },
  "Walk-in": {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    monogram: "border-amber-200 bg-amber-50 text-amber-700 ring-1 ring-amber-100",
    edge: "border-l-amber-500",
    left: "border-l-amber-500 hover:border-l-amber-600",
    rail: "bg-amber-500",
  },
};

/** Unknown categories fall back to the Assam Govt emerald tone. */
export function categoryAccent(category: JobCategory): CategoryAccent {
  return CATEGORY_ACCENTS[category] ?? CATEGORY_ACCENTS["Assam Govt"];
}

/** Expired posts get a muted slate edge so they read differently from open ones. */
export const CLOSED_RAIL = "border-l-slate-300";

/** Emerald when there is time, amber at <= 5 days, red on the last day. */
export const DEADLINE_TONES: Record<DeadlineState, string> = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  soon: "border-amber-300 bg-amber-50 text-amber-800",
  today: "border-red-300 bg-red-50 text-red-700",
  closed: "border-slate-300 bg-slate-100 text-slate-600",
  pending: "border-slate-300 bg-slate-50 text-slate-700",
};
