import type { MetadataRoute } from "next";
import { ALL_JOBS } from "@/lib/jobs";
import { SITE_URL } from "@/lib/site";
import { getJobSlug } from "@/lib/slug";
import { isJobActive, todayIso } from "@/types/job";

/**
 * `/sitemap.xml` — the static pages (including the CMAAA 3.0 guide) plus one
 * entry per listing.
 *
 * Closed openings stay in the sitemap so their pages remain discoverable and
 * keep their rankings; they just get a lower priority and `never` change rate.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const today = todayIso();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/cmaaa-3-0`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const jobRoutes: MetadataRoute.Sitemap = ALL_JOBS.map((job) => {
    const active = isJobActive(job, today);

    return {
      url: `${SITE_URL}/jobs/${getJobSlug(job)}`,
      lastModified: job.posted_at || now,
      changeFrequency: active ? "daily" : "never",
      priority: active ? 0.8 : 0.3,
    };
  });

  return [...staticRoutes, ...jobRoutes];
}
