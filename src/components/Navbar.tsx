"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Briefcase, MessageCircle } from "lucide-react";
import { LANG_OPTIONS, t, type Lang } from "@/lib/i18n";
import { WHATSAPP_CHANNEL_URL } from "@/lib/site";

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

export default function Navbar({ lang, onLangChange }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl"
          aria-label="SakoriHub"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-[0_8px_20px_-10px_rgba(4,120,87,0.95)] transition-transform duration-200 group-hover:scale-[1.05]">
            <Briefcase size={17} strokeWidth={2.4} aria-hidden />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-extrabold tracking-tight text-ink sm:text-base">
              Sakori<span className="text-brand">Hub</span>
            </span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-wide text-ink-soft sm:block">
              {t(lang, "brandTagline")}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global language toggle */}
          <div
            role="group"
            aria-label={t(lang, "navLanguageAria")}
            className="flex items-center rounded-full border border-line bg-slate-100/80 p-0.5"
          >
            {LANG_OPTIONS.map((option) => {
              const active = option.code === lang;
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => onLangChange(option.code)}
                  aria-pressed={active}
                  className={`relative rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-200 sm:px-3 sm:text-xs ${
                    active ? "text-white" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-lang-pill"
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

          {/* WhatsApp alerts CTA — official channel */}
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(lang, "navWhatsAppAria")}
            className="group inline-flex h-9 items-center gap-2 rounded-full bg-brand px-3 text-xs font-semibold text-white shadow-[0_10px_24px_-14px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright sm:h-10 sm:px-4 sm:text-sm"
          >
            <MessageCircle
              size={16}
              strokeWidth={2.2}
              aria-hidden
              className="transition-transform duration-200 group-hover:-rotate-6"
            />
            <span className="hidden sm:inline">{t(lang, "navWhatsApp")}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
