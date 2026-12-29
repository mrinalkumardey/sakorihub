"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Building2,
  FileText,
  Info,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { t, type Lang, type TranslationKey } from "@/lib/i18n";
import { useStoredLang } from "@/lib/local-store";
import {
  CONTACT_EMAIL,
  GOOGLE_ADS_PARTNER_URL,
  GOOGLE_ADS_SETTINGS_URL,
  OPERATOR_URL,
  WHATSAPP_CHANNEL_URL,
  WHATSAPP_CONTACT_URL,
} from "@/lib/site";

export type StaticPageId = "about" | "contact" | "privacy";

/**
 * Shell for the lightweight trust pages (/about, /contact, /privacy): reuses the
 * navbar, footer and the same stored EN/AS language preference as the homepage.
 */
export default function StaticPage({ page }: { page: StaticPageId }) {
  const [lang, setLang] = useStoredLang();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div
      className={`flex min-h-dvh flex-col bg-canvas ${
        lang === "as" ? "font-assamese" : "font-sans"
      }`}
    >
      <Navbar lang={lang} onLangChange={setLang} />

      <main className="relative isolate flex-1 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(16,185,129,0.1),transparent_70%)]"
        />
        {page === "about" && <AboutContent lang={lang} />}
        {page === "contact" && <ContactContent lang={lang} />}
        {page === "privacy" && <PrivacyContent lang={lang} />}
      </main>

      <Footer lang={lang} />
    </div>
  );
}

/* ----------------------------- shared pieces ---------------------------- */

const inlineLink =
  "font-semibold text-brand underline decoration-brand/30 underline-offset-2 transition-colors duration-200 hover:decoration-brand";

const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-semibold text-white shadow-[0_12px_26px_-16px_rgba(4,120,87,0.95)] transition-colors duration-200 hover:bg-brand-bright";

const secondaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-[13px] font-semibold text-ink-soft transition-colors duration-200 hover:border-brand/30 hover:text-brand";

function PageIntro({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
        {eyebrow}
      </p>
      <h1 className="mt-2.5 text-balance text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">
        {title}
      </h1>
      <p className="mt-3.5 text-pretty text-[13.5px] leading-relaxed text-ink-soft sm:text-[15px]">
        {lead}
      </p>
    </div>
  );
}

function Card({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <h2 className="flex items-center gap-2.5 text-[14.5px] font-bold tracking-tight text-ink sm:text-base">
        <span
          aria-hidden
          className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
        >
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-ink-soft sm:text-[13.5px]">
        {children}
      </div>
    </section>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={inlineLink}
    >
      {children}
    </a>
  );
}

/* --------------------------------- about -------------------------------- */

const ABOUT_POINTS: {
  icon: ReactNode;
  title: TranslationKey;
  body: TranslationKey;
}[] = [
  {
    icon: <Landmark size={15} aria-hidden />,
    title: "aboutPoint1Title",
    body: "aboutPoint1Body",
  },
  {
    icon: <Banknote size={15} aria-hidden />,
    title: "aboutPoint2Title",
    body: "aboutPoint2Body",
  },
  {
    icon: <BadgeCheck size={15} aria-hidden />,
    title: "aboutPoint3Title",
    body: "aboutPoint3Body",
  },
  {
    icon: <Smartphone size={15} aria-hidden />,
    title: "aboutPoint4Title",
    body: "aboutPoint4Body",
  },
];

function AboutContent({ lang }: { lang: Lang }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <PageIntro
        eyebrow={t(lang, "aboutEyebrow")}
        title={t(lang, "aboutTitle")}
        lead={t(lang, "aboutLead")}
      />

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {ABOUT_POINTS.map((point) => (
          <div
            key={point.title}
            className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
          >
            <span
              aria-hidden
              className="grid h-8 w-8 place-items-center rounded-xl border border-emerald-200/70 bg-emerald-50 text-brand"
            >
              {point.icon}
            </span>
            <h2 className="mt-3 text-[13.5px] font-bold tracking-tight text-ink">
              {t(lang, point.title)}
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">
              {t(lang, point.body)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3.5 space-y-3.5">
        <Card
          icon={<Building2 size={16} aria-hidden />}
          title={t(lang, "aboutOperatorTitle")}
        >
          <p>{t(lang, "aboutOperatorBody")}</p>
          <p>
            <ExternalLink href={OPERATOR_URL}>
              {t(lang, "aboutOperatorLink")}
            </ExternalLink>
          </p>
        </Card>

        <Card
          icon={<ShieldCheck size={16} aria-hidden />}
          title={t(lang, "aboutVerifyTitle")}
        >
          <p>{t(lang, "aboutVerifyBody1")}</p>
          <p>{t(lang, "aboutVerifyBody2")}</p>
        </Card>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Link href="/" className={primaryButton}>
          {t(lang, "aboutCta")}
          <ArrowRight size={15} aria-hidden />
        </Link>
        <a
          href={WHATSAPP_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryButton}
        >
          <WhatsAppIcon size={15} className="shrink-0" />
          {t(lang, "aboutCtaAlerts")}
        </a>
      </div>
    </div>
  );
}

/* -------------------------------- contact ------------------------------- */

function ContactContent({ lang }: { lang: Lang }) {
  const whatsappHref = `${WHATSAPP_CONTACT_URL}?text=${encodeURIComponent(
    t(lang, "contactWhatsAppPrefill"),
  )}`;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <PageIntro
        eyebrow={t(lang, "contactEyebrow")}
        title={t(lang, "contactTitle")}
        lead={t(lang, "contactLead")}
      />

      <div className="mt-8 space-y-3.5">
        <Card
          icon={<WhatsAppIcon size={16} />}
          title={t(lang, "contactJobTitle")}
        >
          <p>{t(lang, "contactJobBody")}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryButton}
            >
              <WhatsAppIcon size={15} className="shrink-0" />
              {t(lang, "contactWhatsAppCta")}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className={secondaryButton}>
              <Mail size={15} aria-hidden />
              {t(lang, "contactEmailCta")}
            </a>
          </div>
        </Card>

        <Card
          icon={<Megaphone size={16} aria-hidden />}
          title={t(lang, "contactChannelTitle")}
        >
          <p>{t(lang, "contactChannelBody")}</p>
          <div className="pt-1">
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButton}
            >
              {t(lang, "contactChannelCta")}
              <ArrowUpRight size={14} aria-hidden />
            </a>
          </div>
        </Card>

        <Card
          icon={<MapPin size={16} aria-hidden />}
          title={t(lang, "contactOperatorTitle")}
        >
          <p>{t(lang, "contactOperatorBody")}</p>
          <p>
            <ExternalLink href={OPERATOR_URL}>
              {t(lang, "contactOperatorLink")}
            </ExternalLink>
          </p>
        </Card>
      </div>

      <p className="mt-5 text-center text-[11.5px] leading-relaxed text-ink-soft/80">
        {t(lang, "contactNote")}
      </p>
    </div>
  );
}

/* -------------------------------- privacy ------------------------------- */

function PrivacyContent({ lang }: { lang: Lang }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <PageIntro
        eyebrow={t(lang, "privacyEyebrow")}
        title={t(lang, "privacyTitle")}
        lead={t(lang, "privacyLead")}
      />
      <p className="mt-4 text-center text-[11.5px] font-semibold tracking-wide text-ink-soft/75">
        {t(lang, "privacyEffective")}
      </p>

      <div className="mt-8 space-y-3.5">
        <Card
          icon={<Info size={16} aria-hidden />}
          title={t(lang, "privacyDisclaimerTitle")}
        >
          <p>{t(lang, "privacyDisclaimerBody1")}</p>
          <p>{t(lang, "privacyDisclaimerBody2")}</p>
        </Card>

        <Card
          icon={<ShieldCheck size={16} aria-hidden />}
          title={t(lang, "privacyCookiesTitle")}
        >
          <p>{t(lang, "privacyCookiesBody1")}</p>
          <p>{t(lang, "privacyCookiesBody2")}</p>
          <p>
            {t(lang, "privacyCookiesBody3a")}
            <ExternalLink href={GOOGLE_ADS_SETTINGS_URL}>
              {t(lang, "privacyAdsSettingsLink")}
            </ExternalLink>
            {t(lang, "privacyCookiesBody3b")}
            <ExternalLink href={GOOGLE_ADS_PARTNER_URL}>
              {t(lang, "privacyAdsPartnerLink")}
            </ExternalLink>
            {t(lang, "privacyCookiesBody3c")}
          </p>
        </Card>

        <Card
          icon={<ArrowUpRight size={16} aria-hidden />}
          title={t(lang, "privacyLinksTitle")}
        >
          <p>{t(lang, "privacyLinksBody")}</p>
        </Card>

        <Card
          icon={<Mail size={16} aria-hidden />}
          title={t(lang, "privacyContactTitle")}
        >
          <p>
            {t(lang, "privacyContactBefore")}
            <a href={`mailto:${CONTACT_EMAIL}`} className={inlineLink}>
              {CONTACT_EMAIL}
            </a>
            {t(lang, "privacyContactAfter")}
          </p>
        </Card>

        <Card
          icon={<FileText size={16} aria-hidden />}
          title={t(lang, "privacyChangesTitle")}
        >
          <p>{t(lang, "privacyChangesBody")}</p>
        </Card>
      </div>
    </div>
  );
}
