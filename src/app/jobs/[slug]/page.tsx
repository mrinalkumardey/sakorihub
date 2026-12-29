import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JobDetail from "@/components/JobDetail";
import { formatDate } from "@/lib/i18n";
import { getAllJobSlugs, getJobBySlug, getRelatedJobs } from "@/lib/jobs";
import { SITE_URL } from "@/lib/site";
import {
  getJobDeadline,
  isLastDatePending,
  todayIso,
  type Job,
} from "@/types/job";

/**
 * Dedicated, indexable page for a single opening: `/jobs/[slug]`.
 *
 * The homepage keeps its drawer UX; this page is the permanent, shareable,
 * crawlable destination for every listing — including expired ones, so an
 * indexed URL never breaks when a deadline passes.
 */

interface JobPageProps {
  params: Promise<{ slug: string }>;
}

/** Only the slugs built by `generateStaticParams` exist; anything else 404s. */
export const dynamicParams = false;

/** Pre-build one page per listing — active and closed alike. */
export function generateStaticParams(): { slug: string }[] {
  return getAllJobSlugs().map((slug) => ({ slug }));
}

/* ------------------------------------------------------------------ *
 * Metadata
 * ------------------------------------------------------------------ */

/** One-sentence summary for <meta name="description"> and link previews. */
function jobDescription(job: Job, today: string): string {
  const pending = isLastDatePending(job);
  const closed = getJobDeadline(job, today).state === "closed";

  const lastDate = pending
    ? "last date to be announced"
    : closed
      ? `last date ${formatDate(job.last_date, "en")} (closed)`
      : `last date ${formatDate(job.last_date, "en")}`;

  return `${job.title_en} at ${job.organization}: ${job.vacancies}, ${job.qualification_level} qualification, ${job.location} — ${lastDate}.`;
}

export async function generateMetadata({
  params,
}: JobPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();

  const pageTitle = `${job.title_en} — ${job.organization} | SakoriHub`;
  const description = jobDescription(job, todayIso());
  const url = `${SITE_URL}/jobs/${slug}`;

  return {
    // `absolute` keeps the layout's "%s | SakoriHub" template from appending a
    // second suffix, so the <title> is exactly the string above.
    title: { absolute: pageTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "SakoriHub",
      locale: "en_IN",
      title: pageTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
    },
  };
}

/* ------------------------------------------------------------------ *
 * Structured data (schema.org)
 * ------------------------------------------------------------------ */

/** North-eastern states whose capital/city names appear in `location`. */
const STATE_BY_CITY: Record<string, string> = {
  Shillong: "Meghalaya",
  Imphal: "Manipur",
  Agartala: "Tripura",
  Aizawl: "Mizoram",
  Itanagar: "Arunachal Pradesh",
  Kohima: "Nagaland",
};

/**
 * State for `addressRegion`: Assam unless the listing is clearly in another
 * North-eastern state. Pan-India listings ("Across India", "All India") get no
 * region, since pinning them to Assam would be wrong.
 */
function stateFor(location: string): string | null {
  if (/across india|all india|anywhere in india/i.test(location)) return null;

  const city = Object.keys(STATE_BY_CITY).find((name) =>
    location.toLowerCase().includes(name.toLowerCase()),
  );
  return city ? STATE_BY_CITY[city] : "Assam";
}

/** schema.org `employmentType`, inferred from the listing itself. */
function employmentTypeFor(job: Job): string {
  const text =
    `${job.title_en} ${job.vacancies} ${job.selection_process_en}`.toLowerCase();

  if (/apprentice|trainee|intern/.test(text)) return "INTERN";
  if (/contract|contractual|outsourc|consultant/.test(text)) return "CONTRACTOR";
  if (/part[- ]time|hourly/.test(text)) return "PART_TIME";
  if (job.category === "Walk-in") return "TEMPORARY";
  return "FULL_TIME";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** HTML description Google expects inside `JobPosting`, built from the listing. */
function jobPostingDescription(job: Job): string {
  return [
    `<p>${escapeHtml(job.summary_en.join(" "))}</p>`,
    `<p><strong>Qualification:</strong> ${escapeHtml(job.qualification_text_en)}</p>`,
    `<p><strong>Vacancies:</strong> ${escapeHtml(job.vacancies)}</p>`,
    `<p><strong>How to apply:</strong> ${escapeHtml(job.how_to_apply_en.join(" "))}</p>`,
  ].join("");
}

/**
 * `JobPosting` schema for the page.
 *
 * `validThrough` is only emitted when the last date is confirmed: a pending
 * `last_date` is a placeholder window, and Google flags placeholder dates in
 * Search Console as invalid.
 */
function buildJobPosting(job: Job, slug: string) {
  const url = `${SITE_URL}/jobs/${slug}`;
  const region = stateFor(job.location);

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title_en,
    description: jobPostingDescription(job),
    datePosted: job.start_date,
    ...(isLastDatePending(job) ? {} : { validThrough: job.last_date }),
    employmentType: employmentTypeFor(job),
    hiringOrganization: {
      "@type": "Organization",
      name: job.organization,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
        ...(region ? { addressRegion: region } : {}),
        addressCountry: "IN",
      },
    },
    url,
    // SakoriHub links out to the official portal — it never takes applications.
    directApply: false,
  };
}

/** `BreadcrumbList` matching the visible Home → Category → Job title trail. */
function buildBreadcrumb(job: Job, slug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: job.category,
        item: `${SITE_URL}/#openings`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: job.title_en,
        item: `${SITE_URL}/jobs/${slug}`,
      },
    ],
  };
}

/** `<` is escaped so the JSON can never close the script tag it lives in. */
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

export default async function JobPage({ params }: JobPageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();

  // Build-time date: the client shell starts from it so the first paint matches
  // the static HTML, then catches up to the visitor's real date after mount.
  const today = todayIso();
  const related = getRelatedJobs(job, 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildJobPosting(job, slug)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumb(job, slug)),
        }}
      />
      <JobDetail job={job} serverToday={today} related={related} />
    </>
  );
}


