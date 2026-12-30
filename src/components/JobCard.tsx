"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Clock,
  GraduationCap,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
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
  localizeField,
  pickText,
  t,
  type Lang,
} from "@/lib/i18n";
import { getJobPath } from "@/lib/slug";
import {
  getJobDeadline,
  initialsOf,
  isLastDatePending,
  isNewJob,
  type Job,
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
  const accent = categoryAccent(job.category);
  const leftRail = deadline.state === "closed" ? CLOSED_RAIL : accent.left;
  // Fresh openings get a "NEW" pill; closed ones never do.
  const isNew = isNewJob(job, todayIso);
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
      {/* Header: initials badge, organisation heading, share + bookmark */}
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-[13px] font-extrabold tracking-tight sm:h-11 sm:w-11 ${accent.monogram}`}
        >
          {initialsOf(job.organization)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold leading-snug tracking-tight text-ink sm:text-base">
            {/* A real link to the job's own page so crawlers and "open in new
                tab" see a stable URL; a plain click still opens the drawer.
                Long board names wrap to two lines instead of being cut off. */}
            <a
              href={getJobPath(job)}
              title={organization}
              onClick={(event) => {
                event.stopPropagation();
                // Ctrl/Cmd/Shift/middle click: let the browser open the page.
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey ||
                  event.button !== 0
                ) {
                  return;
                }
                event.preventDefault();
                onOpen(job.id);
              }}
              className="line-clamp-2 rounded-md text-left transition-colors duration-200 group-hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {organization}
            </a>
          </h3>
          <p
            title={title}
            className="mt-1 line-clamp-2 text-[12.5px] font-medium leading-snug text-ink-soft sm:text-[13px]"
          >
            {title}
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

      {/* Category, NEW pill, last date and live countdown */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${accent.badge}`}
          >
            {categoryLabel(lang, job.category)}
          </span>
          {isNew && (
            <span className="shrink-0 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-[0_1px_2px_rgba(190,18,60,0.35)]">
              {t(lang, "cardNew")}
            </span>
          )}
          <span className="text-[11.5px] text-ink-soft">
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
            DEADLINE_TONES[deadline.state]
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
