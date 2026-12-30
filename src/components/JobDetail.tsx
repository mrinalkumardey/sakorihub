"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Hourglass,
  IndianRupee,
  ListChecks,
  MapPin,
  Megaphone,
  ScrollText,
  Tag,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  CLOSED_RAIL,
  DEADLINE_TONES,
  categoryAccent,
} from "@/lib/job-styles";
import {
  buildShareText,
  categoryLabel,
  formatDate,
  formatDeadlineLabel,
  localizeDigits,
  localizeField,
  pickText,
  t,
  type Lang,
} from "@/lib/i18n";
import { useSavedJobIds, useStoredLang } from "@/lib/local-store";
import type { JobSummary } from "@/lib/jobs";
import { WHATSAPP_CHANNEL_URL } from "@/lib/site";
import {
  getDeadline,
  getJobDeadline,
  initialsOf,
  isLastDatePending,
  isPendingLink,
  todayIso as getTodayIso,
  type DeadlineState,
  type Job,
} from "@/types/job";

/**
 * Dedicated job page (`/jobs/[slug]`).
 *
 * The server page owns SEO (metadata, JSON-LD, static params) and hands this
 * client shell the job plus a build-time date. The visual language is the same
 * as the homepage drawer and cards: white surface, 1px edge, category accent,
 * EN/AS toggle, WhatsApp share and the channel CTA.
 */

interface JobDetailProps {
  job: Job;
  /** Date the page was rendered (build time), so the first client paint matches the static HTML. */
  serverToday: string;
  /** Same-category siblings, sorted by deadline at build time. */
  related: JobSummary[];
}

/** Banner tones, mirroring the drawer's deadline banner. */
const BANNER_TONES: Record<DeadlineState, string> = {
  today: "border-red-200 bg-red-50 text-red-700",
  soon: "border-amber-200 bg-amber-50 text-amber-800",
  closed: "border-line bg-slate-50 text-ink-soft",
  open: "border-emerald-100 bg-emerald-50 text-brand",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
};

interface Banner {
  tone: string;
  icon: ReactNode;
  title: string;
  note: string;
}

export default function JobDetail({
  job,
  serverToday,
  related,
}: JobDetailProps) {
  const [lang, setLang] = useStoredLang();
  const [savedIds, toggleSaved] = useSavedJobIds();
  const [today, setToday] = useState(serverToday);

  /* --- Keep <html lang> and countdowns honest ---------------------- */
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const refresh = () => setToday(getTodayIso());
    // The static HTML was built on `serverToday`; catch up to the real date now.
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  /* --- Derived data ------------------------------------------------- */
  const deadline = getJobDeadline(job, today);
  const pendingDate = isLastDatePending(job);
  const accent = categoryAccent(job.category);
  const title = pickText(lang, job.title_en, job.title_as);
  const organization = localizeField(job.organization, lang);
  const summary = lang === "as" ? job.summary_as : job.summary_en;
  const steps = lang === "as" ? job.how_to_apply_as : job.how_to_apply_en;
  const isSaved = savedIds.includes(job.id);
  const shareHref = `https://wa.me/?text=${encodeURIComponent(
    buildShareText(job, lang),
  )}`;

  // The scraper writes https://sakorihub.com when an opening has no online
  // destination yet — show the same calm "link coming soon" note as the drawer.
  const pendingApply = isPendingLink(job.official_apply_url);
  const pendingPdf = isPendingLink(job.official_pdf_url);

  const deadlineDate = t(lang, "cardLastDate", {
    date: formatDate(job.last_date, lang),
  });

  const banner: Banner =
    deadline.state === "pending"
      ? {
          tone: BANNER_TONES.pending,
          icon: <Clock size={16} strokeWidth={2.2} aria-hidden />,
          title: t(lang, "deadlinePending"),
          note: t(lang, "drawerLastDatePendingNote"),
        }
      : deadline.state === "closed"
        ? {
            tone: BANNER_TONES.closed,
            icon: <Archive size={16} strokeWidth={2.2} aria-hidden />,
            title: t(lang, "closed"),
            note: t(lang, "drawerClosedNote"),
          }
        : deadline.state === "today"
          ? {
              tone: BANNER_TONES.today,
              icon: <Hourglass size={16} strokeWidth={2.2} aria-hidden />,
              title: deadlineDate,
              note: t(lang, "drawerUrgentToday"),
            }
          : deadline.state === "soon"
            ? {
                tone: BANNER_TONES.soon,
                icon: <Hourglass size={16} strokeWidth={2.2} aria-hidden />,
                title: deadlineDate,
                note: t(lang, "drawerUrgentSoon", { days: deadline.daysLeft }),
              }
            : {
                tone: BANNER_TONES.open,
                icon: <CalendarClock size={16} strokeWidth={2.2} aria-hidden />,
                title: deadlineDate,
                note: formatDeadlineLabel(
                  lang,
                  deadline.daysLeft,
                  deadline.state,
                ),
              };

  /* Siblings still open right now — a job that closed after the build drops out. */
  const relatedActive = useMemo(
    () =>
      related
        .filter(
          (item) =>
            item.last_date_pending === true ||
            getDeadline(item.last_date, today).state !== "closed",
        )
        .slice(0, 3),
    [related, today],
  );

  const isClosed = deadline.state === "closed";

  return (
    <div
      className={`flex min-h-dvh flex-col bg-canvas ${
        lang === "as" ? "font-assamese" : "font-sans"
      }`}
    >
      <Navbar lang={lang} onLangChange={setLang} />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Breadcrumb: Home → Category → Job title */}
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
            <Link
              href="/#openings"
              className="shrink-0 rounded transition-colors duration-200 hover:text-brand"
            >
              {categoryLabel(lang, job.category)}
            </Link>
            <ChevronRight
              size={13}
              aria-hidden
              className="shrink-0 text-slate-400"
            />
            <span aria-current="page" className="min-w-0 truncate text-ink">
              {title}
            </span>
          </nav>

          <article
            className={`mt-4 overflow-hidden rounded-2xl border border-l-4 border-line bg-white shadow-card sm:rounded-3xl ${
              isClosed ? CLOSED_RAIL : accent.edge
            }`}
          >
            {/* Header: category, title, organisation, share + bookmark */}
            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${accent.badge}`}
                >
                  {categoryLabel(lang, job.category)}
                </span>
                <span className="text-[11.5px] font-medium text-ink-soft">
                  {t(lang, "drawerPostedOn", {
                    date: formatDate(job.posted_at, lang),
                  })}
                </span>
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-[11.5px] font-extrabold sm:h-11 sm:w-11 sm:text-[13px] ${accent.monogram}`}
                  >
                    {initialsOf(job.organization)}
                  </span>
                  {/* One <h1> carrying both the organisation (primary, bold) and
                      the post name (secondary) so search engines still read the
                      full headline: organisation + post name. */}
                  <h1 className="text-pretty">
                    <span className="block text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[26px]">
                      {organization}
                    </span>
                    <span className="mt-1 block text-[13.5px] font-semibold leading-snug text-ink-soft sm:text-[15.5px]">
                      {title}
                    </span>
                  </h1>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {/* Direct WhatsApp share — shares this job's own URL */}
                  <a
                    href={shareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(lang, "drawerShare")}
                    title={t(lang, "drawerShare")}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft transition-colors duration-200 hover:border-[#25D366]/50 hover:bg-[#25D366]/10 hover:text-[#128C7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40"
                  >
                    <WhatsAppIcon size={16} />
                  </a>

                  <button
                    type="button"
                    onClick={() => toggleSaved(job.id)}
                    aria-pressed={isSaved}
                    aria-label={
                      isSaved ? t(lang, "cardUnsave") : t(lang, "cardSave")
                    }
                    title={isSaved ? t(lang, "cardUnsave") : t(lang, "cardSave")}
                    className={`grid h-9 w-9 place-items-center rounded-full border transition-colors duration-200 ${
                      isSaved
                        ? "border-brand/30 bg-emerald-50 text-brand"
                        : "border-line bg-white text-ink-soft hover:border-brand/30 hover:text-brand"
                    }`}
                  >
                    <Bookmark
                      size={16}
                      strokeWidth={2.2}
                      aria-hidden
                      className={isSaved ? "fill-current" : undefined}
                    />
                  </button>
                </div>
              </div>

              {/* Quick facts */}
              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                <Pill icon={<MapPin size={13} strokeWidth={2.2} />}>
                  {localizeField(job.location, lang)}
                </Pill>
                <Pill icon={<GraduationCap size={13} strokeWidth={2.2} />}>
                  {localizeField(job.qualification_level, lang)}
                </Pill>
                <Pill icon={<Users size={13} strokeWidth={2.2} />}>
                  {localizeField(job.vacancies, lang)}
                </Pill>
                <Pill icon={<Wallet size={13} strokeWidth={2.2} />}>
                  {localizeField(job.remuneration, lang)}
                </Pill>
              </div>

              {/* Deadline banner — closed / pending / closing soon / open */}
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${banner.tone}`}
              >
                <span aria-hidden className="mt-0.5 shrink-0">
                  {banner.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold leading-snug">
                    {banner.title}
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium leading-relaxed opacity-90">
                    {banner.note}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-line/80 p-4 sm:p-6">
              {/* Key-value grid */}
              <h2 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                {t(lang, "drawerJobDetails")}
              </h2>
              <dl className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Field
                  icon={<Building2 size={12} />}
                  label={t(lang, "jobPageOrganization")}
                  value={organization}
                />
                <Field
                  icon={<Tag size={12} />}
                  label={t(lang, "jobPageCategory")}
                  value={categoryLabel(lang, job.category)}
                />
                <Field
                  icon={<MapPin size={12} />}
                  label={t(lang, "jobPageLocation")}
                  value={localizeField(job.location, lang)}
                />
                <Field
                  icon={<Users size={12} />}
                  label={t(lang, "drawerVacancies")}
                  value={localizeField(job.vacancies, lang)}
                />
                <Field
                  icon={<Wallet size={12} />}
                  label={t(lang, "drawerRemuneration")}
                  value={localizeField(job.remuneration, lang)}
                />
                <Field
                  icon={<CalendarDays size={12} />}
                  label={t(lang, "drawerOpeningDate")}
                  value={formatDate(job.start_date, lang)}
                />
                <Field
                  icon={<CalendarClock size={12} />}
                  label={t(lang, "drawerLastDate")}
                  value={
                    pendingDate
                      ? t(lang, "deadlinePending")
                      : `${formatDate(job.last_date, lang)} · ${formatDeadlineLabel(
                          lang,
                          deadline.daysLeft,
                          deadline.state,
                        )}`
                  }
                  note={
                    pendingDate
                      ? t(lang, "drawerLastDatePendingNote")
                      : undefined
                  }
                />
                <Field
                  icon={<UserCheck size={12} />}
                  label={t(lang, "drawerAgeLimit")}
                  value={localizeField(job.age_limit, lang)}
                />
                <Field
                  icon={<IndianRupee size={12} />}
                  label={t(lang, "drawerApplicationFee")}
                  value={localizeField(job.application_fee, lang)}
                />
                <div className="sm:col-span-2">
                  <Field
                    icon={<GraduationCap size={12} />}
                    label={t(lang, "drawerEligibility")}
                    meta={localizeField(job.qualification_level, lang)}
                    value={pickText(
                      lang,
                      job.qualification_text_en,
                      job.qualification_text_as,
                    )}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Field
                    icon={<ListChecks size={12} />}
                    label={t(lang, "drawerSelection")}
                    value={pickText(
                      lang,
                      job.selection_process_en,
                      job.selection_process_as,
                    )}
                  />
                </div>
              </dl>

              {/* Summary */}
              <section className="mt-6">
                <h2 className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                  <ScrollText size={13} aria-hidden className="text-brand/70" />
                  {t(lang, "drawerSummary")}
                </h2>
                <ul className="mt-2 space-y-2">
                  {summary.map((line) => (
                    <li
                      key={line}
                      className="flex gap-2.5 text-[13px] leading-relaxed text-ink-soft"
                    >
                      <span
                        aria-hidden
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright/70"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* How to apply */}
              <section className="mt-6">
                <h2 className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                  <ListChecks size={13} aria-hidden className="text-brand/70" />
                  {t(lang, "drawerHowToApply")}
                </h2>
                <ol className="mt-2 space-y-2">
                  {steps.map((step, index) => (
                    <li
                      key={step}
                      className="flex gap-2.5 rounded-xl border border-line/80 bg-white px-3 py-2.5 text-[13px] leading-relaxed text-ink-soft"
                    >
                      <span
                        aria-hidden
                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/10 text-[11px] font-bold text-brand"
                      >
                        {localizeDigits(index + 1, lang)}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Official notification */}
              {pendingPdf ? (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3">
                  <div className="flex items-center justify-between gap-3 text-[12.5px] font-semibold text-ink">
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText
                        size={15}
                        aria-hidden
                        className="shrink-0 text-amber-700"
                      />
                      <span className="truncate">
                        {t(lang, "drawerNotification")}
                      </span>
                    </span>
                    <Clock
                      size={14}
                      aria-hidden
                      className="shrink-0 text-amber-700"
                    />
                  </div>
                  <p className="mt-1.5 text-[11.5px] font-medium leading-snug text-amber-800">
                    {t(lang, "linkPendingNote")}
                  </p>
                </div>
              ) : (
                <a
                  href={job.official_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-[12.5px] font-semibold text-ink transition-colors duration-200 hover:border-brand/30 hover:text-brand"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText
                      size={15}
                      aria-hidden
                      className="shrink-0 text-brand"
                    />
                    <span className="truncate">
                      {t(lang, "drawerNotification")}
                    </span>
                  </span>
                  <ExternalLink
                    size={14}
                    aria-hidden
                    className="shrink-0 text-ink-soft"
                  />
                </a>
              )}

              {/* Apply + Share */}
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                {isClosed ? (
                  <span className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-line bg-slate-100 px-4 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-slate-500 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm">
                    {t(lang, "closed")}
                  </span>
                ) : pendingApply ? (
                  <span className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-amber-800 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm">
                    {t(lang, "drawerApply")}
                    <Clock size={15} aria-hidden className="shrink-0" />
                  </span>
                ) : (
                  <a
                    href={job.official_apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm"
                  >
                    {t(lang, "drawerApply")}
                    <ExternalLink size={15} aria-hidden className="shrink-0" />
                  </a>
                )}

                <a
                  href={shareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/10 px-4 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-[#128C7E] transition-colors duration-200 hover:bg-[#25D366]/20 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm"
                >
                  <WhatsAppIcon size={15} className="shrink-0" />
                  {t(lang, "drawerShare")}
                </a>
              </div>

              {pendingApply && !isClosed && (
                <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-amber-800">
                  <Clock size={13} aria-hidden className="shrink-0" />
                  {t(lang, "linkPendingNote")}
                </p>
              )}

              {/* WhatsApp Channel CTA */}
              <div className="mt-6 flex flex-col gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <span
                    aria-hidden
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-brand ring-1 ring-emerald-100"
                  >
                    <Megaphone size={15} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-ink">
                      {t(lang, "contactChannelTitle")}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-soft">
                      {t(lang, "contactChannelBody")}
                    </p>
                  </div>
                </div>
                <a
                  href={WHATSAPP_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[12.5px] font-semibold text-white shadow-[0_10px_24px_-14px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright"
                >
                  <WhatsAppIcon size={15} className="shrink-0" />
                  {t(lang, "contactChannelCta")}
                </a>
              </div>



            </div>

          </article>

          {/* Related active openings in the same category */}
          {relatedActive.length > 0 && (
            <section className="mt-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[13.5px] font-bold tracking-tight text-ink sm:text-[15px]">
                  {t(lang, "jobPageRelated")}
                </h2>
                <Link
                  href="/#openings"
                  className="inline-flex shrink-0 items-center gap-1 rounded text-[11.5px] font-semibold text-brand transition-colors duration-200 hover:text-brand-bright"
                >
                  {t(lang, "jobPageRelatedViewAll")}
                  <ArrowUpRight size={13} aria-hidden />
                </Link>
              </div>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {relatedActive.map((item) => (
                  <RelatedCard
                    key={item.slug}
                    item={item}
                    lang={lang}
                    today={today}
                  />
                ))}
              </div>
            </section>
          )}

          <div className="mt-7 flex justify-center">
            <Link
              href="/#openings"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-[13px] font-semibold text-ink shadow-card transition-colors duration-200 hover:border-brand/40 hover:text-brand"
            >
              <ArrowLeft size={15} aria-hidden />
              {t(lang, "aboutCta")}
            </Link>
          </div>

        </div>
      </main>

      <Footer lang={lang} />
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Small presentational pieces
 * ------------------------------------------------------------------ */

interface PillProps {
  icon: ReactNode;
  children: ReactNode;
}

function Pill({ icon, children }: PillProps) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line/80 bg-slate-50/80 px-2 py-1 text-[11px] font-medium leading-tight text-ink-soft sm:text-xs">
      <span aria-hidden className="shrink-0 text-brand/70">
        {icon}
      </span>
      <span className="truncate">{children}</span>
    </span>
  );
}

interface FieldProps {
  icon: ReactNode;
  label: string;
  value: string;
  meta?: string;
  /** Optional small inline note under the value (e.g. a pending last date). */
  note?: string;
}

function Field({ icon, label, value, meta, note }: FieldProps) {
  return (
    <div className="h-full rounded-xl border border-line/80 bg-slate-50/70 px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-soft/75">
        <span aria-hidden className="text-brand/70">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-1 text-[13px] font-semibold leading-snug text-ink">
        {meta && (
          <span className="mr-1.5 inline-block rounded-md bg-emerald-50 px-1.5 py-0.5 align-middle text-[10.5px] font-bold text-brand ring-1 ring-emerald-100">
            {meta}
          </span>
        )}
        {value}
        {note && (
          <span className="mt-1 block text-[11.5px] font-medium leading-snug text-amber-800">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}

interface RelatedCardProps {
  item: JobSummary;
  lang: Lang;
  today: string;
}

/** Compact link card for the "Related active openings" strip. */
function RelatedCard({ item, lang, today }: RelatedCardProps) {
  const accent = categoryAccent(item.category);
  const pending = item.last_date_pending === true;
  const deadline: { daysLeft: number; state: DeadlineState } = pending
    ? { daysLeft: Number.NaN, state: "pending" }
    : getDeadline(item.last_date, today);

  return (
    <Link
      href={`/jobs/${item.slug}`}
      className={`group flex h-full flex-col gap-2 rounded-2xl border-y border-r border-l-4 border-y-line border-r-line bg-white p-3.5 shadow-card transition-[box-shadow] duration-200 hover:shadow-lift ${accent.edge}`}
    >
      <span
        className={`w-fit rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${accent.badge}`}
      >
        {categoryLabel(lang, item.category)}
      </span>
      <span className="line-clamp-2 text-[13px] font-bold leading-snug text-ink transition-colors duration-200 group-hover:text-brand">
        {localizeField(item.organization, lang)}
      </span>
      <span className="line-clamp-2 text-[11.5px] font-medium leading-snug text-ink-soft">
        {pickText(lang, item.title_en, item.title_as)}
      </span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-200/80 pt-2">
        <span className="text-[11px] text-ink-soft">
          {pending
            ? t(lang, "cardLastDatePending")
            : t(lang, "cardLastDate", {
                date: formatDate(item.last_date, lang),
              })}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold leading-tight ${
            DEADLINE_TONES[deadline.state]
          }`}
        >
          <Clock size={11} strokeWidth={2.4} aria-hidden />
          {formatDeadlineLabel(lang, deadline.daysLeft, deadline.state)}
        </span>
      </span>
    </Link>
  );
}

