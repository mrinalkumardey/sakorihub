"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

/** Password gate shown at /admin until a session cookie exists. */
export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error ?? "Could not sign in.");
        return;
      }

      router.refresh();
    } catch {
      setError("Network error — please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="glow-emerald pointer-events-none absolute inset-0 -z-10"
      />
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />

      <Link
        href="/"
        className="absolute left-4 top-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft transition-colors duration-200 hover:text-brand sm:left-6 sm:top-6"
      >
        <ArrowLeft size={14} aria-hidden />
        Back to site
      </Link>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 shadow-card"
      >
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-[0_10px_24px_-12px_rgba(4,120,87,0.9)]">
          <LockKeyhole size={18} aria-hidden />
        </span>

        <h1 className="mt-4 text-lg font-extrabold tracking-tight text-ink">
          SakoriHub Admin
        </h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
          Enter the admin password to add, edit or remove job openings.
        </p>

        <label className="mt-5 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-soft">
            Password
          </span>
          <span className="relative block">
            <input
              type={visible ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoFocus
              autoComplete="current-password"
              required
              disabled={pending}
              className="h-11 w-full rounded-xl border border-line bg-white pl-3 pr-11 text-[14px] text-ink outline-none transition-colors duration-200 focus:border-brand/50 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setVisible((previous) => !previous)}
              aria-label={visible ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition-colors duration-200 hover:bg-slate-100 hover:text-ink"
            >
              {visible ? (
                <EyeOff size={16} aria-hidden />
              ) : (
                <Eye size={16} aria-hidden />
              )}
            </button>
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-medium leading-relaxed text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || password.length === 0}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[13.5px] font-semibold text-white transition-colors duration-200 hover:bg-brand-bright disabled:opacity-60"
        >
          {pending ? (
            <Loader2 size={15} className="animate-spin" aria-hidden />
          ) : (
            <ShieldCheck size={15} aria-hidden />
          )}
          {pending ? "Checking…" : "Unlock admin"}
        </button>

        <p className="mt-4 text-[11px] leading-relaxed text-ink-soft/80">
          The password comes from the{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10.5px]">
            ADMIN_PASSWORD
          </code>{" "}
          environment variable.
        </p>
      </form>
    </div>
  );
}
