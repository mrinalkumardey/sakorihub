"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Archive, Bookmark, ChevronDown, RotateCcw } from "lucide-react";
import { categoryLabel, localizeField, t, type Lang } from "@/lib/i18n";
import { CATEGORY_FILTERS, type CategoryFilter } from "@/types/job";

const ALL = "All";

interface FilterBarProps {
  lang: Lang;
  category: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  qualification: string;
  qualifications: string[];
  onQualificationChange: (qualification: string) => void;
  district: string;
  districts: string[];
  onDistrictChange: (district: string) => void;
  showSaved: boolean;
  onToggleSaved: () => void;
  savedCount: number;
  showClosed: boolean;
  onToggleClosed: () => void;
  closedCount: number;
  activeFilterCount: number;
  onClear: () => void;
}

function labelFor(lang: Lang, category: CategoryFilter): string {
  return category === "All"
    ? t(lang, "filterAll")
    : categoryLabel(lang, category);
}

export default function FilterBar({
  lang,
  category,
  onCategoryChange,
  qualification,
  qualifications,
  onQualificationChange,
  district,
  districts,
  onDistrictChange,
  showSaved,
  onToggleSaved,
  savedCount,
  showClosed,
  onToggleClosed,
  closedCount,
  activeFilterCount,
  onClear,
}: FilterBarProps) {
  const savedLabel =
    savedCount > 0
      ? t(lang, "filterSavedCount", { count: savedCount })
      : t(lang, "filterSaved");
  const closedLabel =
    closedCount > 0
      ? t(lang, "filterClosedCount", { count: closedCount })
      : t(lang, "filterClosed");

  return (
    <div className="rounded-2xl border border-line bg-white/85 p-2.5 shadow-card backdrop-blur-sm sm:p-3">
      {/* Category pills with a sliding layoutId indicator */}
      <div className="relative">
        <div
          role="group"
          aria-label={t(lang, "filterCategoryAria")}
          className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5"
        >
          {CATEGORY_FILTERS.map((option) => {
            const active = option === category;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onCategoryChange(option)}
                aria-pressed={active}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors duration-200 sm:px-4 sm:text-[13px] ${
                  active
                    ? "text-white"
                    : "text-ink-soft hover:bg-slate-100 hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="category-pill"
                    className="absolute inset-0 rounded-full bg-brand shadow-[0_8px_20px_-12px_rgba(4,120,87,0.95)]"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {labelFor(lang, option)}
                </span>
              </button>
            );
          })}
        </div>
        {/* Fade hint that the row scrolls sideways on small screens */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-[linear-gradient(to_left,rgba(255,255,255,0.96),rgba(255,255,255,0))] sm:hidden"
        />
      </div>

      {/* Qualification + district selects, saved toggle, clear */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <FilterSelect
            label={t(lang, "filterQualificationLabel")}
            allLabel={t(lang, "filterAllQualifications")}
            value={qualification}
            options={qualifications}
            lang={lang}
            onChange={onQualificationChange}
          />
          <FilterSelect
            label={t(lang, "filterDistrictLabel")}
            allLabel={t(lang, "filterAllDistricts")}
            value={district}
            options={districts}
            lang={lang}
            onChange={onDistrictChange}
          />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={showSaved}
          onClick={onToggleSaved}
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-semibold transition-colors duration-200 sm:text-[13px] ${
            showSaved
              ? "border-brand/30 bg-emerald-50 text-brand"
              : "border-line bg-white text-ink-soft hover:border-brand/30 hover:text-brand"
          }`}
        >
          <Bookmark
            size={14}
            strokeWidth={2.2}
            aria-hidden
            className={showSaved ? "fill-current" : ""}
          />
          <span>{savedLabel}</span>
        </button>

        {/* Closed archive toggle — expired recruitments stay browsable, but
            never mix into the active feed above */}
        <button
          type="button"
          role="switch"
          aria-checked={showClosed}
          onClick={onToggleClosed}
          className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-semibold transition-colors duration-200 sm:text-[13px] ${
            showClosed
              ? "border-slate-300 bg-slate-100 text-slate-700"
              : "border-line bg-white text-ink-soft hover:border-slate-300 hover:text-ink"
          }`}
        >
          <Archive size={14} strokeWidth={2.2} aria-hidden />
          <span>{closedLabel}</span>
        </button>

        <AnimatePresence initial={false}>
          {activeFilterCount > 0 && (
            <motion.button
              key="clear-filters"
              type="button"
              onClick={onClear}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-[12.5px] font-semibold text-ink-soft transition-colors duration-200 hover:text-brand sm:ml-auto sm:text-[13px]"
            >
              <RotateCcw size={14} aria-hidden />
              {t(lang, "filterClear")}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  allLabel: string;
  value: string;
  options: string[];
  lang: Lang;
  onChange: (value: string) => void;
}

function FilterSelect({
  label,
  allLabel,
  value,
  options,
  lang,
  onChange,
}: FilterSelectProps) {
  return (
    <label className="relative min-w-0 flex-1 sm:flex-none">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none truncate rounded-xl border border-line bg-white pl-3 pr-8 text-[12.5px] font-semibold text-ink-soft outline-none transition-colors duration-200 hover:border-brand/30 focus:border-brand/50 sm:min-w-[150px] sm:text-[13px]"
      >
        <option value={ALL}>{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {localizeField(option, lang)}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={2.4}
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft"
      />
    </label>
  );
}
