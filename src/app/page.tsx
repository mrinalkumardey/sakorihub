"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import {
  Archive,
  Bookmark,
  ChevronDown,
  RotateCcw,
  SearchX,
  Sparkles,
  X,
} from "lucide-react";
import jobsData from "../../data/jobs.json";
import FilterBar from "@/components/FilterBar";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import JobCard from "@/components/JobCard";
import JobDrawer from "@/components/JobDrawer";
import Navbar from "@/components/Navbar";
import { formatVacancyTotal, localizeField, t, type Lang } from "@/lib/i18n";
import { useSavedJobIds, useStoredLang } from "@/lib/local-store";
import {
  daysUntil,
  isJobActive,
  parseVacancies,
  sortJobsForFeed,
  todayIso as getTodayIso,
  type CategoryFilter,
  type Job,
} from "@/types/job";

const JOBS = jobsData as Job[];
const ALL = "All";
/** "Closing this week" in the hero snapshot counts confirmed dates inside 7 days. */
const CLOSING_SOON_WINDOW_DAYS = 7;
/** Cards rendered per page; "Load More" reveals the next batch. */
const PAGE_SIZE = 12;

export default function Home() {
  /* Language + bookmarks live in a small localStorage store. */
  const [lang, setLang] = useStoredLang();
  const [savedIds, toggleSaved] = useSavedJobIds();

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const [category, setCategory] = useState<CategoryFilter>("All");
  const [qualification, setQualification] = useState<string>(ALL);
  const [district, setDistrict] = useState<string>(ALL);
  const [showSaved, setShowSaved] = useState(false);
  /* Active feed by default; the Closed pill switches to the expired archive. */
  const [showClosed, setShowClosed] = useState(false);

  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [today, setToday] = useState<string>(() => getTodayIso());

  /* --- Keep <html lang> and countdowns honest ---------------------- */
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const refresh = () => setToday(getTodayIso());
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  /* --- Derived data ------------------------------------------------- */
  const qualifications = useMemo(
    () => Array.from(new Set(JOBS.map((job) => job.qualification_level))),
    [],
  );

  const districts = useMemo(
    () => Array.from(new Set(JOBS.map((job) => job.location))).sort(),
    [],
  );

  const activeCount = useMemo(
    () => JOBS.filter((job) => isJobActive(job, today)).length,
    [today],
  );

  /* Expired entries are archived, never deleted — this is the Closed pill count. */
  const closedCount = JOBS.length - activeCount;

  /* --- Hero snapshot: active jobs · total vacancies · closing this week --- */
  const vacanciesLabel = useMemo(
    () =>
      formatVacancyTotal(
        JOBS.filter((job) => isJobActive(job, today)).reduce(
          (total, job) => total + parseVacancies(job.vacancies),
          0,
        ),
      ),
    [today],
  );

  const closingThisWeek = useMemo(
    () =>
      JOBS.filter((job) => {
        // A pending last date is a placeholder window, not a real deadline.
        if (job.last_date_pending) return false;
        const days = daysUntil(job.last_date, today);
        return days >= 0 && days <= CLOSING_SOON_WINDOW_DAYS;
      }).length,
    [today],
  );

  const filteredJobs = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();

    const matches = JOBS.filter((job) => {
      // Open feed (incl. pending-date posts) vs. the Closed archive.
      const isActive = isJobActive(job, today);
      if (showClosed ? isActive : !isActive) return false;
      if (category !== ALL && job.category !== category) return false;
      if (qualification !== ALL && job.qualification_level !== qualification)
        return false;
      if (district !== ALL && job.location !== district) return false;
      if (showSaved && !savedIds.includes(job.id)) return false;
      if (!needle) return true;

      const haystack = [
        job.title_en,
        job.title_as,
        job.organization,
        job.location,
        job.qualification_level,
        job.qualification_text_en,
        job.qualification_text_as,
        job.category,
        localizeField(job.organization, lang),
        localizeField(job.location, lang),
        localizeField(job.qualification_level, lang),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(needle);
    });

    // Newest `posted_at` first for the open feed; closed openings sort by most
    // recently closed, so a freshly scraped listing always lands at the top.
    return sortJobsForFeed(matches, today);
  }, [
    category,
    qualification,
    district,
    showSaved,
    showClosed,
    savedIds,
    deferredQuery,
    lang,
    today,
  ]);

  /* --- Pagination: 12 cards per page; every filter change resets it --- */
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visibleJobs = filteredJobs.slice(0, visibleCount);
  const remainingCount = filteredJobs.length - visibleJobs.length;

  const handleLoadMore = useCallback(() => {
    setVisibleCount((count) => count + PAGE_SIZE);
  }, []);

  const selectedJob = useMemo(
    () => JOBS.find((job) => job.id === selectedJobId) ?? null,
    [selectedJobId],
  );

  const activeFilterCount =
    (category !== ALL ? 1 : 0) +
    (qualification !== ALL ? 1 : 0) +
    (district !== ALL ? 1 : 0) +
    (showSaved ? 1 : 0) +
    (showClosed ? 1 : 0) +
    (query.trim().length > 0 ? 1 : 0);

  const savedIsEmpty = showSaved && savedIds.length === 0;

  /* --- Handlers ----------------------------------------------------- */
  const handleOpenJob = useCallback((id: string) => setSelectedJobId(id), []);
  const handleCloseJob = useCallback(() => setSelectedJobId(null), []);

  const handleClearFilters = useCallback(() => {
    setQuery("");
    setCategory("All");
    setQualification(ALL);
    setDistrict(ALL);
    setShowSaved(false);
    setShowClosed(false);
    setVisibleCount(PAGE_SIZE);
  }, []);

  /* Any filter or search change restarts the grid at the first page. */
  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleCategoryChange = useCallback((value: CategoryFilter) => {
    setCategory(value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleQualificationChange = useCallback((value: string) => {
    setQualification(value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleDistrictChange = useCallback((value: string) => {
    setDistrict(value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleToggleSaved = useCallback(() => {
    setShowSaved((previous) => !previous);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleToggleClosed = useCallback(() => {
    setShowClosed((previous) => !previous);
    setVisibleCount(PAGE_SIZE);
  }, []);

  /* --- Render ------------------------------------------------------- */
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`flex min-h-dvh flex-col bg-canvas ${
          lang === "as" ? "font-assamese" : "font-sans"
        }`}
      >
        <Navbar lang={lang} onLangChange={setLang} />

        <main className="flex-1">
          <CmaaaBanner lang={lang} />

          <Hero
            lang={lang}
            query={query}
            onQueryChange={handleQueryChange}
            activeCount={activeCount}
            vacanciesLabel={vacanciesLabel}
            closingThisWeek={closingThisWeek}
          />

          <section
            id="openings"
            className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6"
          >
            <FilterBar
              lang={lang}
              category={category}
              onCategoryChange={handleCategoryChange}
              qualification={qualification}
              qualifications={qualifications}
              onQualificationChange={handleQualificationChange}
              district={district}
              districts={districts}
              onDistrictChange={handleDistrictChange}
              showSaved={showSaved}
              onToggleSaved={handleToggleSaved}
              savedCount={savedIds.length}
              showClosed={showClosed}
              onToggleClosed={handleToggleClosed}
              closedCount={closedCount}
              activeFilterCount={activeFilterCount}
              onClear={handleClearFilters}
            />

            <p className="mt-4 text-[12.5px] font-medium text-ink-soft sm:text-[13px]">
              {t(lang, "resultsCount", {
                shown: visibleJobs.length,
                total: filteredJobs.length,
              })}
            </p>

            {showClosed && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600">
                <Archive size={12} aria-hidden className="shrink-0" />
                {t(lang, "closedArchiveNote")}
              </p>
            )}

            {filteredJobs.length > 0 ? (
              <>
                <motion.div
                  layout
                  className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {visibleJobs.map((job, index) => (
                      <JobCard
                        key={job.id}
                        job={job}
                        lang={lang}
                        todayIso={today}
                        index={index}
                        isSaved={savedIds.includes(job.id)}
                        onToggleSave={toggleSaved}
                        onOpen={handleOpenJob}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>

                {remainingCount > 0 && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-5 text-[13px] font-semibold text-ink shadow-card transition-colors duration-200 hover:border-brand/40 hover:text-brand"
                    >
                      {t(lang, "loadMoreOpenings", { count: remainingCount })}
                      <ChevronDown size={15} strokeWidth={2.4} aria-hidden />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                lang={lang}
                savedIsEmpty={savedIsEmpty}
                onClear={handleClearFilters}
              />
            )}
          </section>
        </main>

        <Footer lang={lang} />

        <JobDrawer
          job={selectedJob}
          lang={lang}
          todayIso={today}
          isSaved={selectedJob ? savedIds.includes(selectedJob.id) : false}
          onToggleSave={toggleSaved}
          onClose={handleCloseJob}
          onLangChange={setLang}
        />
      </div>
    </MotionConfig>
  );
}

/**
 * Slim, dismissible highlight strip for the CMAAA 3.0 guide at the top of the
 * homepage. Single line on desktop, wraps gracefully on small screens.
 */
function CmaaaBanner({ lang }: { lang: Lang }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="border-b border-emerald-100 bg-emerald-50/80">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
        <Link
          href="/cmaaa-3-0"
          className="group flex min-w-0 flex-1 items-center justify-center gap-1.5 text-center text-[11.5px] font-semibold leading-snug text-brand transition-colors duration-200 hover:text-emerald-800 sm:text-[12.5px]"
        >
          <Sparkles
            size={13}
            aria-hidden
            className="hidden shrink-0 sm:block"
          />
          <span>
            {lang === "as"
              ? "CMAAA 3.0 আৰম্ভ — যোগ্যতা পৰীক্ষা, নথিপত্ৰ আৰু আবেদন গাইড →"
              : "CMAAA 3.0 Launched — Eligibility Checker, Docs & Apply Guide →"}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={
            lang === "as"
              ? "CMAAA 3.0 বেণাৰ বন্ধ কৰক"
              : "Dismiss CMAAA 3.0 banner"
          }
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-brand/70 transition-colors duration-200 hover:bg-emerald-100 hover:text-brand"
        >
          <X size={13} strokeWidth={2.6} aria-hidden />
        </button>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  lang: Lang;
  savedIsEmpty: boolean;
  onClear: () => void;
}

function EmptyState({ lang, savedIsEmpty, onClear }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/70 px-6 py-14 text-center"
    >
      <span
        aria-hidden
        className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-ink-soft"
      >
        {savedIsEmpty ? <Bookmark size={20} /> : <SearchX size={20} />}
      </span>
      <h3 className="mt-4 text-base font-bold text-ink">
        {t(lang, savedIsEmpty ? "emptySavedTitle" : "emptyTitle")}
      </h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-ink-soft">
        {t(lang, savedIsEmpty ? "emptySavedSubtitle" : "emptySubtitle")}
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-brand-bright"
      >
        <RotateCcw size={14} aria-hidden />
        {t(lang, "emptyAction")}
      </button>
    </motion.div>
  );
}
