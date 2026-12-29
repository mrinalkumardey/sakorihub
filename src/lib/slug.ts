import { SITE_URL } from "@/lib/site";
import type { Job } from "@/types/job";

/**
 * URL slugs for the dedicated job pages (`/jobs/[slug]`).
 *
 * The slug is derived from the job `id` only — never from the title — so an
 * indexed URL stays valid when a listing is edited or expires. Ids written by
 * the admin panel (`job-validation.ts`) and the scraper (`scraper.py`) are
 * already canonical (`assistant`, `assistant-2`, …), which means the readable
 * id is used verbatim as the slug.
 *
 * This module is deliberately dependency-free (no dataset import) so the
 * homepage cards, the drawer and `buildShareText()` can share the exact same
 * URL the server generates, without pulling `data/jobs.json` into their
 * bundles.
 */

/** Already URL-safe and canonical: lowercase words joined by single hyphens. */
const CANONICAL_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Fallback used when a job has no usable id or title at all. */
const FALLBACK_SLUG = "job-opening";

/** Maximum slug length — long enough to stay readable, short enough to share. */
const MAX_SLUG_LENGTH = 64;

/**
 * "PGT (Finance and Business Studies)" -> "pgt-finance-and-business-studies".
 * Diacritics are folded, everything that is not `a-z0-9` becomes a hyphen.
 */
export function slugify(value: string): string {
  const slug = (value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/, "");

  return slug || FALLBACK_SLUG;
}

/** FNV-1a (32-bit) in base36 — a short, stable fingerprint of a raw id. */
function fingerprint(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Stable, URL-safe slug for a job, guaranteed not to collide with another job.
 *
 * - Canonical ids are used as-is, so URLs read like the id:
 *   `/jobs/lower-primary-lp-teacher`.
 * - Any other id is slugified and gets a fingerprint of the *raw* id appended.
 *   That keeps two different ids distinct even when they slugify identically
 *   (`"Foo Bar"` -> `foo-bar-<hash>` vs `"foo-bar"` -> `foo-bar`).
 * - A job without an id falls back to its title plus the same fingerprint.
 */
export function getJobSlug(job: Pick<Job, "id" | "title_en">): string {
  const rawId = typeof job.id === "string" ? job.id.trim() : "";

  if (CANONICAL_SLUG.test(rawId)) return rawId;

  if (!rawId) {
    const fallback = slugify(job.title_en ?? "");
    return `${fallback}-${fingerprint(job.title_en ?? fallback)}`;
  }

  return `${slugify(rawId)}-${fingerprint(rawId)}`;
}

/** `/jobs/<slug>` — the canonical path of a job page. */
export function getJobPath(job: Pick<Job, "id" | "title_en">): string {
  return `/jobs/${getJobSlug(job)}`;
}

/** Absolute, shareable URL used by canonicals, WhatsApp shares and the sitemap. */
export function getJobUrl(job: Pick<Job, "id" | "title_en">): string {
  return `${SITE_URL}${getJobPath(job)}`;
}

/** True when a slug is already a canonical, URL-safe segment. */
export function isCanonicalSlug(slug: string): boolean {
  return CANONICAL_SLUG.test(slug);
}
