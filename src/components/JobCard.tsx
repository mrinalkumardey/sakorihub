"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Building2,
  Clock,
  GraduationCap,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  buildShareText,
  categoryLabel,
  formatDate,
  formatDeadlineLabel,
  localizeField,
  pickText,
  t,
  type Lang,
} from "@/lib/i18n";
import {
  getJobDeadline,
  initialsOf,
  isLastDatePending,
  type DeadlineState,
  type Job,
  type JobCategory,
} from "@/types/job";

interface JobCardProps {
  job: Job;
  lang: Lang;
  todayIso: string;
  index: number;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onOpen: (id: string) => void;
}

/** Emerald when there is time, amber at <= 5 days, red on the last day. */
const DEADLINE_STYLES: Record<DeadlineState, string> = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  soon: "border-amber-300 bg-amber-50 text-amber-800",
  today: "border-red-300 bg-red-50 text-red-700",
  closed: "border-slate-300 bg-slate-100 text-slate-600",
  pending: "border-slate-300 bg-slate-50 text-slate-700",
};

/**
 * Category accents so the grid is scannable at a glance: the 4px left edge,
 * the monogram square (soft tint + ring) and the category pill all share the
 * same tone. Closed cards swap the left edge for a muted slate one.
 */
const CATEGORY_ACCENTS: Record<
  JobCategory,
  { badge: string; monogram: string; left: string }
> = {
  "Assam Govt": {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    monogram:
      "border-emerald-200 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    left: "border-l-emerald-500 hover:border-l-emerald-600",
  },
  "Central / PSU": {
    badge: "border-indigo-200 bg-indigo-50 text-indigo-800",
    monogram:
      "border-indigo-200 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100",
    left: "border-l-indigo-500 hover:border-l-indigo-600",
  },
  "Private & Banking": {
    badge: "border-teal-200 bg-teal-50 text-teal-800",
    monogram: "border-teal-200 bg-teal-50 text-teal-700 ring-1 ring-teal-100",
    left: "border-l-teal-500 hover:border-l-teal-600",
  },
  "Walk-in": {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    monogram: "border-amber-200 bg-amber-50 text-amber-700 ring-1 ring-amber-100",
    left: "border-l-amber-500 hover:border-l-amber-600",
  },
};

/** Expired posts get a muted slate edge so they read differently from open ones. */
const CLOSED_LEFT = "border-l-slate-300";

/** Shared card shell: white surface, crisp 1px edge, 4px category rail on the left. */
const CARD_SURFACE =
  "border-y border-r border-l-4 border-y-slate-200/80 border-r-slate-200/80";

export default function JobCard({
  job,
  lang,
  todayIso,
  index,
  isSaved,
  onToggleSave,
  onOpen,
}: JobCardProps) {
  const deadline = getJobDeadline(job, todayIso);
  const pendingDate = isLastDatePending(job);
  const accent = CATEGORY_ACCENTS[job.category] ?? CATEGORY_ACCENTS["Assam Govt"];
  const leftRail = deadline.state === "closed" ? CLOSED_LEFT : accent.left;
  const title = pickText(lang, job.title_en, job.title_as);
  const organization = localizeField(job.organization, lang);
  const remuneration = localizeField(job.remuneration, lang);
  const shareHref = `https://wa.me/?text=${encodeURIComponent(
    buildShareText(job, lang),
  )}`;
  const delay = Math.min(index, 6) * 0.04;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{
        opacity: 1,
        scale: 1,
        transition: { duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] },
      }}
      exit={{ opacity: 0, scale: 0.985, transition: { duration: 0.16 } }}
      whileHover={{
        y: -4,
        transition: { type: "spring", stiffness: 420, damping: 30 },
      }}
      onClick={() => onOpen(job.id)}
      className={`group relative flex h-full cursor-pointer flex-col gap-3.5 rounded-2xl ${CARD_SURFACE} bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] transition-[box-shadow,border-color] duration-200 hover:shadow-lift sm:p-5 ${leftRail}`}
    >
      {/* Header: initials badge, title, share + bookmark */}
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-[13px] font-extrabold tracking-tight sm:h-11 sm:w-11 ${accent.monogram}`}
        >
          {initialsOf(job.organization)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-pretty text-[15px] font-bold leading-snug tracking-tight text-ink sm:text-base">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onOpen(job.id);
              }}
              className="rounded-md text-left transition-colors duration-200 group-hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {title}
            </button>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-ink-soft sm:text-[13px]">
            <Building2 size={13} aria-hidden className="shrink-0 text-slate-400" />
            <span className="truncate">{organization}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* One-tap WhatsApp share — never opens the drawer */}
          <a
            href={shareHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            aria-label={t(lang, "cardShare")}
            title={t(lang, "cardShare")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-soft transition-colors duration-200 hover:border-[#25D366]/50 hover:bg-[#25D366]/10 hover:text-[#128C7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40"
          >
            <WhatsAppIcon size={16} />
          </a>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave(job.id);
            }}
            aria-pressed={isSaved}
            aria-label={isSaved ? t(lang, "cardUnsave") : t(lang, "cardSave")}
            title={isSaved ? t(lang, "cardUnsave") : t(lang, "cardSave")}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
              isSaved
                ? "border-brand/30 bg-emerald-50 text-brand"
                : "border-line bg-white text-ink-soft hover:border-brand/30 hover:text-brand"
            }`}
          >
            <motion.span
              key={isSaved ? "saved" : "unsaved"}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 18 }}
              className="grid place-items-center"
            >
              <Bookmark
                size={16}
                strokeWidth={2.2}
                aria-hidden
                className={isSaved ? "fill-current" : undefined}
              />
            </motion.span>
          </button>
        </div>
      </div>

      {/* Key facts — the remuneration pill keeps its own row so neighbouring
          cards line up even when the other pills wrap differently */}
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill icon={<MapPin size={13} strokeWidth={2.2} />}>
            {localizeField(job.location, lang)}
          </Pill>
          <Pill icon={<GraduationCap size={13} strokeWidth={2.2} />}>
            {localizeField(job.qualification_level, lang)}
          </Pill>
          <Pill icon={<Users size={13} strokeWidth={2.2} />}>
            {localizeField(job.vacancies, lang)}
          </Pill>
        </div>
        <div className="flex items-center gap-1.5">
          <Pill icon={<Wallet size={13} strokeWidth={2.2} />} title={remuneration}>
            {remuneration}
          </Pill>
        </div>
      </div>

      {/* Category, last date and live countdown */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${accent.badge}`}
          >
            {categoryLabel(lang, job.category)}
          </span>
          <span className="truncate text-[11.5px] text-ink-soft">
            {pendingDate
              ? t(lang, "cardLastDatePending")
              : t(lang, "cardLastDate", {
                  date: formatDate(job.last_date, lang),
                })}
          </span>
        </div>

        <span
          suppressHydrationWarning
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold leading-tight ${
            DEADLINE_STYLES[deadline.state]
          }`}
        >
          <Clock size={12} strokeWidth={2.4} aria-hidden />
          {formatDeadlineLabel(lang, deadline.daysLeft, deadline.state)}
        </span>
      </div>
    </motion.article>
  );
}

interface PillProps {
  icon: ReactNode;
  children: ReactNode;
  title?: string;
}

function Pill({ icon, children, title }: PillProps) {
  return (
    <span
      title={title}
      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line/80 bg-slate-50/80 px-2 py-1 text-[11px] font-medium leading-tight text-ink-soft sm:text-xs"
    >
      <span aria-hidden className="shrink-0 text-brand/70">
        {icon}
      </span>
      <span className="truncate">{children}</span>
    </span>
  );
}
