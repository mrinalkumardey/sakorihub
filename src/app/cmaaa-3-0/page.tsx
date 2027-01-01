import type { Metadata } from "next";
import CmaaaClient from "@/components/CmaaaClient";
import { CMAAA_FAQ, CMAAA_PAGE_URL, CMAAA_STEPS } from "@/lib/cmaaa";
import { SITE_URL } from "@/lib/site";

/**
 * Dedicated, SEO-maximised landing page for CMAAA 3.0 (Chief Minister's
 * Atmanirbhar Asom Abhijan) at `/cmaaa-3-0`.
 *
 * The server page owns everything crawlers care about — metadata, four
 * JSON-LD schemas (Article, FAQPage, HowTo, BreadcrumbList) — and embeds the
 * interactive client shell (eligibility checker, document tracker, FAQ
 * accordion, WhatsApp share). Fully static: no request-time APIs.
 */

const PAGE_TITLE =
  "CMAAA 3.0 Assam 2027: Apply Online, Eligibility, Documents & Assamese Guide | SakoriHub";

/** 156-character summary for <meta name="description"> and link previews. */
const PAGE_DESCRIPTION =
  "CMAAA 3.0 Assam 2027: 50,000 youths, ₹2–₹5 Lakh (50% grant + 50% interest-free loan), apply from 1 Jan. Free eligibility checker & docs: cmaaa.assam.gov.in.";

const PAGE_KEYWORDS = [
  "CMAAA 3.0",
  "CMAAA 3.0 Assam 2027",
  "CMAAA 3.0 apply online",
  "Chief Minister Atmanirbhar Asom Abhijan 3.0",
  "CMAAA 3.0 eligibility",
  "CMAAA 3.0 documents required",
  "cmaaa.assam.gov.in",
  "CMAAA 3.0 Assamese",
];

const PUBLISHED_TIME = "2027-01-01T00:00:00+05:30";
const MODIFIED_TIME = "2027-01-01T00:00:00+05:30";

/* ------------------------------------------------------------------ *
 * Metadata
 * ------------------------------------------------------------------ */

export function generateMetadata(): Metadata {
  return {
    // `absolute` keeps the layout's "%s | SakoriHub" template from appending a
    // second suffix — the <title> is exactly the string above.
    title: { absolute: PAGE_TITLE },
    description: PAGE_DESCRIPTION,
    keywords: PAGE_KEYWORDS,
    alternates: { canonical: CMAAA_PAGE_URL },
    openGraph: {
      type: "article",
      url: CMAAA_PAGE_URL,
      siteName: "SakoriHub",
      locale: "en_IN",
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      publishedTime: PUBLISHED_TIME,
      modifiedTime: MODIFIED_TIME,
    },
    twitter: {
      card: "summary_large_image",
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
    },
  };
}

/* ------------------------------------------------------------------ *
 * Structured data (schema.org)
 * ------------------------------------------------------------------ */

/** 1. Article — the guide itself, authored and published by SakoriHub. */
function buildArticle() {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline:
      "CMAAA 3.0 Assam 2027: Apply Online, Eligibility, Documents & Assamese Guide",
    description: PAGE_DESCRIPTION,
    datePublished: PUBLISHED_TIME,
    dateModified: MODIFIED_TIME,
    inLanguage: "en-IN",
    author: { "@type": "Organization", name: "SakoriHub", url: SITE_URL },
    publisher: { "@type": "Organization", name: "SakoriHub", url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": CMAAA_PAGE_URL },
    url: CMAAA_PAGE_URL,
    keywords: PAGE_KEYWORDS.join(", "),
  };
}

/**
 * 2. FAQPage — built from the exact `CMAAA_FAQ` dictionary that renders the
 * visible accordion, so questions and answers always match verbatim.
 */
function buildFaqPage() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CMAAA_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q.en,
      acceptedAnswer: { "@type": "Answer", text: item.a.en },
    })),
  };
}

/** 3. HowTo — the step-by-step online application on cmaaa.assam.gov.in. */
function buildHowTo() {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to apply for CMAAA 3.0 online",
    description:
      "Step-by-step online application for CMAAA 3.0 (Chief Minister's Atmanirbhar Asom Abhijan) on the official portal cmaaa.assam.gov.in, opening 1 January 2027.",
    step: CMAAA_STEPS.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title.en,
      text: step.body.en,
      url: `${CMAAA_PAGE_URL}#how-to-apply`,
    })),
  };
}

/** 4. BreadcrumbList — matches the visible Home → CMAAA 3.0 trail. */
function buildBreadcrumb() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "CMAAA 3.0",
        item: CMAAA_PAGE_URL,
      },
    ],
  };
}

/** `<` is escaped as \u003c so the JSON can never close its script tag. */
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

export default function CmaaaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildArticle()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildFaqPage()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildHowTo()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumb()),
        }}
      />
      <CmaaaClient />
    </>
  );
}
