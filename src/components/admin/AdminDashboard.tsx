"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FilePlus2,
  GitBranch,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Server,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import JobForm from "@/components/admin/JobForm";
import type { StorageBackend } from "@/lib/jobs-store";
import { getJobDeadline, todayIso, type Job } from "@/types/job";

interface AdminDashboardProps {
  initialJobs: Job[];
  initialBackend: StorageBackend;
  loadError: string | null;
}

type FormTarget = { mode: "create" } | { mode: "edit"; job: Job } | null;

export default function AdminDashboard({
  initialJobs,
  initialBackend,
  loadError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [backend, setBackend] = useState<StorageBackend>(initialBackend);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormTarget>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(loadError);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const today = useMemo(() => todayIso(), []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return jobs;

    return jobs.filter((job) =>
      [
        job.id,
        job.title_en,
        job.title_as,
        job.organization,
        job.location,
        job.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [jobs, query]);

  const stats = useMemo(() => {
    const manual = jobs.filter((job) => job.source !== "auto").length;
    return { total: jobs.length, manual, auto: jobs.length - manual };
  }, [jobs]);

  const backendHint =
    backend === "github"
      ? "Saving commits data/jobs.json to GitHub — Vercel redeploys automatically."
      : "Saving writes straight to data/jobs.json on this machine.";

  async function refresh() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/jobs", { cache: "no-store" });
      if (response.status === 401) {
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        jobs?: Job[];
        backend?: StorageBackend;
        error?: string;
      };
      if (!response.ok || !payload.jobs) {
        throw new Error(payload.error ?? "Could not reload the job list.");
      }

      setJobs(payload.jobs);
      if (payload.backend) setBackend(payload.backend);
      setError(null);
    } catch (refreshError) {
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Could not reload the job list.",
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function handleDelete(job: Job) {
    if (
      !window.confirm(
        `Delete "${job.title_en}"?\n\nThis removes it from data/jobs.json immediately.`,
      )
    ) {
      return;
    }

    setBusyId(job.id);
    setNotice(null);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/jobs/${encodeURIComponent(job.id)}`,
        { method: "DELETE" },
      );
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Delete failed.");
      }

      setNotice(`Deleted "${job.title_en}".`);
      await refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Delete failed.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.refresh();
  }

  async function handleSaved(message: string) {
    setForm(null);
    setNotice(message);
    setError(null);
    await refresh();
  }

  /* ------------------------------ render ----------------------------- */
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
            >
              <ArrowLeft size={14} aria-hidden />
              Site
            </Link>
            <span aria-hidden className="h-4 w-px bg-line" />
            <span className="truncate text-[13.5px] font-extrabold tracking-tight text-ink">
              SakoriHub <span className="text-brand">Admin</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <BackendBadge backend={backend} />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand sm:px-3"
            >
              <LogOut size={14} aria-hidden />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              Job openings
            </h1>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              {backendHint}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setError(null);
              setForm({ mode: "create" });
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright"
          >
            <FilePlus2 size={15} aria-hidden />
            New job
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Manual" value={stats.manual} hint="bot never touches" />
          <StatCard label="Auto" value={stats.auto} hint="refreshed every 6h" />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search openings</span>
            <Search
              size={15}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title, organisation, district or id…"
              className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-[13px] text-ink outline-none transition-colors duration-200 focus:border-brand/50"
            />
          </label>

          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12.5px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              aria-hidden
              className={refreshing ? "animate-spin" : undefined}
            />
            Refresh
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[12.5px] font-medium leading-relaxed text-red-700"
          >
            <TriangleAlert size={15} aria-hidden className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-[12.5px] font-medium leading-relaxed text-brand"
          >
            <CheckCircle2 size={15} aria-hidden className="mt-0.5 shrink-0" />
            {notice}
          </p>
        )}

        <p className="mt-4 text-[12px] font-medium text-ink-soft">
          Showing {visible.length} of {jobs.length} openings
        </p>

        <ul className="mt-2 space-y-2.5">
          {visible.map((job) => {
            const deadline = getJobDeadline(job, today);
            const expired = deadline.state === "closed";

            return (
              <li
                key={job.id}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14px] font-bold leading-snug tracking-tight text-ink">
                      {job.title_en}
                    </h3>
                    <SourceBadge source={job.source} />
                    {job.last_date_pending && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
                        Date pending
                      </span>
                    )}
                    {expired && (
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
                        Closed {Math.abs(deadline.daysLeft)}d ago
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-[12px] text-ink-soft">
                    {job.organization} · {job.location} · {job.category}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-soft/75">
                    {job.last_date_pending
                      ? "Last date pending"
                      : `Last date ${job.last_date}`}{" "}
                    · id <span className="font-mono">{job.id}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(null);
                      setError(null);
                      setForm({ mode: "edit", job });
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12.5px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand"
                  >
                    <Pencil size={14} aria-hidden />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(job)}
                    disabled={busyId === job.id}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-[12.5px] font-semibold text-red-600 transition-colors duration-200 hover:bg-red-50 disabled:opacity-60"
                  >
                    {busyId === job.id ? (
                      <Loader2 size={14} aria-hidden className="animate-spin" />
                    ) : (
                      <Trash2 size={14} aria-hidden />
                    )}
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && !error && (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
            <p className="text-[13.5px] font-semibold text-ink">
              {jobs.length === 0
                ? "No job openings yet."
                : "Nothing matches that search."}
            </p>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              {jobs.length === 0
                ? "Use “New job” to add the first opening."
                : "Try a different word, or clear the search box."}
            </p>
          </div>
        )}
      </main>

      {form && (
        <JobForm
          job={form.mode === "edit" ? form.job : null}
          onClose={() => setForm(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

/* ---------------------------- small pieces --------------------------- */

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2.5 shadow-card">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft/70">
        {label}
      </p>
      <p className="mt-0.5 text-lg font-extrabold leading-none text-ink">{value}</p>
      {hint && (
        <p className="mt-1 hidden text-[10.5px] text-ink-soft/80 sm:block">{hint}</p>
      )}
    </div>
  );
}

function SourceBadge({ source }: { source: Job["source"] }) {
  const auto = source === "auto";
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
        auto
          ? "border-sky-200 bg-sky-50 text-sky-700"
          : "border-emerald-100 bg-emerald-50 text-brand"
      }`}
    >
      {auto ? "Auto" : "Manual"}
    </span>
  );
}

function BackendBadge({ backend }: { backend: StorageBackend }) {
  const github = backend === "github";
  return (
    <span
      title={
        github
          ? "Writes go through the GitHub Contents API"
          : "Writes go to the local data/jobs.json file"
      }
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 text-[11.5px] font-semibold text-ink-soft"
    >
      {github ? (
        <GitBranch size={13} aria-hidden className="text-brand" />
      ) : (
        <Server size={13} aria-hidden className="text-brand" />
      )}
      <span className="hidden sm:inline">{github ? "GitHub" : "Local file"}</span>
    </span>
  );
}
