import {
  JOB_CATEGORIES,
  type Job,
  type JobCategory,
  type JobSource,
} from "@/types/job";

/**
 * Server-side validation for admin submissions. Nothing reaches
 * `data/jobs.json` without passing through here.
 */

const SHORT = 160;
const MEDIUM = 400;
const URL_MAX = 500;
const MAX_LIST_ITEMS = 8;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type ValidationResult =
  | { ok: true; job: Job }
  | { ok: false; errors: string[] };

export interface ValidateJobOptions {
  /** Existing ids — used to generate a collision-free id for new entries. */
  existingIds?: string[];
  /** Set when updating: the id stays stable. */
  currentId?: string;
  /** Defaults to "manual"; editing an auto entry in /admin promotes it. */
  source?: JobSource;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

/** Accepts a textarea string (one item per line) or an array of strings. */
function lines(value: unknown): string[] {
  const items = Array.isArray(value)
    ? value.map((item) => text(item))
    : typeof value === "string"
      ? value.split(/\r?\n/).map((line) => text(line))
      : [];

  return items.filter(Boolean).slice(0, MAX_LIST_ITEMS);
}

function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
  return slug || "job-opening";
}

function uniqueId(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  for (let suffix = 2; suffix <= 999; suffix += 1) {
    const candidate = `${base}-${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

/* --------------------------- field helpers -------------------------- */

function requireText(
  value: string,
  label: string,
  max: number,
  errors: string[],
): string {
  if (!value) errors.push(`${label} is required.`);
  else if (value.length > max) {
    errors.push(`${label} must be ${max} characters or fewer.`);
  }
  return value;
}

function requireDate(value: string, label: string, errors: string[]): string {
  if (!value) errors.push(`${label} is required.`);
  else if (!isIsoDate(value)) {
    errors.push(`${label} must be a valid YYYY-MM-DD date.`);
  }
  return value;
}

function requireUrl(value: string, label: string, errors: string[]): string {
  if (!value) errors.push(`${label} is required.`);
  else if (value.length > URL_MAX) errors.push(`${label} is too long.`);
  else if (!isHttpUrl(value)) {
    errors.push(`${label} must start with http:// or https://.`);
  }
  return value;
}

function requireList(value: string[], label: string, errors: string[]): string[] {
  if (value.length === 0) errors.push(`Add at least one line for ${label}.`);
  return value;
}

/* ------------------------------ validator --------------------------- */

export function validateJobInput(
  input: unknown,
  options: ValidateJobOptions = {},
): ValidationResult {
  const errors: string[] = [];
  const draft = (input ?? {}) as Record<string, unknown>;

  const titleEn = requireText(text(draft.title_en), "Title (English)", SHORT, errors);
  const titleAs = requireText(text(draft.title_as), "Title (Assamese)", SHORT, errors);
  const organization = requireText(text(draft.organization), "Organisation", SHORT, errors);

  const categoryRaw = text(draft.category);
  const validCategories = JOB_CATEGORIES as readonly string[];
  if (!validCategories.includes(categoryRaw)) {
    errors.push(`Category must be one of: ${JOB_CATEGORIES.join(", ")}.`);
  }
  const category: JobCategory = validCategories.includes(categoryRaw)
    ? (categoryRaw as JobCategory)
    : JOB_CATEGORIES[0];

  const vacancies = requireText(text(draft.vacancies), "Vacancies", SHORT, errors);
  const location = requireText(text(draft.location), "District / location", SHORT, errors);
  const qualificationLevel = requireText(
    text(draft.qualification_level),
    "Qualification level",
    SHORT,
    errors,
  );
  const qualificationTextEn = requireText(
    text(draft.qualification_text_en),
    "Qualification (English)",
    MEDIUM,
    errors,
  );
  const qualificationTextAs = requireText(
    text(draft.qualification_text_as),
    "Qualification (Assamese)",
    MEDIUM,
    errors,
  );
  const remuneration = requireText(text(draft.remuneration), "Remuneration", MEDIUM, errors);
  const ageLimit = requireText(text(draft.age_limit), "Age limit", MEDIUM, errors);
  const applicationFee = requireText(
    text(draft.application_fee),
    "Application fee",
    MEDIUM,
    errors,
  );

  const startDate = requireDate(text(draft.start_date), "Opening date", errors);
  const lastDate = requireDate(text(draft.last_date), "Last date", errors);
  if (isIsoDate(startDate) && isIsoDate(lastDate) && lastDate < startDate) {
    errors.push("Last date cannot be before the opening date.");
  }

  // Optional marker: the exact last date is not confirmed yet (the stored date
  // is then only a placeholder and the UI shows "date to be announced").
  const lastDatePending =
    draft.last_date_pending === true || draft.last_date_pending === "true";

  const selectionEn = requireText(
    text(draft.selection_process_en),
    "Selection process (English)",
    MEDIUM,
    errors,
  );
  const selectionAs = requireText(
    text(draft.selection_process_as),
    "Selection process (Assamese)",
    MEDIUM,
    errors,
  );

  const summaryEn = requireList(lines(draft.summary_en), "Summary (English)", errors);
  const summaryAs = requireList(lines(draft.summary_as), "Summary (Assamese)", errors);
  const howToEn = requireList(lines(draft.how_to_apply_en), "How to apply (English)", errors);
  const howToAs = requireList(lines(draft.how_to_apply_as), "How to apply (Assamese)", errors);

  const applyUrl = requireUrl(text(draft.official_apply_url), "Official apply URL", errors);
  const pdfUrl = requireUrl(text(draft.official_pdf_url), "Official notification URL", errors);

  const postedAt = requireDate(
    text(draft.posted_at) || new Date().toISOString().slice(0, 10),
    "Posted date",
    errors,
  );

  if (errors.length > 0) return { ok: false, errors };

  const taken = new Set(options.existingIds ?? []);
  if (options.currentId) taken.delete(options.currentId);
  const id = options.currentId ?? uniqueId(slugify(titleEn), taken);

  const job: Job = {
    id,
    title_en: titleEn,
    title_as: titleAs,
    organization,
    category,
    vacancies,
    location,
    qualification_level: qualificationLevel,
    qualification_text_en: qualificationTextEn,
    qualification_text_as: qualificationTextAs,
    remuneration,
    age_limit: ageLimit,
    application_fee: applicationFee,
    start_date: startDate,
    last_date: lastDate,
    ...(lastDatePending ? { last_date_pending: true } : {}),
    selection_process_en: selectionEn,
    selection_process_as: selectionAs,
    summary_en: summaryEn,
    summary_as: summaryAs,
    how_to_apply_en: howToEn,
    how_to_apply_as: howToAs,
    official_apply_url: applyUrl,
    official_pdf_url: pdfUrl,
    posted_at: postedAt,
    source: options.source ?? "manual",
  };

  return { ok: true, job };
}
