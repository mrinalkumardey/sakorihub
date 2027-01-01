"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  Info,
  Landmark,
  ListChecks,
  Mail,
  Users,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  CMAAA_CATEGORIES,
  CMAAA_CHECKS,
  CMAAA_COPY,
  CMAAA_DOCUMENTS,
  CMAAA_FAQ,
  CMAAA_OFFICIAL_LINKS,
  CMAAA_PORTAL_URL,
  CMAAA_RULES,
  CMAAA_SECTORS,
  CMAAA_STEPS,
  CMAAA_TIERS,
  CMAAA_UPDATED_ISO,
  cmaaaFill,
  cmaaaText,
  type CmaaaCategoryId,
  type CmaaaCheckId,
  type CmaaaLinkId,
  type CmaaaText,
} from "@/lib/cmaaa";
import { localizeDigits, t, type Lang } from "@/lib/i18n";
import { useStoredLang } from "@/lib/local-store";
import { CVDESK_URL, PIXARA_TOOLS_URL } from "@/lib/site";

/**
 * `/cmaaa-3-0` — CMAAA 3.0 (Chief Minister's Atmanirbhar Asom Abhijan) guide.
 *
 * The server page owns SEO (metadata, four JSON-LD schemas, sitemap entry) and
 * hands rendering to this client shell. Everything reuses the shared SakoriHub
 * design system: light canvas, white cards, 1px edges, deep emerald accent,
 * EN/AS language toggle and the official WhatsApp glyph.
 */

const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright";

const secondaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-[13px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand";

const inlineLink =
  "font-semibold text-brand underline decoration-brand/30 underline-offset-2 transition-colors duration-200 hover:decoration-brand";

export default function CmaaaClient() {
  const [lang, setLang] = useStoredLang();

  /* Keep <html lang> honest, exactly like the homepage and job pages. */
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const tr = (value: CmaaaText) => cmaaaText(value, lang);
  const copy = CMAAA_COPY;
  const shareHref = `https://wa.me/?text=${encodeURIComponent(
    copy.share.message[lang],
  )}`;

  return (
    <div
      className={`flex min-h-dvh flex-col bg-canvas ${
        lang === "as" ? "font-assamese" : "font-sans"
      }`}
    >
      <Navbar lang={lang} onLangChange={setLang} />

      <main className="relative isolate flex-1 overflow-hidden">
        {/* Soft emerald glow, matching the trust pages */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(16,185,129,0.1),transparent_70%)]"
        />

        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Breadcrumb: Home → CMAAA 3.0 */}
          <nav
            aria-label={t(lang, "jobPageBreadcrumbAria")}
            className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-soft"
          >
            <Link
              href="/"
              className="shrink-0 rounded transition-colors duration-200 hover:text-brand"
            >
              {t(lang, "jobPageHome")}
            </Link>
            <ChevronRight
              size={13}
              aria-hidden
              className="shrink-0 text-slate-400"
            />
            <span aria-current="page" className="min-w-0 truncate text-ink">
              CMAAA 3.0
            </span>
          </nav>
          {/* Hero */}
          <header className="mt-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand shadow-pill">
                <Landmark size={12} aria-hidden className="shrink-0" />
                {tr(copy.hero.badgeGovt)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft shadow-pill">
                <BadgeCheck
                  size={12}
                  aria-hidden
                  className="shrink-0 text-brand-bright"
                />
                {tr(copy.hero.badgeScheme)}
              </span>
            </div>

            <h1 className="mt-3 text-balance text-[27px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-4xl sm:leading-[1.12]">
              <span className="text-brand">{tr(copy.hero.h1Lead)}</span> —{" "}
              {tr(copy.hero.h1Tail)}
            </h1>

            <p className="mt-3 max-w-2xl text-pretty text-[13.5px] leading-relaxed text-ink-soft sm:text-[15px]">
              {tr(copy.hero.lead)}
            </p>

            {/* Primary actions */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={CMAAA_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryButton}
              >
                {tr(copy.hero.ctaApply)}
                <ExternalLink size={14} aria-hidden />
              </a>
              <a href="#eligibility-checker" className={secondaryButton}>
                <ListChecks size={15} aria-hidden className="text-brand" />
                {tr(copy.hero.ctaCheck)}
              </a>
              <a
                href={shareHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={tr(copy.hero.ctaShare)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-[13px] font-semibold text-brand transition-colors duration-200 hover:bg-emerald-100"
              >
                <WhatsAppIcon size={15} className="shrink-0" />
                {tr(copy.hero.ctaShare)}
              </a>
            </div>

            {/* Last updated stamp */}
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] leading-relaxed text-ink-soft">
              <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                <Clock size={12} aria-hidden className="shrink-0 text-brand" />
                <time dateTime={CMAAA_UPDATED_ISO}>
                  {tr(copy.hero.lastUpdated)}
                </time>
              </span>
              <span aria-hidden className="hidden text-line sm:inline">
                ·
              </span>
              <span>{tr(copy.hero.pendingNote)}</span>
            </p>

            {/* Key figures */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {copy.hero.stats.map((stat) => (
                <div
                  key={stat.label.en}
                  className="rounded-xl border border-line bg-white/85 px-3 py-2.5 text-center shadow-pill backdrop-blur"
                >
                  <p className="text-[16px] font-extrabold tracking-tight text-brand sm:text-[18px]">
                    {tr(stat.value)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold leading-snug text-ink-soft">
                    {tr(stat.label)}
                  </p>
                </div>
              ))}
            </div>

            {/* Verified facts card */}
            <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                {tr(copy.facts.title)}
              </h2>
              <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <FactRow label={tr(copy.facts.scheme)}>
                  {tr(copy.facts.schemeValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.launchedBy)}>
                  {tr(copy.facts.launchedByValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.beneficiaries)}>
                  {tr(copy.facts.beneficiariesValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.startDate)}>
                  {tr(copy.facts.startDateValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.lastDate)}>
                  {tr(copy.facts.lastDateValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.support)}>
                  {tr(copy.facts.supportValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.amount)}>
                  {tr(copy.facts.amountValue)}
                </FactRow>
                <FactRow label={tr(copy.facts.portal)}>
                  <a
                    href={CMAAA_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={inlineLink}
                  >
                    cmaaa.assam.gov.in
                  </a>
                </FactRow>
              </dl>
            </div>
          </header>

          {/* Financial assistance */}
          <section
            id="financial-assistance"
            aria-labelledby="assistance-heading"
            className="mt-10"
          >
            <SectionHeading
              id="assistance-heading"
              title={tr(copy.assistance.title)}
              intro={tr(copy.assistance.intro)}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CMAAA_TIERS.map((tier) => (
                <article
                  key={tier.id}
                  className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[13.5px] font-bold tracking-tight text-ink">
                        {tr(tier.title)}
                      </h3>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft">
                        {tr(tier.who)}
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
                    >
                      <IndianRupee size={16} />
                    </span>
                  </div>

                  <p className="mt-4 text-[28px] font-extrabold leading-none tracking-tight text-brand">
                    {tr(tier.total)}
                  </p>
                  <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
                    {tr(copy.assistance.totalLabel)}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 border-t border-line/70 pt-3.5">
                    <li className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
                      <span
                        aria-hidden
                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-brand"
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {tr(tier.grant)}
                    </li>
                    <li className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
                      <span
                        aria-hidden
                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-brand"
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {tr(tier.loan)}
                    </li>
                  </ul>
                </article>
              ))}
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-soft/80">
              {tr(copy.assistance.note)}
            </p>
          </section>

          {/* 5-second eligibility checker */}
          <section
            id="eligibility-checker"
            aria-labelledby="checker-heading"
            className="mt-10"
          >
            <SectionHeading
              id="checker-heading"
              eyebrow={tr(copy.checker.eyebrow)}
              title={tr(copy.checker.title)}
              intro={tr(copy.checker.intro)}
            />
            <EligibilityChecker lang={lang} />
          </section>

          {/* Eligibility rules */}
          <section
            id="eligibility"
            aria-labelledby="rules-heading"
            className="mt-10"
          >
            <SectionHeading
              id="rules-heading"
              title={tr(copy.rules.title)}
              intro={tr(copy.rules.intro)}
            />

            <ul className="mt-4 space-y-2">
              {CMAAA_RULES.map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-start gap-3 rounded-xl border border-line bg-white p-3 shadow-card sm:p-3.5"
                >
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                      rule.expected
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-brand"
                    }`}
                  >
                    {rule.expected ? (
                      <Info size={13} />
                    ) : (
                      <Check size={13} strokeWidth={3} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="text-[13px] font-bold tracking-tight text-ink sm:text-[13.5px]">
                        {tr(rule.title)}
                      </h3>
                      {rule.expected && (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-800">
                          {tr(copy.rules.expectedBadge)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                      {tr(rule.body)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Registration fee callout */}
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-amber-200 bg-white text-amber-700"
              >
                <Info size={15} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[13px] font-bold text-amber-900">
                    {tr(copy.fee.title)}
                  </h3>
                  <span className="rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-amber-800">
                    {tr(copy.fee.badge)}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-amber-900/85">
                  {tr(copy.fee.body)}
                </p>
              </div>
            </div>
          </section>

          {/* Targeted sectors */}
          <section
            id="sectors"
            aria-labelledby="sectors-heading"
            className="mt-10"
          >
            <SectionHeading
              id="sectors-heading"
              title={tr(copy.sectors.title)}
              intro={tr(copy.sectors.intro)}
            />
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {CMAAA_SECTORS.map((sector) => (
                <li
                  key={sector.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink shadow-pill sm:text-[12px]"
                >
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand/70"
                  />
                  {tr(sector.label)}
                </li>
              ))}
            </ul>
          </section>

          {/* Documents tracker + preparation toolkit */}
          <section
            id="documents"
            aria-labelledby="documents-heading"
            className="mt-10"
          >
            <SectionHeading
              id="documents-heading"
              title={tr(copy.documents.title)}
              intro={tr(copy.documents.intro)}
            />

            <DocumentTracker lang={lang} />

            <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand">
              {tr(copy.tools.eyebrow)}
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <a
                href={PIXARA_TOOLS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-line bg-white p-4 shadow-card transition-colors duration-200 hover:border-brand/30 sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden
                    className="grid h-8 w-8 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
                  >
                    <ImageIcon size={15} />
                  </span>
                  <ArrowUpRight
                    size={15}
                    aria-hidden
                    className="shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
                <h3 className="mt-3 text-[13px] font-bold tracking-tight text-ink">
                  {tr(copy.tools.resizeTitle)}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                  {tr(copy.tools.resizeBody)}
                </p>
                <p className="mt-2 text-[11.5px] font-semibold text-brand">
                  {tr(copy.tools.resizeCta)}
                </p>
              </a>

              <a
                href={CVDESK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-line bg-white p-4 shadow-card transition-colors duration-200 hover:border-brand/30 sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden
                    className="grid h-8 w-8 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
                  >
                    <FileText size={15} />
                  </span>
                  <ArrowUpRight
                    size={15}
                    aria-hidden
                    className="shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
                <h3 className="mt-3 text-[13px] font-bold tracking-tight text-ink">
                  {tr(copy.tools.cvTitle)}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                  {tr(copy.tools.cvBody)}
                </p>
                <p className="mt-2 text-[11.5px] font-semibold text-brand">
                  {tr(copy.tools.cvCta)}
                </p>
              </a>
            </div>
          </section>

          {/* How to apply */}
          <section
            id="how-to-apply"
            aria-labelledby="steps-heading"
            className="mt-10"
          >
            <SectionHeading
              id="steps-heading"
              title={tr(copy.steps.title)}
              intro={tr(copy.steps.intro)}
            />
            <ol className="mt-4 space-y-2.5">
              {CMAAA_STEPS.map((step, index) => (
                <li
                  key={step.id}
                  className="flex items-start gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-card sm:p-4"
                >
                  <span
                    aria-hidden
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand text-[13px] font-extrabold text-white"
                  >
                    {localizeDigits(index + 1, lang)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
                      {cmaaaFill(tr(copy.steps.stepLabel), {
                        number: localizeDigits(index + 1, lang),
                      })}
                    </p>
                    <h3 className="mt-0.5 text-[13.5px] font-bold tracking-tight text-ink">
                      {tr(step.title)}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                      {tr(step.body)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQ */}
          <section id="faq" aria-labelledby="faq-heading" className="mt-10">
            <SectionHeading
              id="faq-heading"
              title={tr(copy.faqSection.title)}
              intro={tr(copy.faqSection.intro)}
            />
            <FaqList lang={lang} />
          </section>

          {/* Official links & help */}
          <section
            id="official-links"
            aria-labelledby="links-heading"
            className="mt-10"
          >
            <SectionHeading
              id="links-heading"
              title={tr(copy.links.title)}
              intro={tr(copy.links.intro)}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CMAAA_OFFICIAL_LINKS.map((link) => {
                const isMail = link.href.startsWith("mailto:");
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    {...(isMail
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                    className="group flex h-full flex-col rounded-2xl border border-line bg-white p-4 shadow-card transition-colors duration-200 hover:border-brand/30 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        aria-hidden
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
                      >
                        <OfficialLinkIcon id={link.id} />
                      </span>
                      <ArrowUpRight
                        size={15}
                        aria-hidden
                        className="shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </div>
                    <h3 className="mt-3 text-[13px] font-bold tracking-tight text-ink">
                      {tr(link.name)}
                    </h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                      {tr(link.body)}
                    </p>
                    <p className="mt-2 break-all text-[11.5px] font-semibold text-brand">
                      {link.display}
                    </p>
                    <span className="sr-only">{tr(link.cta)}</span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Independent-portal disclaimer */}
          <div className="mt-8 flex gap-2.5 rounded-2xl border border-line bg-white p-4 shadow-card">
            <Info size={15} aria-hidden className="mt-0.5 shrink-0 text-brand" />
            <p className="text-[11.5px] leading-relaxed text-ink-soft">
              {tr(copy.disclaimer)}
            </p>
          </div>
        </div>
      </main>

      <Footer lang={lang} />
    </div>
  );
}

/* ------------------------------ shared pieces ----------------------------- */

function FactRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
        {label}
      </dt>
      <dd className="mt-0.5 text-[12.5px] font-semibold leading-snug text-ink">
        {children}
      </dd>
    </div>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand">
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className="mt-1 text-balance text-[20px] font-extrabold leading-tight tracking-tight text-ink sm:text-[24px]"
      >
        {title}
      </h2>
      {intro && (
        <p className="mt-2 text-pretty text-[12.5px] leading-relaxed text-ink-soft sm:text-[13.5px]">
          {intro}
        </p>
      )}
    </div>
  );
}

function OfficialLinkIcon({ id }: { id: CmaaaLinkId }) {
  if (id === "portal") return <ExternalLink size={15} aria-hidden />;
  if (id === "sewasetu") return <Users size={15} aria-hidden />;
  if (id === "email") return <Mail size={15} aria-hidden />;
  return <WhatsAppIcon size={15} />;
}

/* --------------------------- eligibility checker -------------------------- */

function EligibilityChecker({ lang }: { lang: Lang }) {
  const copy = CMAAA_COPY;
  const tr = (value: CmaaaText) => cmaaaText(value, lang);

  const [answers, setAnswers] = useState<Record<CmaaaCheckId, boolean>>({
    resident: true,
    age: true,
    exchange: true,
    family: true,
    fresh: true,
  });
  const [category, setCategory] = useState<CmaaaCategoryId>("general");

  const missing = CMAAA_CHECKS.filter((check) => !answers[check.id]);
  const eligible = missing.length === 0;
  const tierId =
    CMAAA_CATEGORIES.find((option) => option.id === category)?.tier ??
    "general";
  const tier = CMAAA_TIERS.find((item) => item.id === tierId) ?? CMAAA_TIERS[0];

  const ineligibleTitle =
    missing.length === 1
      ? tr(copy.checker.ineligibleTitleOne)
      : cmaaaFill(tr(copy.checker.ineligibleTitleMany), {
          count: localizeDigits(missing.length, lang),
        });

  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      {/* Five yes/no requirement toggles */}
      <ul className="divide-y divide-line/70">
        {CMAAA_CHECKS.map((check) => {
          const value = answers[check.id];
          return (
            <li
              key={check.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0"
            >
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold leading-snug text-ink sm:text-[13px]">
                  {tr(check.label)}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-soft/85">
                  {tr(check.hint)}
                </p>
              </div>

              <div
                role="group"
                aria-label={tr(check.label)}
                className="flex shrink-0 items-center rounded-full border border-line bg-slate-100/80 p-0.5"
              >
                {[true, false].map((option) => {
                  const active = value === option;
                  return (
                    <button
                      key={String(option)}
                      type="button"
                      onClick={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [check.id]: option,
                        }))
                      }
                      aria-pressed={active}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                        active
                          ? option
                            ? "bg-brand text-white"
                            : "bg-amber-500 text-white"
                          : "text-ink-soft hover:text-ink"
                      }`}
                    >
                      {option ? tr(copy.checker.yes) : tr(copy.checker.no)}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Category selector */}
      <div className="mt-1 border-t border-line/70 pt-4">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
          {tr(copy.checker.categoryLabel)}
        </p>
        <div
          role="group"
          aria-label={tr(copy.checker.categoryLabel)}
          className="mt-2 flex flex-wrap gap-1.5"
        >
          {CMAAA_CATEGORIES.map((option) => {
            const active = option.id === category;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setCategory(option.id)}
                aria-pressed={active}
                className={`rounded-xl border px-3 py-2 text-[12px] font-semibold transition-colors duration-200 ${
                  active
                    ? "border-brand bg-brand text-white shadow-pill"
                    : "border-line bg-white text-ink-soft hover:border-brand/30 hover:text-brand"
                }`}
              >
                {tr(option.label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Instant result */}
      <div className="mt-4" aria-live="polite">
        {eligible ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-[0_10px_22px_-12px_rgba(4,120,87,0.95)]"
              >
                <CheckCircle2 size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-extrabold tracking-tight text-emerald-900 sm:text-base">
                  {tr(copy.checker.eligibleTitle)}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-emerald-900/80">
                  {tr(copy.checker.eligibleNote)}
                </p>
                <div className="mt-3 rounded-xl border border-emerald-200/80 bg-white/85 p-3.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
                    {tr(copy.checker.eligibleSupport)}
                  </p>
                  <p className="mt-1 text-[26px] font-extrabold leading-none tracking-tight text-brand">
                    {tr(tier.total)}
                  </p>
                  <p className="mt-1.5 text-[12px] font-semibold text-ink">
                    {tr(tier.grant)} + {tr(tier.loan)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500 text-white"
              >
                <AlertTriangle size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-extrabold tracking-tight text-amber-900 sm:text-base">
                  {ineligibleTitle}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-amber-900/80">
                  {tr(copy.checker.ineligibleNote)}
                </p>
              </div>
            </div>
            <ul className="mt-3 space-y-2">
              {missing.map((check) => (
                <li
                  key={check.id}
                  className="rounded-xl border border-amber-200/80 bg-white/85 p-3"
                >
                  <p className="text-[12.5px] font-bold text-ink">
                    {tr(check.label)}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                    {tr(check.fix)}
                  </p>
                  {check.link && (
                    <a
                      href={check.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-1.5 inline-flex items-center gap-1 text-[12px] ${inlineLink}`}
                    >
                      {tr(check.link.label)}
                      <ArrowUpRight size={12} aria-hidden />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------- document tracker ----------------------------- */

function DocumentTracker({ lang }: { lang: Lang }) {
  const copy = CMAAA_COPY;
  const tr = (value: CmaaaText) => cmaaaText(value, lang);

  const [ready, setReady] = useState<string[]>([]);

  const total = CMAAA_DOCUMENTS.length;
  const count = ready.length;
  const percent = Math.round((count / total) * 100);

  const toggle = (id: string) => {
    setReady((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[13.5px] font-bold tracking-tight text-ink">
          <span
            aria-hidden
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-brand"
          >
            <ListChecks size={14} />
          </span>
          {tr(copy.documents.trackerTitle)}
        </h3>
        <span
          role="status"
          aria-live="polite"
          className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold tabular-nums text-brand"
        >
          {localizeDigits(count, lang)} / {localizeDigits(total, lang)}{" "}
          {tr(copy.documents.trackerReady)}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        aria-label={tr(copy.documents.trackerAria)}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {CMAAA_DOCUMENTS.map((doc) => {
          const checked = ready.includes(doc.id);
          return (
            <li key={doc.id}>
              <label
                className={`flex h-full cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition-colors duration-200 ${
                  checked
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-line bg-white hover:border-brand/30"
                }`}
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={checked}
                  onChange={() => toggle(doc.id)}
                />
                <span
                  aria-hidden
                  className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border border-slate-300 bg-white text-transparent transition-colors duration-200 peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40"
                >
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold leading-snug text-ink">
                    {tr(doc.label)}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] font-medium leading-snug text-ink-soft/80">
                    {tr(doc.hint)}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {count === total && (
        <p className="mt-3 flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-semibold text-brand">
          <CheckCircle2 size={14} aria-hidden className="shrink-0" />
          {tr(copy.documents.trackerDone)}
        </p>
      )}

      <div className="mt-4 border-t border-line/70 pt-4">
        <p className="text-[11.5px] leading-relaxed text-ink-soft">
          {tr(copy.documents.formatNote)}
        </p>
        <a
          href={PIXARA_TOOLS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[12.5px] font-semibold text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright"
        >
          <ImageIcon size={14} aria-hidden />
          {tr(copy.documents.resizeCta)}
          <span aria-hidden>→</span>
        </a>
      </div>
    </div>
  );
}

/* -------------------------------- FAQ list -------------------------------- */

function FaqList({ lang }: { lang: Lang }) {
  return (
    <div className="mt-4 space-y-2">
      {CMAAA_FAQ.map((item) => (
        <details
          key={item.id}
          className="group rounded-2xl border border-line bg-white shadow-card open:shadow-lift"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors duration-200 hover:bg-slate-50/70 [&::-webkit-details-marker]:hidden">
            <h3 className="text-[12.5px] font-bold leading-snug tracking-tight text-ink sm:text-[13.5px]">
              {cmaaaText(item.q, lang)}
            </h3>
            <ChevronDown
              size={16}
              strokeWidth={2.4}
              aria-hidden
              className="shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-line/70 px-4 pb-4 pt-3 text-[12.5px] leading-relaxed text-ink-soft">
            {cmaaaText(item.a, lang)}
          </div>
        </details>
      ))}
    </div>
  );
}