"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Clock, Search, Users, X } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";

interface HeroProps {
  lang: Lang;
  query: string;
  onQueryChange: (value: string) => void;
  /** Active openings — drives the live pill and the snapshot strip. */
  activeCount: number;
  /** Pre-formatted vacancy total for active jobs, e.g. "36,000+". */
  vacanciesLabel: string;
  /** Active jobs with a confirmed last date inside the next 7 days. */
  closingThisWeek: number;
}

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.03 } },
};

export default function Hero({
  lang,
  query,
  onQueryChange,
  activeCount,
  vacanciesLabel,
  closingThisWeek,
}: HeroProps) {
  const chips = [
    t(lang, "heroChip1"),
    t(lang, "heroChip2"),
    t(lang, "heroChip3"),
  ];

  return (
    <section id="top" className="relative isolate overflow-hidden">
      {/* Soft emerald glow behind the headline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(16,185,129,0.12),transparent_70%)]"
      />

      {/* Whisper-light contour lines hinting at the Brahmaputra valley and NE hills (inline, ~1 KB) */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none opacity-[0.05] text-emerald-900"
      >
        <path d="M-40 286 C 120 250 220 306 380 282 C 540 258 610 196 780 224 C 930 249 1010 312 1240 268" />
        <path d="M-40 322 C 130 292 236 344 396 318 C 560 292 640 240 800 264 C 950 286 1024 340 1240 302" />
        <path d="M-40 356 C 140 332 250 378 410 354 C 580 328 660 288 820 308 C 960 326 1040 368 1240 336" />
        <path d="M-40 250 C 110 220 200 268 350 244 C 500 220 590 156 760 186 C 920 214 1000 272 1240 232" />
        <path d="M-40 214 C 100 190 180 228 320 208 C 470 186 560 118 730 148 C 890 176 980 228 1240 196" />
        <path d="M 880 84 C 936 52 1010 56 1052 92 C 1096 130 1088 186 1032 210 C 978 232 906 216 878 168 C 856 130 846 104 880 84 Z" />
        <path d="M 916 104 C 956 82 1004 86 1030 110 C 1058 136 1052 172 1016 188 C 980 204 932 194 912 162 C 896 136 892 118 916 104 Z" />
        <path d="M 950 122 C 974 108 1002 110 1016 126 C 1030 142 1026 164 1004 172 C 982 180 956 174 944 154 C 936 140 936 132 950 122 Z" />
        <path d="M 120 96 C 152 76 196 80 214 104 C 232 128 224 158 194 168 C 164 178 128 166 114 140 C 104 118 102 106 120 96 Z" />
        <path d="M 146 112 C 166 100 192 102 202 116 C 212 130 206 148 188 154 C 170 160 150 152 142 136 C 136 124 136 118 146 112 Z" />
      </svg>

      {/* Fade the backdrop into the page before the filter bar */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 bg-[linear-gradient(to_bottom,rgba(248,250,252,0),#F8FAFC)]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pb-7 pt-10 sm:px-6 sm:pb-9 sm:pt-16">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-3xl text-center"
        >
          {/* Live openings indicator */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/85 py-1 pl-2.5 pr-3 text-[11px] font-semibold text-brand shadow-pill backdrop-blur sm:text-xs"
          >
            <span className="relative grid h-2 w-2 place-items-center" aria-hidden>
              <span className="absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-live-ring" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            <span>{t(lang, "heroLive")}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-emerald-200" />
            <span className="text-ink-soft" suppressHydrationWarning>
              {t(lang, "heroActiveOpenings", { count: activeCount })}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-balance text-[28px] font-extrabold leading-[1.16] tracking-tight text-ink sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]"
          >
            {t(lang, "heroTitleLead")}
            <span className="text-brand">{t(lang, "heroTitleAccent")}</span>
            {t(lang, "heroTitleTail")}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-xl text-pretty text-[13.5px] leading-relaxed text-ink-soft sm:text-[15px]"
          >
            {t(lang, "heroSubtitle")}
          </motion.p>

          {/* Real-time search */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-7 max-w-2xl"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-card transition-[border-color,box-shadow] duration-200 focus-within:border-brand/45 focus-within:shadow-lift sm:p-2">
              <span className="ml-1.5 shrink-0 text-ink-soft sm:ml-2" aria-hidden>
                <Search size={18} strokeWidth={2.2} />
              </span>
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder={t(lang, "heroSearchPlaceholder")}
                aria-label={t(lang, "heroSearchAria")}
                className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-slate-400 sm:h-11"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label={t(lang, "heroSearchClear")}
                  className="mr-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors duration-200 hover:bg-slate-100 hover:text-ink"
                >
                  <X size={16} strokeWidth={2.4} aria-hidden />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[11px] sm:text-xs">
              <span className="font-medium text-ink-soft/70">
                {t(lang, "heroChipLabel")}
              </span>
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onQueryChange(chip)}
                  className="rounded-full border border-line bg-white/70 px-2.5 py-1 font-medium text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand"
                >
                  {chip}
                </button>
              ))}
              <span className="ml-1 inline-flex items-center gap-1 font-medium text-ink-soft/80">
                <BadgeCheck size={13} aria-hidden className="text-brand-bright" />
                {t(lang, "heroTrust")}
              </span>
            </div>
          </motion.div>

          {/* Live snapshot — computed from the active openings in data/jobs.json */}
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white/85 px-3 py-1.5 text-[11.5px] font-semibold text-ink shadow-pill backdrop-blur sm:text-xs">
              <span className="relative grid h-2 w-2 place-items-center" aria-hidden>
                <span className="absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-live-ring" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              <span className="tabular-nums" suppressHydrationWarning>
                {t(lang, "snapshotActive", { count: activeCount })}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/85 px-3 py-1.5 text-[11.5px] font-semibold text-ink-soft shadow-pill backdrop-blur sm:text-xs">
              <Users size={13} aria-hidden className="shrink-0 text-brand/80" />
              <span className="tabular-nums" suppressHydrationWarning>
                {t(lang, "snapshotVacancies", { count: vacanciesLabel })}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3 py-1.5 text-[11.5px] font-semibold text-amber-800 shadow-pill sm:text-xs">
              <Clock size={13} aria-hidden className="shrink-0" />
              <span className="tabular-nums" suppressHydrationWarning>
                {t(lang, "snapshotClosing", { count: closingThisWeek })}
              </span>
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
