import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  FileText,
  Image as ImageIcon,
  Info,
} from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { t, type Lang } from "@/lib/i18n";
import { CVDESK_URL, PIXARA_TOOLS_URL, WHATSAPP_CHANNEL_URL } from "@/lib/site";

interface FooterProps {
  lang: Lang;
}

export default function Footer({ lang }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-6 border-t border-line bg-white/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-[1.5fr_1fr]">
          {/* Brand + about */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white"
              >
                <Briefcase size={15} strokeWidth={2.4} />
              </span>
              <span className="text-[15px] font-extrabold tracking-tight text-ink">
                Sakori<span className="text-brand">Hub</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-ink-soft">
              {t(lang, "footerAbout")}
            </p>
            <p className="mt-3 text-[11.5px] font-semibold text-brand">
              {t(lang, "footerNoBloat")}
            </p>
          </div>

          {/* Free tools */}
          <div>
            <h3 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
              {t(lang, "footerToolsTitle")}
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={CVDESK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-[12.5px] font-semibold text-ink transition-colors duration-200 hover:border-brand/30 hover:text-brand"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText
                      size={14}
                      aria-hidden
                      className="shrink-0 text-brand"
                    />
                    <span className="truncate">{t(lang, "footerCvDesk")}</span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden
                    className="shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </li>
              <li>
                <a
                  href={PIXARA_TOOLS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-[12.5px] font-semibold text-ink transition-colors duration-200 hover:border-brand/30 hover:text-brand"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ImageIcon
                      size={14}
                      aria-hidden
                      className="shrink-0 text-brand"
                    />
                    <span className="truncate">{t(lang, "footerPixara")}</span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden
                    className="shrink-0 text-ink-soft transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 flex gap-2.5 rounded-xl border border-line bg-white p-3.5">
          <Info size={15} aria-hidden className="mt-0.5 shrink-0 text-brand" />
          <p className="text-[11.5px] leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">
              {t(lang, "footerDisclaimerLabel")}:{" "}
            </span>
            {t(lang, "footerDisclaimer")}
          </p>
        </div>

        {/* Single-row footer: trust pages + copyright */}
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-line/80 pt-5 sm:flex-row sm:items-center">
          <nav
            aria-label={t(lang, "footerNavAria")}
            className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11.5px] font-semibold text-ink-soft"
          >
            <Link
              href="/about"
              className="rounded px-0.5 py-0.5 transition-colors duration-200 hover:text-brand"
            >
              {t(lang, "footerAboutLink")}
            </Link>
            <span aria-hidden className="text-line">
              ·
            </span>
            <Link
              href="/contact"
              className="rounded px-0.5 py-0.5 transition-colors duration-200 hover:text-brand"
            >
              {t(lang, "footerContactLink")}
            </Link>
            <span aria-hidden className="text-line">
              ·
            </span>
            <Link
              href="/privacy"
              className="rounded px-0.5 py-0.5 transition-colors duration-200 hover:text-brand"
            >
              {t(lang, "footerPrivacyLink")}
            </Link>
            <span aria-hidden className="text-line">
              ·
            </span>
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(lang, "footerWhatsAppChannel")}
              className="inline-flex items-center gap-1.5 rounded px-0.5 py-0.5 transition-colors duration-200 hover:text-brand"
            >
              <WhatsAppIcon size={12} className="shrink-0" />
              {t(lang, "footerWhatsAppChannel")}
            </a>
          </nav>

          <p
            suppressHydrationWarning
            className="text-[11.5px] font-medium text-ink-soft/80"
          >
            {t(lang, "footerRights", { year })}
          </p>
        </div>
      </div>
    </footer>
  );
}
