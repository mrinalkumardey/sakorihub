import { getJobUrl } from "@/lib/slug";
import { isLastDatePending } from "@/types/job";
import type { DeadlineState, Job, JobCategory } from "@/types/job";

export type Lang = "en" | "as";

export const LANG_OPTIONS: ReadonlyArray<{ code: Lang; label: string }> = [
  { code: "en", label: "EN" },
  { code: "as", label: "অসমীয়া" },
];

/* ------------------------------------------------------------------ *
 * English UI strings. Every key here must also exist in `asStrings`.
 * ------------------------------------------------------------------ */
const enStrings = {
  // Navbar
  brandTagline: "Jobs · Assam & Northeast",
  navWhatsApp: "WhatsApp Alerts",
  navWhatsAppAria: "Get job alerts on WhatsApp",
  navLanguageAria: "Switch language",

  // Hero
  heroLive: "Live",
  heroActiveOpenings: "{count} active openings",
  heroTitleLead: "Government and private jobs in ",
  heroTitleAccent: "Assam & Northeast India",
  heroTitleTail: ", without the noise.",
  heroSubtitle:
    "Every opening links straight to the official notification. No login, no ads — just clear details and direct official links.",
  heroSearchPlaceholder: "Search role, district or degree…",
  heroSearchAria: "Search jobs by role, district or qualification",
  heroSearchClear: "Clear search",
  heroTrust: "Official sources only",
  heroChipLabel: "Try",
  heroChip1: "Junior Assistant",
  heroChip2: "Forest Guard",
  heroChip3: "Graduate",
  snapshotActive: "{count} Active Jobs",
  snapshotVacancies: "{count} Posts",
  snapshotClosing: "{count} Closing This Week",

  // Filters
  filterAll: "All",
  filterAssamGovt: "Assam Govt",
  filterPrivateBanking: "Private & Banking",
  filterWalkIn: "Walk-in",
  filterCentralPsu: "Central / PSU",
  filterCategoryAria: "Filter jobs by category",
  filterQualificationLabel: "Qualification",
  filterAllQualifications: "All qualifications",
  filterDistrictLabel: "District",
  filterAllDistricts: "All districts",
  filterSaved: "Saved Jobs",
  filterSavedCount: "Saved Jobs ({count})",
  filterClosed: "Closed",
  filterClosedCount: "Closed ({count})",
  filterClear: "Clear filters",
  resultsCount: "Showing {shown} of {total} openings",
  resultsEmpty: "No openings to show",
  closedArchiveNote: "Closed recruitments — these deadlines have passed",
  loadMoreOpenings: "Load More Openings ({count} more)",

  // Job card
  cardSave: "Save job",
  cardUnsave: "Remove from saved",
  cardShare: "Share on WhatsApp",
  cardNew: "NEW",
  cardLastDate: "Last date {date}",
  cardLastDatePending: "Last date not announced",
  cardPosted: "Posted {date}",
  daysLeft: "{days} days left",
  daysLeftOne: "1 day left",
  closesToday: "Closes today",
  deadlinePending: "Date to be announced",
  closed: "Closed",

  // Drawer
  drawerClose: "Close",
  drawerJobDetails: "Job details",
  drawerOpeningDate: "Opening Date",
  drawerLastDate: "Last Date",
  drawerVacancies: "Vacancies",
  drawerRemuneration: "Remuneration",
  drawerAgeLimit: "Age Limit",
  drawerApplicationFee: "Application Fee",
  drawerEligibility: "Eligibility",
  drawerSelection: "Selection Process",
  drawerSummary: "Summary",
  drawerHowToApply: "How to Apply",
  drawerNotification: "Official notification (PDF)",
  drawerApply: "Apply on Official Site",
  drawerShare: "Share on WhatsApp",
  drawerPostedOn: "Posted {date}",
  drawerUrgentToday:
    "Last date is today — submit your application before the portal closes.",
  drawerUrgentSoon: "Only {days} days left to apply.",
  drawerClosedNote:
    "Applications for this opening are closed. You can still read the official notification.",
  drawerToolkitTitle: "Quick toolkit",
  drawerCvTitle: "Need a CV for this role?",
  drawerCvCta: "Build a clean CV free on CVDesk",
  drawerResizeTitle: "Resize Photo/Sign?",
  drawerResizeCta: "Crop to the exact portal size on Pixara",
  linkPendingNote: "Link will be updated soon.",
  drawerLastDatePendingNote: "Check official notification for exact last date.",
  drawerOpenFullPage: "Open full page",

  // Job detail page (/jobs/[slug])
  jobPageBreadcrumbAria: "Breadcrumb",
  jobPageHome: "Home",
  jobPageOrganization: "Organisation",
  jobPageCategory: "Category",
  jobPageLocation: "Location / District",
  jobPageRelated: "Related active openings",
  jobPageRelatedViewAll: "View all openings",

  // WhatsApp share message — always links to the job's own page.
  shareTemplate:
    "{title} at {organization}\n📍 {location} · {vacancies}\n🗓 Last date: {date}\n🔗 {url}\nvia SakoriHub — sakorihub.com",

  // Empty states
  emptyTitle: "No openings match your filters",
  emptySubtitle:
    "Try a different district or qualification, or clear the filters to see every opening.",
  emptySavedTitle: "No saved jobs yet",
  emptySavedSubtitle:
    "Tap the bookmark on any opening and it will wait for you here.",
  emptyAction: "Clear filters",

  // Footer
  footerAbout:
    "SakoriHub is an independent job aggregator for Assam and the Northeast. We are not affiliated with any government department or employer — every listing links back to the official notification and portal.",
  footerDisclaimer:
    "Always verify eligibility, dates and fees on the official website before applying. SakoriHub never charges for job information.",
  footerDisclaimerLabel: "Disclaimer",
  footerToolsTitle: "Free tools",
  footerCvDesk: "CVDesk.in — CV builder",
  footerPixara: "Pixara — photo & signature resize",
  footerNoBloat: "No login. No ads. No clutter.",
  footerRights: "© {year} SakoriHub · Operated by Pixara Solutions",
  footerNavAria: "Footer links",
  footerAboutLink: "About",
  footerContactLink: "Contact",
  footerPrivacyLink: "Privacy & Disclaimer",
  footerWhatsAppChannel: "WhatsApp Channel",

  // About page
  aboutEyebrow: "About SakoriHub",
  aboutTitle: "Job openings for Assam and Northeast India, kept simple.",
  aboutLead:
    "SakoriHub is a free, fast job portal for Assam and Northeast India. We bring Government, PSU, Banking, Private and Walk-in openings together in one clean place, and every listing links straight to the official notification or portal — no login, no ads in the way, no middlemen.",
  aboutPoint1Title: "Government & PSU openings",
  aboutPoint1Body:
    "State departments, district offices, courts, central government bodies and public sector undertakings.",
  aboutPoint2Title: "Banking, private & walk-in drives",
  aboutPoint2Body:
    "Bank branches, private companies and walk-in interviews, with the dates you need to act on.",
  aboutPoint3Title: "Official links first",
  aboutPoint3Body:
    "Each opening points to the official notification or application portal, in English and Assamese.",
  aboutPoint4Title: "Free, and light on data",
  aboutPoint4Body:
    "No account, no fees. The site is tuned to open fast on 4G and mid-range Android phones.",
  aboutOperatorTitle: "Who runs SakoriHub",
  aboutOperatorBody:
    "SakoriHub is designed, operated and funded by Pixara Solutions, based in Laluk, North Lakhimpur, Assam. We also build small free tools for job seekers — CVDesk for clean CVs and Pixara for resizing photos and signatures.",
  aboutOperatorLink: "Visit pixara.in",
  aboutVerifyTitle: "How we verify listings",
  aboutVerifyBody1:
    "Listings are curated from public recruitment announcements, official departmental websites and recognised job notifications for Assam and the Northeast. Wherever possible, the apply and notification buttons point directly at the official portal or PDF.",
  aboutVerifyBody2:
    "While a link is still being updated, the listing says “Link will be updated soon.”, and when a last date has not been announced we show “Date to be announced” instead of guessing. SakoriHub is an information portal only — we never charge candidates and we are not part of any recruiting body.",
  aboutCta: "Browse current openings",
  aboutCtaAlerts: "Get WhatsApp alerts",

  // Contact page
  contactEyebrow: "Contact",
  contactTitle: "Talk to SakoriHub",
  contactLead:
    "Found a new opening, spotted a mistake, or need something removed? Pick whichever channel suits you — WhatsApp is usually the fastest.",
  contactJobTitle: "Submit a job opening / Report an issue",
  contactJobBody:
    "Send the official notification link, the post name and the last date on WhatsApp, or email us with the details. If something on the site looks wrong, tell us and we will fix it.",
  contactWhatsAppCta: "WhatsApp +91 88110 08135",
  contactEmailCta: "Email contact@sakorihub.com",
  contactWhatsAppPrefill:
    "Hello SakoriHub, I would like to submit a job opening / report an issue:",
  contactChannelTitle: "Official WhatsApp Channel",
  contactChannelBody:
    "Every new opening is posted to our WhatsApp channel as soon as it goes live. Follow it to get alerts without sharing your number.",
  contactChannelCta: "Follow the channel",
  contactOperatorTitle: "Operated by",
  contactOperatorBody: "Pixara Solutions, Laluk, North Lakhimpur, Assam",
  contactOperatorLink: "pixara.in",
  contactNote:
    "We read every message; replies usually take a day or two. For application-specific queries, always follow the official notification.",

  // Privacy & disclaimer page
  privacyEyebrow: "Privacy & Disclaimer",
  privacyTitle: "Privacy Policy & Disclaimer",
  privacyEffective: "Effective date: December 2026",
  privacyLead:
    "In short: SakoriHub is an independent job information portal. We do not ask you to register, we do not sell your data, and we always point you to the official source.",
  privacyDisclaimerTitle: "Disclaimer",
  privacyDisclaimerBody1:
    "SakoriHub is an independent job information portal for Assam and Northeast India. It is not a government website, and it is not affiliated with, endorsed by, or acting on behalf of any government department, recruitment board, bank, company or other recruiting body.",
  privacyDisclaimerBody2:
    "Details such as post names, vacancies, pay, age limits, fees and dates are published as reported in public announcements. Information can change or contain mistakes. Always verify eligibility, fees and dates on the official notification before applying. SakoriHub is not responsible for any loss arising from reliance on this information.",
  privacyCookiesTitle: "Information & cookies",
  privacyCookiesBody1:
    "We do not require an account and we do not collect your name, phone number or documents. Basic, privacy-friendly analytics help us understand which pages are useful (for example, aggregated page views) — not who you are.",
  privacyCookiesBody2:
    "Your browser's local storage is used for two small things: the jobs you bookmark (Saved Jobs) and your English or Assamese language choice. That data stays on your device and is never sent to us.",
  privacyCookiesBody3a:
    "Future monetisation may use third-party advertising, including Google AdSense. Third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this or other websites. You can opt out of personalised advertising in ",
  privacyAdsSettingsLink: "Google Ads Settings",
  privacyCookiesBody3b: " or read more in ",
  privacyAdsPartnerLink: "Google's partner-sites notice",
  privacyCookiesBody3c:
    ". Ads never influence which openings we list or how they are ordered.",
  privacyLinksTitle: "External links",
  privacyLinksBody:
    "Every listing links to official application portals, notification PDFs and other third-party websites. Once you leave SakoriHub, the content and privacy practices of those sites are outside our control, and this policy does not apply to them.",
  privacyContactTitle: "Contact",
  privacyContactBefore:
    "For privacy questions, corrections or removal requests — for example, a listing that should not be published — email ",
  privacyContactAfter: " and we will respond as quickly as we can.",
  privacyChangesTitle: "Changes to this policy",
  privacyChangesBody:
    "If this policy changes, we will update this page and the effective date above.",
} as const;

export type TranslationKey = keyof typeof enStrings;

/* ------------------------------------------------------------------ *
 * Assamese UI strings.
 * ------------------------------------------------------------------ */
const asStrings: Record<TranslationKey, string> = {
  // নেভিগেচন
  brandTagline: "চাকৰি · অসম আৰু উত্তৰ-পূব",
  navWhatsApp: "হোৱাটছএপ এলাৰ্ট",
  navWhatsAppAria: "হোৱাটছএপত চাকৰিৰ জাননী লাভ কৰক",
  navLanguageAria: "ভাষা সলনি কৰক",

  // হিৰো
  heroLive: "লাইভ",
  heroActiveOpenings: "{count} টা সক্ৰিয় পদ",
  heroTitleLead: "",
  heroTitleAccent: "অসম আৰু উত্তৰ-পূব ভাৰতৰ চৰকাৰী আৰু বেচৰকাৰী চাকৰি",
  heroTitleTail: ", অলপো হুলস্থূল নোহোৱাকৈ।",
  heroSubtitle:
    "প্ৰতিটো পদৰ পৰা অফিচিয়েল বিজ্ঞপ্তিলৈ পোনপটীয়া লিংক থাকে। লগইন নাই, বিজ্ঞাপন নাই — কেৱল স্পষ্ট তথ্য আৰু প্ৰত্যক্ষ অফিচিয়েল লিংক।",
  heroSearchPlaceholder: "পদ, জিলা বা শিক্ষাগত যোগ্যতা বিচাৰক…",
  heroSearchAria: "পদ, জিলা বা যোগ্যতা অনুসৰি চাকৰি বিচাৰক",
  heroSearchClear: "সন্ধান মচক",
  heroTrust: "কেৱল অফিচিয়েল উৎস",
  heroChipLabel: "চেষ্টা কৰক",
  heroChip1: "জুনিয়ৰ সহায়ক",
  heroChip2: "বনৰক্ষী",
  heroChip3: "স্নাতক",
  snapshotActive: "{count} টা সক্ৰিয় চাকৰি",
  snapshotVacancies: "{count} টা পদ",
  snapshotClosing: "{count} টা এই সপ্তাহত শেষ",

  // ফিল্টাৰ
  filterAll: "সকলো",
  filterAssamGovt: "অসম চৰকাৰ",
  filterPrivateBanking: "বেচৰকাৰী আৰু বেংকিং",
  filterWalkIn: "ৱাক-ইন",
  filterCentralPsu: "কেন্দ্ৰীয় / PSU",
  filterCategoryAria: "শ্ৰেণী অনুসৰি পদ ফিল্টাৰ কৰক",
  filterQualificationLabel: "যোগ্যতা",
  filterAllQualifications: "সকলো যোগ্যতা",
  filterDistrictLabel: "জিলা",
  filterAllDistricts: "সকলো জিলা",
  filterSaved: "সংৰক্ষিত চাকৰি",
  filterSavedCount: "সংৰক্ষিত চাকৰি ({count})",
  filterClosed: "বন্ধ",
  filterClosedCount: "বন্ধ ({count})",
  filterClear: "ফিল্টাৰ মচক",
  resultsCount: "{total} টা পদৰ পৰা {shown} টা দেখুওৱা হৈছে",
  resultsEmpty: "দেখুৱাবলৈ কোনো পদ নাই",
  closedArchiveNote: "বন্ধ হোৱা পদ — আৱেদনৰ সময় পাৰ হৈ গৈছে",
  loadMoreOpenings: "আৰু পদ চাওক ({count} টা বাকী)",

  // পদৰ কাৰ্ড
  cardSave: "চাকৰি সংৰক্ষণ কৰক",
  cardUnsave: "সংৰক্ষিতৰ পৰা আতৰাওক",
  cardShare: "WhatsApp-ত শ্বেয়াৰ কৰক",
  cardNew: "নতুন",
  cardLastDate: "শেষ তাৰিখ {date}",
  cardLastDatePending: "শেষ তাৰিখ ঘোষণা হোৱা নাই",
  cardPosted: "{date} ত প্ৰকাশিত",
  daysLeft: "{days} দিন বাকী",
  daysLeftOne: "1 দিন বাকী",
  closesToday: "আজিয়েই শেষ",
  deadlinePending: "তাৰিখ ঘোষণা নাই",
  closed: "বন্ধ",

  // ড্ৰয়াৰ
  drawerClose: "বন্ধ কৰক",
  drawerJobDetails: "পদৰ বিতং তথ্য",
  drawerOpeningDate: "আৰম্ভণিৰ তাৰিখ",
  drawerLastDate: "শেষ তাৰিখ",
  drawerVacancies: "খালী পদ",
  drawerRemuneration: "দৰমহা",
  drawerAgeLimit: "বয়সৰ সীমা",
  drawerApplicationFee: "আবেদন মাচুল",
  drawerEligibility: "শিক্ষাগত যোগ্যতা",
  drawerSelection: "নিৰ্বাচন প্ৰক্ৰিয়া",
  drawerSummary: "সাৰাংশ",
  drawerHowToApply: "আবেদন কেনেকৈ কৰিব",
  drawerNotification: "অফিচিয়েল বিজ্ঞপ্তি (PDF)",
  drawerApply: "অফিচিয়েল চাইটত আবেদন কৰক",
  drawerShare: "হোৱাটছএপত শ্বেয়াৰ কৰক",
  drawerPostedOn: "{date} ত প্ৰকাশিত",
  drawerUrgentToday:
    "আজিয়েই শেষ তাৰিখ — প'ৰ্টেল বন্ধ হোৱাৰ আগতে আবেদন জমা দিয়ক।",
  drawerUrgentSoon: "আবেদন কৰিবলৈ মাত্ৰ {days} দিন বাকী।",
  drawerClosedNote:
    "এই পদৰ বাবে আবেদন বন্ধ হৈছে। তথাপিও অফিচিয়েল বিজ্ঞপ্তি পঢ়ি চাব পাৰে।",
  drawerToolkitTitle: "দ্ৰুত সঁজুলি",
  drawerCvTitle: "এই পদৰ বাবে CV লাগেনে?",
  drawerCvCta: "CVDesk ত বিনামূলীয়াকৈ পৰিষ্কাৰ CV বনাওক",
  drawerResizeTitle: "ফটো/চহী ৰিজাইজ কৰিবনে?",
  drawerResizeCta: "প'ৰ্টেলৰ নিখুঁত মাপত Pixara ত কাটক",
  linkPendingNote: "লিংকটো শীঘ্ৰেই আপডেট কৰা হ'ব।",
  drawerLastDatePendingNote: "সঠিক অন্তিম তাৰিখৰ বাবে চৰকাৰী জাননী চাওক।",
  drawerOpenFullPage: "সম্পূৰ্ণ পৃষ্ঠা চাওক",

  // পদৰ বিতং পৃষ্ঠা (/jobs/[slug])
  jobPageBreadcrumbAria: "ব্ৰেডক্ৰাম্ব",
  jobPageHome: "হোম",
  jobPageOrganization: "প্ৰতিষ্ঠান",
  jobPageCategory: "শ্ৰেণী",
  jobPageLocation: "স্থান / জিলা",
  jobPageRelated: "সম্পৰ্কিত সক্ৰিয় পদ",
  jobPageRelatedViewAll: "সকলো পদ চাওক",

  // হোৱাটছএপ বাৰ্তা — সদায় পদটোৰ নিজৰ পৃষ্ঠালৈ লিংক থাকে।
  shareTemplate:
    "{title} — {organization}\n📍 {location} · {vacancies}\n🗓 শেষ তাৰিখ: {date}\n🔗 {url}\nSakoriHub (sakorihub.com) ৰ পৰা",

  // খালী অৱস্থা
  emptyTitle: "আপোনাৰ ফিল্টাৰ অনুসৰি কোনো পদ পোৱা নগ'ল",
  emptySubtitle:
    "অন্য জিলা বা যোগ্যতা চেষ্টা কৰক, অথবা ফিল্টাৰ মচি সকলো পদ দেখক।",
  emptySavedTitle: "এতিয়ালৈকে কোনো সংৰক্ষিত চাকৰি নাই",
  emptySavedSubtitle:
    "যিকোনো পদৰ বুকমাৰ্ক টিপক, ই ইয়াত আপোনাৰ বাবে থাকিব।",
  emptyAction: "ফিল্টাৰ মচক",

  // ফুটাৰ
  footerAbout:
    "SakoriHub অসম আৰু উত্তৰ-পূবৰ বাবে এক স্বতন্ত্ৰ চাকৰি সংগ্ৰাহক। আমি কোনো চৰকাৰী বিভাগ বা নিয়োগকৰ্তাৰ সৈতে জড়িত নহয় — প্ৰতিটো পদৰ পৰা অফিচিয়েল বিজ্ঞপ্তি আৰু প'ৰ্টেললৈ লিংক থাকে।",
  footerDisclaimer:
    "আবেদন কৰাৰ আগতে অফিচিয়েল ৱেবছাইটত যোগ্যতা, তাৰিখ আৰু মাচুল নিশ্চিত কৰক। SakoriHub ৱে চাকৰিৰ তথ্যৰ বাবে কেতিয়াও মাচুল লোৱা নাই।",
  footerDisclaimerLabel: "দায়মুক্তি",
  footerToolsTitle: "বিনামূলীয়া সঁজুলি",
  footerCvDesk: "CVDesk.in — CV বিল্ডাৰ",
  footerPixara: "Pixara — ফটো আৰু চহী ৰিজাইজ",
  footerNoBloat: "লগইন নাই। বিজ্ঞাপন নাই। অতিৰিক্ত হুলস্থূল নাই।",
  footerRights: "© {year} SakoriHub · Pixara Solutions ৰ দ্বাৰা পৰিচালিত",
  footerNavAria: "ফুটাৰ লিংকসমূহ",
  footerAboutLink: "আমাৰ বিষয়ে",
  footerContactLink: "যোগাযোগ",
  footerPrivacyLink: "গোপনীয়তা আৰু দায়মুক্তি",
  footerWhatsAppChannel: "হোৱাটছএপ চেনেল",

  // বিষয়ে পৃষ্ঠা
  aboutEyebrow: "SakoriHub ৰ বিষয়ে",
  aboutTitle: "অসম আৰু উত্তৰ-পূবৰ চাকৰিৰ তথ্য, সহজ ৰূপত।",
  aboutLead:
    "SakoriHub অসম আৰু উত্তৰ-পূব ভাৰতৰ বাবে এক বিনামূলীয়া, দ্ৰুত চাকৰি প'ৰ্টেল। চৰকাৰী, PSU, বেংকিং, বেচৰকাৰী আৰু ৱাক-ইন পদসমূহ আমি একে ঠাইত গোটাই ৰাখো, আৰু প্ৰতিটো পদৰ পৰা অফিচিয়েল বিজ্ঞপ্তি বা প'ৰ্টেললৈ পোনপটীয়া লিংক থাকে — লগইন নালাগে, বিজ্ঞাপনৰ হেঙাৰ নাই, মধ্যভোগী নাই।",
  aboutPoint1Title: "চৰকাৰী আৰু PSU পদ",
  aboutPoint1Body:
    "ৰাজ্যিক বিভাগ, জিলা কাৰ্যালয়, ন্যায়পালিকা, কেন্দ্ৰীয় চৰকাৰী সংস্থা আৰু ৰাজহুৱা খণ্ডৰ প্ৰতিষ্ঠান।",
  aboutPoint2Title: "বেংকিং, বেচৰকাৰী আৰু ৱাক-ইন",
  aboutPoint2Body:
    "বেংকৰ শাখা, বেচৰকাৰী কোম্পানী আৰু ৱাক-ইন সাক্ষাৎকাৰ — সিদ্ধান্ত ল'বলগীয়া তাৰিখসহ।",
  aboutPoint3Title: "প্ৰথমতে অফিচিয়েল লিংক",
  aboutPoint3Body:
    "প্ৰতিটো পদত অফিচিয়েল বিজ্ঞপ্তি বা আবেদন প'ৰ্টেললৈ লিংক থাকে — ইংৰাজী আৰু অসমীয়া দুয়ো ভাষাত।",
  aboutPoint4Title: "বিনামূলীয়া, তথ্যৰো সৰল",
  aboutPoint4Body:
    "একাউণ্ট নালাগে, মাচুল নাই। 4G আৰু মধ্যমীয়া Android ফোনত দ্ৰুত খোলাৰ বাবে ছাইটটো সাজু।",
  aboutOperatorTitle: "SakoriHub ৰ পৰিচালনা কৰে কোনে",
  aboutOperatorBody:
    "SakoriHub ৰ ডিজাইন, পৰিচালনা আৰু ব্যয় বহন কৰে Pixara Solutions ৱে — লালুক, উত্তৰ লখিমপুৰ, অসম। চাকৰি বিচাৰোঁতাৰ বাবে আমি কেইটামান সৰু বিনামূলীয়া সঁজুলিও বনাওঁ — পৰিষ্কাৰ CV ৰ বাবে CVDesk আৰু ফটো-চহী ৰিজাইজৰ বাবে Pixara।",
  aboutOperatorLink: "pixara.in চাওক",
  aboutVerifyTitle: "আমি পদসমূহ কেনেকৈ পৰীক্ষা কৰো",
  aboutVerifyBody1:
    "ৰাজহুৱা নিযুক্তিৰ জাননী, অফিচিয়েল বিভাগীয় ৱেবছাইট আৰু অসম-উত্তৰ-পূবৰ পৰিচিত চাকৰিৰ জাননীৰ পৰা পদসমূহ সংগ্ৰহ কৰা হয়। সম্ভৱ হ'লে আবেদন আৰু বিজ্ঞপ্তিৰ বুটামে পোনপটীয়াকৈ অফিচিয়েল প'ৰ্টেল বা PDF লৈ লৈ যায়।",
  aboutVerifyBody2:
    "কোনো লিংক এতিয়াও আপডেট হৈ থকাৰ সময়ত পদটোত “লিংকটো শীঘ্ৰেই আপডেট কৰা হ'ব।” বুলি স্পষ্টকৈ লিখা থাকে; শেষ তাৰিখ ঘোষণা হোৱা নাথাকিলে আমি অনুমান নকৰি “তাৰিখ ঘোষণা নাই” দেখুওৱো। SakoriHub কেৱল তথ্যৰ প'ৰ্টেল — প্ৰাৰ্থীৰ পৰা কেতিয়াও মাচুল নলওঁ আৰু কোনো নিয়োগকৰ্তাৰ অংশ নহওঁ।",
  aboutCta: "বৰ্তমানৰ খালী পদসমূহ চাওক",
  aboutCtaAlerts: "হোৱাটছএপ এলাৰ্ট লাভ কৰক",

  // যোগাযোগ পৃষ্ঠা
  contactEyebrow: "যোগাযোগ",
  contactTitle: "SakoriHub ৰ সৈতে কথা পাতক",
  contactLead:
    "নতুন পদ পাইছেনে, ভুল ধৰা পেলাইছেনে, নে কিবা আঁতৰাব লগা হৈছে? আপোনাৰ সুবিধামতে মাধ্যম বাছি লওক — হোৱাটছএপত সাধাৰণতে সোনকালে উত্তৰ পোৱা যায়।",
  contactJobTitle: "চাকৰিৰ পদ জনাওক / সমস্যা জনাওক",
  contactJobBody:
    "অফিচিয়েল বিজ্ঞপ্তিৰ লিংক, পদৰ নাম আৰু শেষ তাৰিখ হোৱাটছএপত পঠিয়াওক, নাইবা ইমেইলত বিতং তথ্যসহ লিখক। ছাইটত কিবা ভুল দেখিলে জনাওক — আমি ঠিক কৰিম।",
  contactWhatsAppCta: "হোৱাটছএপ +91 88110 08135",
  contactEmailCta: "ইমেইল: contact@sakorihub.com",
  contactWhatsAppPrefill:
    "নমস্কাৰ SakoriHub, মই এটা চাকৰিৰ পদ জনাব বিচাৰো / এটা সমস্যা জনাব বিচাৰো:",
  contactChannelTitle: "অফিচিয়েল হোৱাটছএপ চেনেল",
  contactChannelBody:
    "নতুন পদ প্ৰকাশ পোৱাৰ লগে লগে আমাৰ হোৱাটছএপ চেনেলত পোষ্ট কৰা হয়। চেনেল অনুসৰণ কৰিলে আপোনাৰ নম্বৰ নিদিয়াকৈয়েই জাননী পাব।",
  contactChannelCta: "চেনেল অনুসৰণ কৰক",
  contactOperatorTitle: "পৰিচালনা কৰে",
  contactOperatorBody: "Pixara Solutions, লালুক, উত্তৰ লখিমপুৰ, অসম",
  contactOperatorLink: "pixara.in",
  contactNote:
    "প্ৰতিটো বাৰ্তা আমি পঢ়ো; উত্তৰ দিবলৈ সাধাৰণতে এক-দুদিন লাগে। আবেদন সম্পৰ্কীয় প্ৰশ্নৰ বাবে সদায় অফিচিয়েল বিজ্ঞপ্তি চাওক।",

  // গোপনীয়তা আৰু দায়মুক্তি পৃষ্ঠা
  privacyEyebrow: "গোপনীয়তা আৰু দায়মুক্তি",
  privacyTitle: "গোপনীয়তা নীতি আৰু দায়মুক্তি",
  privacyEffective: "কাৰ্যকৰী তাৰিখ: ডিচেম্বৰ ২০২৬",
  privacyLead:
    "চমুকৈ: SakoriHub এক স্বতন্ত্ৰ চাকৰি তথ্য প'ৰ্টেল। আমি পঞ্জীয়ন ল'ব নালাগে, আপোনাৰ তথ্য বিক্ৰী নকৰো, আৰু সদায় আপোনাক অফিচিয়েল উৎসলৈ পঠিয়াওঁ।",
  privacyDisclaimerTitle: "দায়মুক্তি",
  privacyDisclaimerBody1:
    "SakoriHub অসম আৰু উত্তৰ-পূব ভাৰতৰ বাবে এক স্বতন্ত্ৰ চাকৰি তথ্য প'ৰ্টেল। ই চৰকাৰী ৱেবছাইট নহয়, আৰু কোনো চৰকাৰী বিভাগ, নিযুক্তি পৰিষদ, বেংক, কোম্পানী বা অন্য নিয়োগকৰ্তাৰ সৈতে ইয়াৰ কোনো সম্পৰ্ক, অনুমোদন বা প্ৰতিনিধিত্ব নাই।",
  privacyDisclaimerBody2:
    "পদৰ নাম, খালী পদ, দৰমহা, বয়সৰ সীমা, মাচুল আৰু তাৰিখ আদি ৰাজহুৱা জাননীত দিয়া তথ্য অনুসৰি প্ৰকাশ কৰা হয়। তথ্য সলনি হ'ব পাৰে বা ভুল থাকিব পাৰে। আবেদন কৰাৰ আগতে অফিচিয়েল বিজ্ঞপ্তিত যোগ্যতা, মাচুল আৰু তাৰিখ নিশ্চিত কৰক। এই তথ্যৰ ওপৰত নিৰ্ভৰ কৰি হোৱা কোনো ক্ষতিৰ বাবে SakoriHub দায়ী নহয়।",
  privacyCookiesTitle: "তথ্য আৰু কুকিজ",
  privacyCookiesBody1:
    "একাউণ্ট নালাগে আৰু আমি আপোনাৰ নাম, ফোন নম্বৰ বা নথি সংগ্ৰহ নকৰো। গোপনীয়তা-বান্ধৱ analytics ৱে কোনবোৰ পৃষ্ঠা উপযোগী সেইটো বুজিবলৈ সহায় কৰে (যেনে, মুঠ পেজ ভিউ) — আপুনি কোন সেইটো নহয়।",
  privacyCookiesBody2:
    "আপোনাৰ ব্ৰাউজাৰৰ local storage দুটা সৰু কামত ব্যৱহাৰ হয়: আপুনি বুকমাৰ্ক কৰা পদসমূহ (Saved Jobs) আৰু আপোনাৰ ইংৰাজী বা অসমীয়া ভাষাৰ পছন্দ। এই তথ্য আপোনাৰ ডিভাইচতে থাকে, আমালৈ কেতিয়াও পঠিওৱা নহয়।",
  privacyCookiesBody3a:
    "ভৱিষ্যতে আয়ৰ বাবে তৃতীয় পক্ষৰ বিজ্ঞাপন, যেনে Google AdSense, ব্যৱহাৰ হ'ব পাৰে। তৃতীয় পক্ষৰ vendor, বিশেষকৈ Google ৱে এই ৱেবছাইট বা অন্য ৱেবছাইটলৈ আপোনাৰ আগৰ ভ্ৰমণৰ ভিত্তিত বিজ্ঞাপন দেখুৱাবলৈ কুকি ব্যৱহাৰ কৰিব পাৰে। আপুনি ",
  privacyAdsSettingsLink: "Google Ads ছেটিংছ",
  privacyCookiesBody3b: " ত ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ কৰিব পাৰে, নাইবা ",
  privacyAdsPartnerLink: "Google ৰ partner-sites জাননী",
  privacyCookiesBody3c:
    " পঢ়িব পাৰে। বিজ্ঞাপনে আমি দেখুওৱা পদ বা সিহঁতৰ ক্ৰমত কেতিয়াও প্ৰভাৱ নাপেলায়।",
  privacyLinksTitle: "বাহিৰা লিংক",
  privacyLinksBody:
    "প্ৰতিটো পদে অফিচিয়েল আবেদন প'ৰ্টেল, বিজ্ঞপ্তিৰ PDF আৰু অন্য তৃতীয় পক্ষৰ ৱেবছাইটলৈ লিংক দিয়ে। SakoriHub এৰি যোৱাৰ পিছত সেই ছাইটসমূহৰ বিষয়বস্তু বা গোপনীয়তা নীতি আমাৰ নিয়ন্ত্ৰণত নাথাকে, আৰু এই নীতি তাত প্ৰযোজ্য নহয়।",
  privacyContactTitle: "যোগাযোগ",
  privacyContactBefore:
    "গোপনীয়তা সম্পৰ্কীয় প্ৰশ্ন, শুদ্ধি বা আঁতৰোৱাৰ অনুৰোধৰ বাবে — যেনে, প্ৰকাশ নকৰিব লগা কোনো পদ — ইমেইল কৰক: ",
  privacyContactAfter: " — আমি যিমান পাৰি সোনকালে উত্তৰ দিম।",
  privacyChangesTitle: "নীতিৰ পৰিৱৰ্তন",
  privacyChangesBody:
    "এই নীতি সলনি হ'লে এই পৃষ্ঠা আৰু ওপৰৰ কাৰ্যকৰী তাৰিখ আপডেট কৰা হ'ব।",
};

export const dictionaries: Record<Lang, Record<TranslationKey, string>> = {
  en: enStrings,
  as: asStrings,
};

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

const ASSAMESE_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** 1234 -> ১২৩৪ (no-op for `en`). */
export function localizeDigits(value: string | number, lang: Lang): string {
  const text = String(value);
  if (lang !== "as") return text;
  return text.replace(/\d/g, (digit) => ASSAMESE_DIGITS[Number(digit)]);
}

/**
 * Translate a UI string. `{placeholder}` tokens are filled from `vars`;
 * numeric values are rendered in Assamese digits when `lang === "as"`
 * (links are never touched).
 */
export function t(
  lang: Lang,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const strings = dictionaries[lang] ?? enStrings;
  let out: string = strings[key] ?? enStrings[key] ?? key;

  if (!vars) return out;

  for (const [name, rawValue] of Object.entries(vars)) {
    const isLink = /^https?:\/\//i.test(String(rawValue));
    const value =
      lang === "as" && !isLink ? localizeDigits(rawValue, lang) : String(rawValue);
    out = out.split(`{${name}}`).join(value);
  }

  return out;
}

/** Pick the Assamese or English half of a bilingual field. */
export function pickText(lang: Lang, english: string, assamese: string): string {
  return lang === "as" ? assamese : english;
}

const MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_AS = [
  "জানুৱাৰী", "ফেব্ৰুৱাৰী", "মাৰ্চ", "এপ্ৰিল", "মে'", "জুন",
  "জুলাই", "আগষ্ট", "ছেপ্টেম্বৰ", "অক্টোবৰ", "নৱেম্বৰ", "ডিচেম্বৰ",
];

/** "2027-01-15" -> "15 Jan 2027" / "১৫ জানুৱাৰী ২০২৭". */
export function formatDate(iso: string, lang: Lang): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;

  const monthName = (lang === "as" ? MONTHS_AS : MONTHS_EN)[month - 1] ?? "";
  return `${localizeDigits(day, lang)} ${monthName} ${localizeDigits(year, lang)}`;
}

/** Countdown label shared by the card badge and the drawer. */
export function formatDeadlineLabel(
  lang: Lang,
  daysLeft: number,
  state: DeadlineState,
): string {
  if (state === "pending") return t(lang, "deadlinePending");
  if (state === "closed") return t(lang, "closed");
  if (state === "today") return t(lang, "closesToday");
  if (daysLeft === 1) return t(lang, "daysLeftOne");
  return t(lang, "daysLeft", { days: daysLeft });
}

/**
 * Display form for the vacancy total used by the hero snapshot strip:
 * 42 -> "42", 1250 -> "1,200+", 36000 -> "36,000+".
 * (t() converts the digits when the language is Assamese.)
 */
export function formatVacancyTotal(total: number): string {
  if (!Number.isFinite(total) || total <= 0) return "0";
  if (total < 1000) return String(total);

  const rounded = Math.floor(total / 100) * 100;
  return `${rounded.toLocaleString("en-IN")}+`;
}

/* ------------------------------------------------------------------ *
 * Job fields that have no `_as` twin in the dataset (organisation,
 * district, qualification level, pay, age, fee) are mapped here so the
 * Assamese view never falls back to English. Unknown values pass
 * through untouched, which keeps new listings safe.
 * ------------------------------------------------------------------ */
const asFieldMap: Record<string, string> = {
  // Qualification levels
  Graduate: "স্নাতক",
  "Post Graduate": "স্নাতকোত্তৰ",
  "HS (10+2)": "উচ্চতৰ মাধ্যমিক (১০+২)",
  "HSLC (10th)": "দশম শ্ৰেণী (HSLC)",
  Diploma: "ডিপ্লমা",
  ITI: "আইটিআই",

  // Districts
  Guwahati: "গুৱাহাটী",
  Dispur: "দিছপুৰ",
  Jorhat: "যোৰহাট",
  Silchar: "শিলচৰ",
  Duliajan: "ডুলিয়াজান",
  Dibrugarh: "ডিব্ৰুগড়",
  Tezpur: "তেজপুৰ",
  Nagaon: "নগাঁও",
  Golaghat: "গোলাঘাট",
  Sivasagar: "শিৱসাগৰ",
  Tinsukia: "তিনিচুকীয়া",
  Shillong: "শ্বিলং",
  Imphal: "ইম্ফল",
  Agartala: "আগৰতলা",
  Aizawl: "আইজল",
  Itanagar: "ইটানগৰ",
  Kohima: "কোহিমা",

  // Organisations
  "District Judiciary, Kamrup (Metro)": "জিলা ন্যায়পালিকা, কামৰূপ (মেট্ৰ')",
  "Assam Forest Department": "অসম বন বিভাগ",
  "HDFC Bank": "এইচডিএফচি বেংক",
  "Bharti Airtel – Authorised Partner": "ভাৰতী এয়াৰটেল – অনুমোদিত অংশীদাৰ",
  "Oil India Limited": "অইল ইণ্ডিয়া লিমিটেড",

  // Pay bands, age limits and fees
  "₹14,000 – ₹60,500 + GP ₹6,200": "₹১৪,০০০ – ₹৬০,৫০০ + গ্ৰেড পে ₹৬,২০০",
  "₹14,000 – ₹60,500 + GP ₹5,600": "₹১৪,০০০ – ₹৬০,৫০০ + গ্ৰেড পে ₹৫,৬০০",
  "₹4.5 – ₹6.5 LPA + performance incentives":
    "বছৰত ₹৪.৫ – ₹৬.৫ লাখ + কাৰ্যদক্ষতা ভিত্তিক উৎসাহ",
  "₹18,000 – ₹24,000 per month + incentives":
    "মাহেকত ₹১৮,০০০ – ₹২৪,০০০ + উৎসাহ ভাট্টা",
  "₹9,000 – ₹12,000 stipend per month": "মাহেকত ₹৯,০০০ – ₹১২,০০০ ছাত্ৰবৃত্তি",
  "18 – 40 years (relaxation as per govt norms)":
    "১৮ – ৪০ বছৰ (চৰকাৰী নিয়ম অনুসৰি বয়সৰ ৰেহাই)",
  "18 – 30 years": "১৮ – ৩০ বছৰ",
  "18 – 30 years (apprentice upper age limit)":
    "১৮ – ৩০ বছৰ (এপ্ৰেণ্টিছৰ বাবে সৰ্বোচ্চ বয়স)",
  "Up to 28 years": "২৮ বছৰলৈকে",
  "₹250 (General) / ₹150 (SC/ST/OBC)": "₹২৫০ (সাধাৰণ) / ₹১৫০ (SC/ST/OBC)",
  "₹300 (General) / ₹150 (SC/ST/OBC)": "₹৩০০ (সাধাৰণ) / ₹১৫০ (SC/ST/OBC)",
  "No application fee": "আবেদন মাচুল নাই",
  "Free — carry your CV and documents": "বিনামূলীয়া — CV আৰু নথি লগত আনক",
};

const POSTS_PATTERN = /^([\d,]+)\s+Posts?$/i;

/** Localise a plain (non-bilingual) job field for display. */
export function localizeField(value: string, lang: Lang): string {
  if (lang !== "as") return value;

  const mapped = asFieldMap[value];
  if (mapped) return mapped;

  const posts = POSTS_PATTERN.exec(value.trim());
  if (posts) return `${localizeDigits(posts[1], "as")}টা পদ`;

  return value;
}

const CATEGORY_LABEL_KEYS: Record<JobCategory, TranslationKey> = {
  "Assam Govt": "filterAssamGovt",
  "Private & Banking": "filterPrivateBanking",
  "Walk-in": "filterWalkIn",
  "Central / PSU": "filterCentralPsu",
};

/** Localised label for a job category chip. */
export function categoryLabel(lang: Lang, category: JobCategory): string {
  return t(lang, CATEGORY_LABEL_KEYS[category] ?? "filterAll");
}

/**
 * Pre-formatted WhatsApp message for a single opening.
 *
 * The link always points at the job's own page (`https://sakorihub.com/jobs/<slug>`),
 * never at the homepage root, so recipients land straight on the details — and
 * link previews pick up the job's title, organisation and deadline.
 */
export function buildShareText(job: Job, lang: Lang): string {
  const fields = {
    title: pickText(lang, job.title_en, job.title_as),
    organization: localizeField(job.organization, lang),
    location: localizeField(job.location, lang),
    vacancies: localizeField(job.vacancies, lang),
    // A pending last date is a placeholder window — never share it as a real date.
    date: isLastDatePending(job)
      ? t(lang, "deadlinePending")
      : formatDate(job.last_date, lang),
    url: getJobUrl(job),
  };

  return t(lang, "shareTemplate", fields);
}
