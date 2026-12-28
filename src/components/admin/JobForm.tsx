"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Loader2, Save, X } from "lucide-react";
import {
  JOB_CATEGORIES,
  todayIso,
  type Job,
  type JobCategory,
} from "@/types/job";

interface JobFormProps {
  /** `null` creates a new opening; a job edits it in place. */
  job: Job | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormValues {
  title_en: string;
  title_as: string;
  organization: string;
  category: JobCategory;
  vacancies: string;
  location: string;
  qualification_level: string;
  qualification_text_en: string;
  qualification_text_as: string;
  remuneration: string;
  age_limit: string;
  application_fee: string;
  start_date: string;
  last_date: string;
  last_date_pending: boolean;
  selection_process_en: string;
  selection_process_as: string;
  summary_en: string;
  summary_as: string;
  how_to_apply_en: string;
  how_to_apply_as: string;
  official_apply_url: string;
  official_pdf_url: string;
  posted_at: string;
}

const QUALIFICATION_LEVELS = [
  "Graduate",
  "Post Graduate",
  "HS (10+2)",
  "HSLC (10th)",
  "Diploma",
  "ITI",
];

const inputClass =
  "h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-brand/50";

const textareaClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-[13px] leading-relaxed text-ink outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-brand/50";

function emptyValues(): FormValues {
  const today = todayIso();
  return {
    title_en: "",
    title_as: "",
    organization: "",
    category: "Assam Govt",
    vacancies: "",
    location: "",
    qualification_level: "Graduate",
    qualification_text_en: "",
    qualification_text_as: "",
    remuneration: "",
    age_limit: "",
    application_fee: "",
    start_date: today,
    last_date: "",
    last_date_pending: false,
    selection_process_en: "",
    selection_process_as: "",
    summary_en: "",
    summary_as: "",
    how_to_apply_en: "",
    how_to_apply_as: "",
    official_apply_url: "",
    official_pdf_url: "",
    posted_at: today,
  };
}

function valuesFromJob(job: Job): FormValues {
  return {
    title_en: job.title_en,
    title_as: job.title_as,
    organization: job.organization,
    category: job.category,
    vacancies: job.vacancies,
    location: job.location,
    qualification_level: job.qualification_level,
    qualification_text_en: job.qualification_text_en,
    qualification_text_as: job.qualification_text_as,
    remuneration: job.remuneration,
    age_limit: job.age_limit,
    application_fee: job.application_fee,
    start_date: job.start_date,
    last_date: job.last_date,
    last_date_pending: job.last_date_pending === true,
    selection_process_en: job.selection_process_en,
    selection_process_as: job.selection_process_as,
    summary_en: job.summary_en.join("\n"),
    summary_as: job.summary_as.join("\n"),
    how_to_apply_en: job.how_to_apply_en.join("\n"),
    how_to_apply_as: job.how_to_apply_as.join("\n"),
    official_apply_url: job.official_apply_url,
    official_pdf_url: job.official_pdf_url,
    posted_at: job.posted_at,
  };
}

/** Textarea → one bullet per non-empty line. */
function toList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function JobForm({ job, onClose, onSaved }: JobFormProps) {
  const [values, setValues] = useState<FormValues>(() =>
    job ? valuesFromJob(job) : emptyValues(),
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  // Lock background scroll and close on Escape while the modal is open.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !savingRef.current) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setErrors([]);

    try {
      const payload = {
        ...values,
        summary_en: toList(values.summary_en),
        summary_as: toList(values.summary_as),
        how_to_apply_en: toList(values.how_to_apply_en),
        how_to_apply_as: toList(values.how_to_apply_as),
      };

      const response = await fetch(
        job ? `/api/admin/jobs/${encodeURIComponent(job.id)}` : "/api/admin/jobs",
        {
          method: job ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job: payload }),
        },
      );

      const result = (await response.json().catch(() => ({}))) as {
        job?: Job;
        error?: string;
        errors?: string[];
      };

      if (!response.ok) {
        setErrors([
          result.error ?? "Could not save the opening.",
          ...(result.errors ?? []),
        ]);
        return;
      }

      const savedTitle = result.job?.title_en ?? values.title_en;
      onSaved(
        job ? `Updated “${savedTitle}”.` : `Added “${savedTitle}”.`,
      );
    } catch {
      setErrors(["Network error — please try again."]);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  /* ------------------------------ render ----------------------------- */
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-form-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
    >
      <button
        type="button"
        aria-label="Close form"
        onClick={() => {
          if (!saving) onClose();
        }}
        className="absolute inset-0 cursor-default bg-slate-900/45 backdrop-blur-[2px]"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-drawer sm:mx-4 sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line/80 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="job-form-title"
              className="truncate text-[15px] font-extrabold tracking-tight text-ink sm:text-base"
            >
              {job ? "Edit job opening" : "New job opening"}
            </h2>
            <p className="mt-0.5 truncate text-[11.5px] text-ink-soft">
              {job ? (
                <>
                  id <span className="font-mono">{job.id}</span> · saving marks
                  it as a manual entry
                </>
              ) : (
                "An id is generated from the English title."
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink-soft transition-colors duration-200 hover:bg-slate-100 hover:text-ink disabled:opacity-60"
          >
            <X size={16} strokeWidth={2.4} aria-hidden />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {errors.length > 0 && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5"
            >
              <p className="text-[12.5px] font-semibold text-red-700">
                {errors[0]}
              </p>
              {errors.length > 1 && (
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[12px] leading-relaxed text-red-600">
                  {errors.slice(1).map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <h3 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            Basics
          </h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <Field label="Title (English)">
              <input
                className={inputClass}
                value={values.title_en}
                onChange={(event) => update("title_en", event.target.value)}
                maxLength={160}
                required
                placeholder="Junior Assistant (Grade III)"
              />
            </Field>

            <Field label="Title (Assamese)">
              <input
                className={inputClass}
                value={values.title_as}
                onChange={(event) => update("title_as", event.target.value)}
                maxLength={160}
                required
                lang="as"
                placeholder="জুনিয়ৰ সহায়ক (গ্ৰেড ৩)"
              />
            </Field>

            <Field label="Organisation">
              <input
                className={inputClass}
                value={values.organization}
                onChange={(event) => update("organization", event.target.value)}
                maxLength={160}
                required
                placeholder="District Judiciary, Kamrup (Metro)"
              />
            </Field>

            <Field label="Category">
              <select
                className={`${inputClass} appearance-none pr-8`}
                value={values.category}
                onChange={(event) =>
                  update("category", event.target.value as JobCategory)
                }
                required
              >
                {JOB_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Vacancies" hint="e.g. 18 Posts">
              <input
                className={inputClass}
                value={values.vacancies}
                onChange={(event) => update("vacancies", event.target.value)}
                maxLength={160}
                required
              />
            </Field>

            <Field label="District / location">
              <input
                className={inputClass}
                value={values.location}
                onChange={(event) => update("location", event.target.value)}
                maxLength={160}
                required
                placeholder="Guwahati"
              />
            </Field>

            <Field label="Qualification level" hint="card pill + filter">
              <input
                className={inputClass}
                value={values.qualification_level}
                onChange={(event) =>
                  update("qualification_level", event.target.value)
                }
                list="qualification-levels"
                maxLength={160}
                required
              />
              <datalist id="qualification-levels">
                {QUALIFICATION_LEVELS.map((level) => (
                  <option key={level} value={level} />
                ))}
              </datalist>
            </Field>

            <Field label="Posted date">
              <input
                type="date"
                className={inputClass}
                value={values.posted_at}
                onChange={(event) => update("posted_at", event.target.value)}
                required
              />
            </Field>
          </div>

          <h3 className="mt-6 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            Eligibility, pay &amp; selection
          </h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <Field label="Qualification (English)" className="sm:col-span-2">
              <input
                className={inputClass}
                value={values.qualification_text_en}
                onChange={(event) =>
                  update("qualification_text_en", event.target.value)
                }
                maxLength={400}
                required
              />
            </Field>

            <Field label="Qualification (Assamese)" className="sm:col-span-2">
              <input
                className={inputClass}
                value={values.qualification_text_as}
                onChange={(event) =>
                  update("qualification_text_as", event.target.value)
                }
                maxLength={400}
                required
                lang="as"
              />
            </Field>

            <Field label="Remuneration">
              <input
                className={inputClass}
                value={values.remuneration}
                onChange={(event) => update("remuneration", event.target.value)}
                maxLength={400}
                required
                placeholder="₹14,000 – ₹60,500 + GP ₹6,200"
              />
            </Field>

            <Field label="Age limit">
              <input
                className={inputClass}
                value={values.age_limit}
                onChange={(event) => update("age_limit", event.target.value)}
                maxLength={400}
                required
                placeholder="18 – 40 years"
              />
            </Field>

            <Field label="Application fee">
              <input
                className={inputClass}
                value={values.application_fee}
                onChange={(event) =>
                  update("application_fee", event.target.value)
                }
                maxLength={400}
                required
                placeholder="₹250 (General) / ₹150 (SC/ST/OBC)"
              />
            </Field>

            <Field label="Selection process (English)">
              <input
                className={inputClass}
                value={values.selection_process_en}
                onChange={(event) =>
                  update("selection_process_en", event.target.value)
                }
                maxLength={400}
                required
              />
            </Field>

            <Field label="Selection process (Assamese)" className="sm:col-span-2">
              <input
                className={inputClass}
                value={values.selection_process_as}
                onChange={(event) =>
                  update("selection_process_as", event.target.value)
                }
                maxLength={400}
                required
                lang="as"
              />
            </Field>
          </div>

          <h3 className="mt-6 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            Dates &amp; official links
          </h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <Field label="Opening date">
              <input
                type="date"
                className={inputClass}
                value={values.start_date}
                onChange={(event) => update("start_date", event.target.value)}
                required
              />
            </Field>

            <Field label="Last date" hint="drives the countdown badge">
              <input
                type="date"
                className={inputClass}
                value={values.last_date}
                onChange={(event) => update("last_date", event.target.value)}
                required
              />
            </Field>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 sm:col-span-2">
              <input
                type="checkbox"
                checked={values.last_date_pending}
                onChange={(event) =>
                  update("last_date_pending", event.target.checked)
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#047857]"
              />
              <span className="text-[12px] leading-relaxed text-ink-soft">
                <span className="block font-semibold text-ink">
                  Last date not confirmed yet
                </span>
                Shows “Check official notification for exact last date.” and
                hides the countdown. The date above is then only a placeholder.
              </span>
            </label>

            <Field label="Official apply URL" className="sm:col-span-2">
              <input
                type="url"
                className={inputClass}
                value={values.official_apply_url}
                onChange={(event) =>
                  update("official_apply_url", event.target.value)
                }
                maxLength={500}
                required
                placeholder="https://..."
              />
            </Field>

            <Field label="Official notification URL" className="sm:col-span-2">
              <input
                type="url"
                className={inputClass}
                value={values.official_pdf_url}
                onChange={(event) =>
                  update("official_pdf_url", event.target.value)
                }
                maxLength={500}
                required
                placeholder="https://.../notification.pdf"
              />
            </Field>
          </div>

          <h3 className="mt-6 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
            Summary &amp; how to apply
          </h3>
          <p className="mt-1 text-[11px] text-ink-soft/80">
            One bullet per line. Up to 8 lines per box.
          </p>
          <div className="mt-2 grid gap-3">
            <Field label="Summary (English)">
              <textarea
                className={textareaClass}
                rows={3}
                value={values.summary_en}
                onChange={(event) => update("summary_en", event.target.value)}
                required
              />
            </Field>

            <Field label="Summary (Assamese)">
              <textarea
                className={textareaClass}
                rows={3}
                value={values.summary_as}
                onChange={(event) => update("summary_as", event.target.value)}
                required
                lang="as"
              />
            </Field>

            <Field label="How to apply (English)">
              <textarea
                className={textareaClass}
                rows={3}
                value={values.how_to_apply_en}
                onChange={(event) =>
                  update("how_to_apply_en", event.target.value)
                }
                required
              />
            </Field>

            <Field label="How to apply (Assamese)">
              <textarea
                className={textareaClass}
                rows={3}
                value={values.how_to_apply_as}
                onChange={(event) =>
                  update("how_to_apply_as", event.target.value)
                }
                required
                lang="as"
              />
            </Field>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line/80 bg-white/95 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-[12.5px] font-semibold text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={15} aria-hidden className="animate-spin" />
            ) : (
              <Save size={15} aria-hidden />
            )}
            {saving ? "Saving…" : job ? "Save changes" : "Create opening"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

function Field({ label, hint, className, children }: FieldProps) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1 flex items-baseline justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
        {label}
        {hint && (
          <span className="text-[10px] font-medium normal-case tracking-normal text-ink-soft/70">
            {hint}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}
