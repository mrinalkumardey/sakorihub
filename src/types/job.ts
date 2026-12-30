/**
 * SakoriHub — job model.
 * Mirrors `data/jobs.json` field-for-field (see the sample dataset).
 */

export const JOB_CATEGORIES = [
  "Assam Govt",
  "Private & Banking",
  "Walk-in",
  "Central / PSU",
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

/** "All" is a UI-only value, never stored on a job. */
export type CategoryFilter = "All" | JobCategory;

export const CATEGORY_FILTERS: CategoryFilter[] = ["All", ...JOB_CATEGORIES];

/**
 * Where an entry came from. Anything that is not explicitly `"auto"` counts as
 * manual, and the scraper never edits or prunes manual entries.
 */
export type JobSource = "manual" | "auto";

export interface Job {
  id: string;
  title_en: string;
  title_as: string;
  organization: string;
  category: JobCategory;
  vacancies: string;
  location: string;
  qualification_level: string;
  qualification_text_en: string;
  qualification_text_as: string;
  remuneration: string;
  age_limit: string;
  application_fee: string;
  start_date: string;
  last_date: string;
  /**
   * Optional. True when the source never stated a last date: `last_date` is then
   * a placeholder window and the UI shows a neutral "date to be announced" label
   * instead of a countdown.
   */
  last_date_pending?: boolean;
  selection_process_en: string;
  selection_process_as: string;
  summary_en: string[];
  summary_as: string[];
  how_to_apply_en: string[];
  how_to_apply_as: string[];
  official_apply_url: string;
  official_pdf_url: string;
  posted_at: string;
  /** Optional: written by the admin panel ("manual") or the scraper bot ("auto"). */
  source?: JobSource;
}

/* ------------------------------------------------------------------ *
 * Date helpers — all dates are plain `YYYY-MM-DD` strings, compared in
 * UTC so the result never shifts with the visitor's timezone.
 * ------------------------------------------------------------------ */

const MS_PER_DAY = 86_400_000;

function isoToUtcMs(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return Number.NaN;
  return Date.UTC(year, month - 1, day);
}

/** Local (not UTC) calendar date of `date` as `YYYY-MM-DD`. */
export function todayIso(date: Date = new Date()): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Whole days from `todayIso` until `dateIso`. Negative once the date has passed. */
export function daysUntil(dateIso: string, today: string): number {
  const target = isoToUtcMs(dateIso);
  const base = isoToUtcMs(today);
  if (Number.isNaN(target) || Number.isNaN(base)) return 0;
  return Math.round((target - base) / MS_PER_DAY);
}

export type DeadlineState = "open" | "soon" | "today" | "closed" | "pending";

export interface DeadlineInfo {
  /** Days remaining; 0 means the last date is today, NaN when the date is pending. */
  daysLeft: number;
  state: DeadlineState;
}

/** Amber at <= 5 days, red on the last day, muted once closed. */
export const SOON_THRESHOLD_DAYS = 5;

/** True when the job has no confirmed last date yet. */
export function isLastDatePending(job: Job): boolean {
  return job.last_date_pending === true;
}

export function getDeadline(lastDate: string, today: string): DeadlineInfo {
  const daysLeft = daysUntil(lastDate, today);
  if (daysLeft < 0) return { daysLeft, state: "closed" };
  if (daysLeft === 0) return { daysLeft, state: "today" };
  if (daysLeft <= SOON_THRESHOLD_DAYS) return { daysLeft, state: "soon" };
  return { daysLeft, state: "open" };
}

/**
 * Deadline for a whole job: a pending last date never produces a countdown (the
 * stored `last_date` is only a placeholder window in that case).
 */
export function getJobDeadline(job: Job, today: string): DeadlineInfo {
  if (isLastDatePending(job)) {
    return { daysLeft: Number.NaN, state: "pending" };
  }
  return getDeadline(job.last_date, today);
}

/** Openings that can still be applied to (a pending last date counts as open). */
export function isJobActive(job: Job, today: string): boolean {
  const { state } = getJobDeadline(job, today);
  return state !== "closed";
}

/** How many days a freshly posted opening keeps its "NEW" badge. */
export const NEW_JOB_WINDOW_DAYS = 3;

/**
 * True for an active opening posted within the last `NEW_JOB_WINDOW_DAYS` days
 * (`posted_at` compared against `today`). Closed openings never qualify, and a
 * future-dated `posted_at` — possible when the scraper's clock runs ahead of the
 * visitor's — counts as new as well.
 */
export function isNewJob(job: Job, today: string): boolean {
  if (!isJobActive(job, today)) return false;

  const posted = isoToUtcMs(job.posted_at);
  const base = isoToUtcMs(today);
  if (Number.isNaN(posted) || Number.isNaN(base)) return false;

  const ageDays = Math.round((base - posted) / MS_PER_DAY);
  return ageDays <= NEW_JOB_WINDOW_DAYS;
}

/**
 * Homepage feed order.
 *
 * Active openings come first, newest `posted_at` on top, so a freshly added or
 * scraped listing always lands at the start of the grid instead of the bottom.
 * Ties fall back to the soonest confirmed `last_date` (a pending date sorts after
 * every real one) and finally to the original dataset order. Closed openings
 * close out the list, most recently closed first.
 */
export function sortJobsForFeed(jobs: Job[], today: string): Job[] {
  const deadlineRank = (job: Job): number => {
    const { daysLeft, state } = getJobDeadline(job, today);
    if (state === "pending") return Number.MAX_SAFE_INTEGER;
    return daysLeft;
  };

  return [...jobs].sort((a, b) => {
    const activeA = isJobActive(a, today);
    const activeB = isJobActive(b, today);
    if (activeA !== activeB) return activeA ? -1 : 1;

    if (activeA) {
      const posted = b.posted_at.localeCompare(a.posted_at);
      if (posted !== 0) return posted;

      const deadline = deadlineRank(a) - deadlineRank(b);
      if (deadline !== 0) return deadline;
    } else {
      const closed = b.last_date.localeCompare(a.last_date);
      if (closed !== 0) return closed;
    }

    // Array#sort is stable, so equal entries keep the dataset order.
    return 0;
  });
}

/**
 * Closing-soonest first, then openings whose last date is still pending, with
 * closed openings last. Ties fall back to the most recently posted job.
 */
export function sortJobsByDeadline(jobs: Job[], today: string): Job[] {
  const rank = (job: Job): number => {
    const { daysLeft, state } = getJobDeadline(job, today);
    if (state === "closed") return Number.MAX_SAFE_INTEGER;
    if (state === "pending") return Number.MAX_SAFE_INTEGER / 2;
    return daysLeft;
  };

  return [...jobs].sort((a, b) => {
    const difference = rank(a) - rank(b);
    if (difference !== 0) return difference;
    return b.posted_at.localeCompare(a.posted_at);
  });
}

/**
 * Number of posts mentioned in a `vacancies` field ("18 Posts" -> 18).
 * Returns 0 for free-text values such as "As per notification".
 */
export function parseVacancies(value: string): number {
  const match = /(\d[\d,]*)/.exec(value ?? "");
  if (!match) return 0;

  const amount = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

/** "District Judiciary, Kamrup (Metro)" -> "DJ", "HDFC Bank" -> "HB". */
export function initialsOf(organization: string): string {
  const words = organization
    .split(/\s+/)
    .map((word) => word.replace(/^[^0-9A-Za-z\u0980-\u09FF]+/, ""))
    .filter((word) => word.length > 0);

  if (words.length === 0) return "SH";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Placeholder the scraper writes into `official_apply_url` / `official_pdf_url`
 * when an opening has no online destination yet (offline walk-ins, email-only
 * applications, newspaper ads). The UI shows a "link will be updated soon" note
 * instead of sending people to the site root.
 */
export const PENDING_LINK = "https://sakorihub.com";

/** True when a link is the bare SakoriHub placeholder (no specific path). */
export function isPendingLink(url: string | null | undefined): boolean {
  if (!url) return false;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host !== "sakorihub.com") return false;

    // "https://sakorihub.com", "https://sakorihub.com/" and "?utm=..." all count;
    // any real path (e.g. /jobs/xyz) would not.
    return parsed.pathname.replace(/\/+$/, "") === "";
  } catch {
    return false;
  }
}
