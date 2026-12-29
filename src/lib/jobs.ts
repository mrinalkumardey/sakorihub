import jobsData from "../../data/jobs.json";
import { getJobSlug } from "@/lib/slug";
import {
  isJobActive,
  sortJobsByDeadline,
  todayIso as getTodayIso,
  type Job,
  type JobCategory,
} from "@/types/job";

/**
 * Server-side access to `data/jobs.json` for the dedicated job pages.
 *
 * Everything here reads the bundled dataset directly (never the admin write
 * path), so `generateStaticParams()`, `generateMetadata()`, the sitemap and the
 * page body all agree on the same snapshot at build time. The homepage keeps
 * its own import — this module only adds the slug lookup layer on top.
 */

/** Every listing in `data/jobs.json` — active and closed alike. */
export const ALL_JOBS = jobsData as Job[];

/**
 * Slug → job and id → slug lookup tables, built once from the dataset.
 *
 * `getJobSlug()` is already collision-free by construction; the numeric suffix
 * guard only exists so that corrupt/hand-edited data can never make one listing
 * silently shadow another's page.
 */
const JOBS_BY_SLUG = new Map<string, Job>();
const SLUG_BY_ID = new Map<string, string>();

for (const job of ALL_JOBS) {
  const base = getJobSlug(job);
  let slug = base;
  let suffix = 2;

  while (JOBS_BY_SLUG.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  JOBS_BY_SLUG.set(slug, job);
  SLUG_BY_ID.set(job.id, slug);
}

/** Every `/jobs/[slug]` segment for the listings, active and closed. */
export function getAllJobSlugs(): string[] {
  return Array.from(JOBS_BY_SLUG.keys());
}

/** Resolve a URL slug back to its job (active or closed), or `null`. */
export function getJobBySlug(slug: string): Job | null {
  return JOBS_BY_SLUG.get(slug) ?? null;
}

/** The slug a job is served under (same as `getJobSlug` unless data collided). */
export function getJobSlugById(id: string): string | null {
  return SLUG_BY_ID.get(id) ?? null;
}

/** Compact shape for links to other openings — avoids shipping full jobs. */
export interface JobSummary {
  slug: string;
  title_en: string;
  title_as: string;
  organization: string;
  category: JobCategory;
  location: string;
  vacancies: string;
  last_date: string;
  last_date_pending?: boolean;
}

export function toJobSummary(job: Job): JobSummary {
  return {
    slug: SLUG_BY_ID.get(job.id) ?? getJobSlug(job),
    title_en: job.title_en,
    title_as: job.title_as,
    organization: job.organization,
    category: job.category,
    location: job.location,
    vacancies: job.vacancies,
    last_date: job.last_date,
    ...(job.last_date_pending ? { last_date_pending: true } : {}),
  };
}

/**
 * Other openings in the same category, sitting active at build time and sorted
 * closing-soonest first. The page renders the first few still-active ones, so a
 * sibling that expired after the build is never promoted as "related".
 */
export function getRelatedJobs(job: Job, limit = 6): JobSummary[] {
  const today = getTodayIso();

  return sortJobsByDeadline(
    ALL_JOBS.filter(
      (candidate) =>
        candidate.id !== job.id && candidate.category === job.category,
    ),
    today,
  )
    .filter((candidate) => isJobActive(candidate, today))
    .slice(0, limit)
    .map(toJobSummary);
}
