"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  CalendarDays,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Hourglass,
  Image as ImageIcon,
  IndianRupee,
  ListChecks,
  ScrollText,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { getJobPath } from "@/lib/slug";
import {
  LANG_OPTIONS,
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
import {
  getJobDeadline,
  initialsOf,
  isLastDatePending,
  isPendingLink,
  type DeadlineState,
  type Job,
} from "@/types/job";

const CVDESK_URL = "https://cvdesk.in";
const PIXARA_URL = "https://resize.pixara.in";

const SPRING = { type: "spring", stiffness: 300, damping: 32, mass: 0.85 } as const;

interface JobDrawerProps {
  job: Job | null;
  lang: Lang;
  todayIso: string;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onLangChange: (lang: Lang) => void;
}

/** `sm` and up = right-hand slide-over, below = bottom sheet. */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export default function JobDrawer({
  job,
  lang,
  todayIso,
  isSaved,
  onToggleSave,
  onClose,
  onLangChange,
}: JobDrawerProps) {
  const isDesktop = useIsDesktop();

  // Lock background scroll and close on Escape while a job is open.
  useEffect(() => {
    if (!job) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [job, onClose]);

  const hiddenOffset = isDesktop ? { x: "100%" } : { y: "100%" };
  const visibleOffset = isDesktop ? { x: 0 } : { y: 0 };

  return (
    <AnimatePresence>
      {job && [
        <motion.div
          key="job-drawer-backdrop"
          aria-hidden
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px]"
        />,
        <DrawerPanel
          key="job-drawer-panel"
          job={job}
          lang={lang}
          todayIso={todayIso}
          isSaved={isSaved}
          hiddenOffset={hiddenOffset}
          visibleOffset={visibleOffset}
          onToggleSave={onToggleSave}
          onClose={onClose}
          onLangChange={onLangChange}
        />,
      ]}
    </AnimatePresence>
  );
}

interface DrawerPanelProps {
  job: Job;
  lang: Lang;
  todayIso: string;
  isSaved: boolean;
  hiddenOffset: { x: string } | { y: string };
  visibleOffset: { x: number } | { y: number };
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onLangChange: (lang: Lang) => void;
}

function DrawerPanel({
  job,
  lang,
  todayIso,
  isSaved,
  hiddenOffset,
  visibleOffset,
  onToggleSave,
  onClose,
  onLangChange,
}: DrawerPanelProps) {
  const deadline = getJobDeadline(job, todayIso);
  // No confirmed last date in the source: show a note instead of a countdown.
  const pendingDate = isLastDatePending(job);
  const title = pickText(lang, job.title_en, job.title_as);
  const organization = localizeField(job.organization, lang);
  const summary = lang === "as" ? job.summary_as : job.summary_en;
  const steps = lang === "as" ? job.how_to_apply_as : job.how_to_apply_en;
  const shareHref = `https://wa.me/?text=${encodeURIComponent(buildShareText(job, lang))}`;

  // The scraper writes https://sakorihub.com when an opening has no online
  // destination yet (offline walk-in, email-only, newspaper ad). Show a calm
  // "link coming soon" note instead of linking people back to the site root.
  const pendingApply = isPendingLink(job.official_apply_url);
  const pendingPdf = isPendingLink(job.official_pdf_url);

  const bannerCopy =
    deadline.state === "today"
      ? t(lang, "drawerUrgentToday")
      : deadline.state === "soon"
        ? t(lang, "drawerUrgentSoon", { days: deadline.daysLeft })
        : deadline.state === "closed"
          ? t(lang, "drawerClosedNote")
          : null;

  const bannerStyle: Record<DeadlineState, string> = {
    today: "border-red-200 bg-red-50 text-red-700",
    soon: "border-amber-200 bg-amber-50 text-amber-800",
    closed: "border-line bg-slate-50 text-ink-soft",
    open: "border-emerald-100 bg-emerald-50 text-brand",
    pending: "border-amber-200 bg-amber-50 text-amber-800",
  };

  return (
    <motion.aside
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={hiddenOffset}
      animate={visibleOffset}
      exit={hiddenOffset}
      transition={SPRING}
      className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-drawer sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:w-full sm:max-w-[560px] sm:rounded-none sm:rounded-l-3xl"
    >
      {/* Mobile grab handle */}
      <div
        aria-hidden
        className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden"
      />

      {/* Header: post name, inline language toggle, close */}
      <div className="flex shrink-0 items-center gap-2.5 border-b border-line/80 px-4 py-3 sm:gap-3 sm:px-6">
        <span
          aria-hidden
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-[11px] font-extrabold text-brand ring-1 ring-emerald-100"
        >
          {initialsOf(job.organization)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-ink">
            {title}
          </p>
          <p className="truncate text-[11px] font-semibold text-brand">
            {categoryLabel(lang, job.category)}
          </p>
        </div>

        {/* Inline EN | অসমীয়া toggle, synced with the navbar */}
        <div
          role="group"
          aria-label={t(lang, "navLanguageAria")}
          className="flex shrink-0 items-center rounded-full border border-line bg-slate-100/80 p-0.5"
        >
          {LANG_OPTIONS.map((option) => {
            const active = option.code === lang;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => onLangChange(option.code)}
                aria-pressed={active}
                className={`relative rounded-full px-2 py-1.5 text-[10.5px] font-semibold transition-colors duration-200 ${
                  active ? "text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="drawer-lang-pill"
                    className="absolute inset-0 rounded-full bg-brand"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, "drawerClose")}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors duration-200 hover:bg-slate-100 hover:text-ink"
        >
          <X size={16} strokeWidth={2.4} aria-hidden />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-pretty text-[19px] font-extrabold leading-tight tracking-tight text-ink sm:text-[22px]">
              {organization}
            </h2>
            <p className="mt-1 text-pretty text-[13px] font-semibold leading-snug text-ink-soft sm:text-[14.5px]">
              {title}
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium text-ink-soft">
              {t(lang, "drawerPostedOn", {
                date: formatDate(job.posted_at, lang),
              })}
            </p>
            {/* Shareable, indexable page for this opening — the drawer stays the
                quick view, the dedicated page is the permanent destination. */}
            <Link
              href={getJobPath(job)}
              className="mt-1.5 inline-flex items-center gap-1 rounded text-[11.5px] font-semibold text-brand transition-colors duration-200 hover:text-brand-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {t(lang, "drawerOpenFullPage")}
              <ArrowUpRight size={12} strokeWidth={2.4} aria-hidden />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(job.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? t(lang, "cardUnsave") : t(lang, "cardSave")}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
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

        {bannerCopy && (
          <div
            className={`mt-3.5 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[12.5px] font-medium leading-relaxed ${
              bannerStyle[deadline.state]
            }`}
          >
            <Hourglass size={15} aria-hidden className="mt-0.5 shrink-0" />
            <span>{bannerCopy}</span>
          </div>
        )}

        {/* Key-value grid */}
        <h3 className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
          {t(lang, "drawerJobDetails")}
        </h3>
        <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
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
            note={pendingDate ? t(lang, "drawerLastDatePendingNote") : undefined}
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
          <h3 className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            <ScrollText size={13} aria-hidden className="text-brand/70" />
            {t(lang, "drawerSummary")}
          </h3>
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
          <h3 className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            <ListChecks size={13} aria-hidden className="text-brand/70" />
            {t(lang, "drawerHowToApply")}
          </h3>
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
                <FileText size={15} aria-hidden className="shrink-0 text-amber-700" />
                <span className="truncate">{t(lang, "drawerNotification")}</span>
              </span>
              <Clock size={14} aria-hidden className="shrink-0 text-amber-700" />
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
              <FileText size={15} aria-hidden className="shrink-0 text-brand" />
              <span className="truncate">{t(lang, "drawerNotification")}</span>
            </span>
            <ExternalLink size={14} aria-hidden className="shrink-0 text-ink-soft" />
          </a>
        )}

        {/* Quiet toolkit strip */}
        <div className="mt-6">
          <h3 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            {t(lang, "drawerToolkitTitle")}
          </h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <ToolkitLink
              href={CVDESK_URL}
              icon={<FileText size={15} aria-hidden />}
              title={t(lang, "drawerCvTitle")}
              cta={t(lang, "drawerCvCta")}
            />
            <ToolkitLink
              href={PIXARA_URL}
              icon={<ImageIcon size={15} aria-hidden />}
              title={t(lang, "drawerResizeTitle")}
              cta={t(lang, "drawerResizeCta")}
            />
          </div>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="shrink-0 border-t border-line/80 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-6">
        {pendingApply && deadline.state !== "closed" && (
          <p className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold leading-snug text-amber-800">
            <Clock size={13} aria-hidden className="shrink-0" />
            {t(lang, "linkPendingNote")}
          </p>
        )}

        <div className="flex items-stretch gap-2">
          {deadline.state === "closed" ? (
            <span className="flex min-h-11 flex-1 items-center justify-center rounded-xl border border-line bg-slate-100 px-3 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-slate-500 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm">
              {t(lang, "closed")}
            </span>
          ) : pendingApply ? (
            <span className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-amber-800 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm">
              {t(lang, "drawerApply")}
              <Clock size={15} aria-hidden className="shrink-0" />
            </span>
          ) : (
            <a
              href={job.official_apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm"
            >
              {t(lang, "drawerApply")}
              <ExternalLink size={15} aria-hidden className="shrink-0" />
            </a>
          )}

          <a
            href={shareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/10 px-3 py-2.5 text-center text-[12.5px] font-semibold leading-tight text-[#128C7E] transition-colors duration-200 hover:bg-[#25D366]/20 sm:min-h-12 sm:flex-none sm:px-6 sm:text-sm"
          >
            <WhatsAppIcon size={15} className="shrink-0" />
            {t(lang, "drawerShare")}
          </a>
        </div>
      </div>
    </motion.aside>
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

interface ToolkitLinkProps {
  href: string;
  icon: ReactNode;
  title: string;
  cta: string;
}

function ToolkitLink({ href, icon, title, cta }: ToolkitLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-2.5 rounded-xl border border-line bg-slate-50/70 p-3 transition-colors duration-200 hover:border-brand/30 hover:bg-white"
    >
      <span
        aria-hidden
        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-brand ring-1 ring-emerald-100"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-semibold text-ink">
          {title}
        </span>
        <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-soft">
          {cta}
        </span>
      </span>
      <ArrowUpRight
        size={14}
        aria-hidden
        className="ml-auto shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
