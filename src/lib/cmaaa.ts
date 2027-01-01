import type { Lang } from "@/lib/i18n";
import { SITE_URL, WHATSAPP_CHANNEL_URL } from "@/lib/site";

/**
 * CMAAA 3.0 — Chief Minister's Atmanirbhar Asom Abhijan.
 *
 * Single source of truth for the `/cmaaa-3-0` landing page: verified facts,
 * expected rules (carried over from CMAAA 2.0 and clearly tagged until the
 * official 3.0 notification lands), sectors, documents, the apply process,
 * FAQs and official links — all in English and Assamese.
 *
 * The FAQ and HowTo arrays below also feed the JSON-LD on the server page, so
 * the structured data always matches the visible page copy verbatim.
 */

/** A single string available in English and Assamese. */
export interface CmaaaText {
  en: string;
  as: string;
}

/** Pick the string for the active language. */
export function cmaaaText(value: CmaaaText, lang: Lang): string {
  return value[lang];
}

/** Fill `{token}` placeholders in a copy string. */
export function cmaaaFill(
  template: string,
  vars: Record<string, string | number>,
): string {
  return Object.entries(vars).reduce(
    (out, [key, value]) => out.split(`{${key}}`).join(String(value)),
    template,
  );
}

/* ------------------------------------------------------------------ *
 * Official destinations & dates
 * ------------------------------------------------------------------ */

/** Official CMAAA 3.0 application portal. */
export const CMAAA_PORTAL_URL = "https://cmaaa.assam.gov.in/";

/** Official CMAAA helpline email. */
export const CMAAA_HELP_EMAIL = "support-cmaaa@assam.gov.in";

/** Assam Employment Exchange registration portal (free). */
export const SEWASETU_URL = "https://sewasetu.assam.gov.in/";

/** Canonical URL of this guide. */
export const CMAAA_PAGE_URL = `${SITE_URL}/cmaaa-3-0`;

/** ISO date of the last content update. */
export const CMAAA_UPDATED_ISO = "2027-01-01";

/* ------------------------------------------------------------------ *
 * Financial assistance — 50% grant + 50% interest-free government loan
 * ------------------------------------------------------------------ */

export type CmaaaTierId = "general" | "professional";

export interface CmaaaTier {
  id: CmaaaTierId;
  title: CmaaaText;
  /** Who falls in this category. */
  who: CmaaaText;
  /** Headline total support. */
  total: CmaaaText;
  /** 50% grant component. */
  grant: CmaaaText;
  /** 50% interest-free loan component. */
  loan: CmaaaText;
}

export const CMAAA_TIERS: CmaaaTier[] = [
  {
    id: "general",
    title: { en: "General category", as: "সাধাৰণ শ্ৰেণী" },
    who: {
      en: "Graduates, ITI and diploma holders, and other general applicants",
      as: "স্নাতক, ITI আৰু ডিপ্লমাধাৰী, তথা অন্যান্য সাধাৰণ আবেদনকাৰী",
    },
    total: { en: "₹2 Lakh", as: "₹২ লাখ" },
    grant: { en: "₹1 Lakh grant (50%)", as: "₹১ লাখ অনুদান (৫০%)" },
    loan: {
      en: "₹1 Lakh interest-free loan (50%)",
      as: "₹১ লাখ সুদমুক্ত ঋণ (৫০%)",
    },
  },
  {
    id: "professional",
    title: { en: "Professional category", as: "পেছাদাৰী শ্ৰেণী" },
    who: {
      en: "Engineering, Medicine, Dental, Veterinary, Fishery, Agriculture and similar degrees",
      as: "ইঞ্জিনিয়াৰিং, চিকিৎসা, দন্ত, পশুচিকিৎসা, মীন পালন, কৃষি আৰু একেধৰণৰ ডিগ্ৰী",
    },
    total: { en: "₹5 Lakh", as: "₹৫ লাখ" },
    grant: { en: "₹2.5 Lakh grant (50%)", as: "₹২.৫ লাখ অনুদান (৫০%)" },
    loan: {
      en: "₹2.5 Lakh interest-free loan (50%)",
      as: "₹২.৫ লাখ সুদমুক্ত ঋণ (৫০%)",
    },
  },
];
/* ------------------------------------------------------------------ *
 * Eligibility rules
 * ------------------------------------------------------------------ */

export interface CmaaaRule {
  id: string;
  title: CmaaaText;
  body: CmaaaText;
  /**
   * True where the point follows CMAAA 2.0 and awaits the official 3.0
   * notification — the UI tags these clearly as "Expected".
   */
  expected: boolean;
}

export const CMAAA_RULES: CmaaaRule[] = [
  {
    id: "resident",
    title: { en: "Permanent resident of Assam", as: "অসমৰ স্থায়ী বাসিন্দা" },
    body: {
      en: "PRC, Voter List or NRC is accepted as proof of permanent residence.",
      as: "স্থায়ী বাসিন্দাৰ প্ৰমাণ হিচাপে PRC, ভোটাৰ তালিকা বা NRC গ্ৰহণ কৰা হয়।",
    },
    expected: false,
  },
  {
    id: "age",
    title: { en: "Age: 28 to 45 years", as: "বয়স: ২৮ ৰ পৰা ৪৫ বছৰ" },
    body: {
      en: "The reference cut-off date for CMAAA 3.0 will be notified; CMAAA 2.0 used 1 April 2024.",
      as: "CMAAA 3.0 ৰ উল্লেখনীয় কটা-অফ তাৰিখ চৰকাৰীভাৱে জনোৱা হ'ব; CMAAA 2.0 ত ১ এপ্ৰিল ২০২৪ ব্যৱহাৰ কৰা হৈছিল।",
    },
    expected: true,
  },
  {
    id: "education",
    title: { en: "Education", as: "শিক্ষাগত যোগ্যতা" },
    body: {
      en: "General: minimum Class 10 pass. SC/ST/OBC: studied up to Class 10. Professional: a 4-year professional degree.",
      as: "সাধাৰণ: ন্যূনতম দশম শ্ৰেণী পাছ। SC/ST/OBC: দশম শ্ৰেণীলৈকে পঢ়া। পেছাদাৰী: ৪ বছৰীয়া পেছাদাৰী ডিগ্ৰী।",
    },
    expected: true,
  },
  {
    id: "exchange",
    title: {
      en: "Valid Assam Employment Exchange registration card",
      as: "বৈধ অসম নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড",
    },
    body: {
      en: "Mandatory for every applicant. Registration is free on sewasetu.assam.gov.in.",
      as: "সকলো আবেদনকাৰীৰ বাবে বাধ্যতামূলক। sewasetu.assam.gov.in ত বিনামূলীয়াকৈ পঞ্জীয়ন কৰিব পাৰি।",
    },
    expected: false,
  },
  {
    id: "bank",
    title: {
      en: "Active bank account in a scheduled commercial bank",
      as: "অনুসূচিত বাণিজ্যিক বেংকত সক্ৰিয় বেংক একাউণ্ট",
    },
    body: {
      en: "The account must have been opened before the notified cut-off date; CMAAA 2.0 used 1 April 2024.",
      as: "জনোৱা কটা-অফ তাৰিখৰ আগতে একাউণ্ট খোলা থাকিব লাগিব; CMAAA 2.0 ত ১ এপ্ৰিল ২০২৪ ব্যৱহাৰ কৰা হৈছিল।",
    },
    expected: true,
  },
  {
    id: "cibil",
    title: {
      en: "No loan default / clean CIBIL",
      as: "ঋণ খেলাপী নহয় / পৰিষ্কাৰ CIBIL",
    },
    body: {
      en: "Applicants with a loan default or a poor CIBIL score are not eligible.",
      as: "ঋণ খেলাপী বা দুৰ্বল CIBIL স্কোৰ থকা আবেদনকাৰী অযোগ্য।",
    },
    expected: true,
  },
  {
    id: "family-job",
    title: {
      en: "No government employee or pensioner in the family",
      as: "পৰিয়ালত কোনো চৰকাৰী কৰ্মচাৰী বা পেঞ্চনাৰ নাই",
    },
    body: {
      en: "Families with a government employee or pensioner are excluded.",
      as: "চৰকাৰী কৰ্মচাৰী বা পেঞ্চনাৰ থকা পৰিয়াল বাদ পৰিব।",
    },
    expected: true,
  },
  {
    id: "one-member",
    title: { en: "One member per family", as: "পৰিয়ালৰ প্ৰতি এজন সদস্য" },
    body: {
      en: "Only one applicant from a family — husband, wife, brother or sister.",
      as: "এটা পৰিয়ালৰ পৰা মাত্ৰ এজন আবেদনকাৰী — স্বামী, পত্নী, ভাতৃ বা ভগ্নী।",
    },
    expected: true,
  },
  {
    id: "earlier-benefit",
    title: {
      en: "Not a CMAAA 1.0 / 2.0 beneficiary",
      as: "CMAAA 1.0 / 2.0 ৰ সুবিধাৰ্থী নহয়",
    },
    body: {
      en: "Anyone who already received CMAAA 1.0 or 2.0 support cannot apply again.",
      as: "CMAAA 1.0 বা 2.0 ৰ সহায় ইতিমধ্যে পোৱাসকলে পুনৰ আবেদন কৰিব নোৱাৰে।",
    },
    expected: true,
  },
];
/* ------------------------------------------------------------------ *
 * 5-second eligibility checker
 * ------------------------------------------------------------------ */

export type CmaaaCheckId = "resident" | "age" | "exchange" | "family" | "fresh";

export interface CmaaaCheckLink {
  href: string;
  label: CmaaaText;
}

export interface CmaaaCheck {
  id: CmaaaCheckId;
  label: CmaaaText;
  hint: CmaaaText;
  /** Shown when the answer is "No" — what the applicant needs to fix. */
  fix: CmaaaText;
  link?: CmaaaCheckLink;
}

export const CMAAA_CHECKS: CmaaaCheck[] = [
  {
    id: "resident",
    label: { en: "Permanent resident of Assam", as: "অসমৰ স্থায়ী বাসিন্দা" },
    hint: { en: "PRC, Voter List or NRC", as: "PRC, ভোটাৰ তালিকা বা NRC" },
    fix: {
      en: "Keep a PRC, Voter ID or NRC ready as proof of permanent Assam residence.",
      as: "অসমৰ স্থায়ী বাসিন্দাৰ প্ৰমাণ হিচাপে PRC, ভোটাৰ আইডি বা NRC সাজু ৰাখক।",
    },
  },
  {
    id: "age",
    label: {
      en: "Age between 28 and 45 years",
      as: "বয়স ২৮ ৰ পৰা ৪৫ বছৰৰ ভিতৰত",
    },
    hint: {
      en: "Reference cut-off date for 3.0 will be notified (2.0 used 1 April 2024)",
      as: "৩.০ ৰ কটা-অফ তাৰিখ জনোৱা হ'ব (২.০ ত ১ এপ্ৰিল ২০২৪ আছিল)",
    },
    fix: {
      en: "Applicants outside 28–45 years are not eligible. Watch the official notification for the 3.0 cut-off date.",
      as: "২৮–৪৫ বছৰৰ বাহিৰৰ আবেদনকাৰী অযোগ্য। ৩.০ ৰ কটা-অফ তাৰিখৰ বাবে চৰকাৰী জাননী চাওক।",
    },
  },
  {
    id: "exchange",
    label: {
      en: "Valid Assam Employment Exchange registration card",
      as: "বৈধ অসম নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড",
    },
    hint: {
      en: "Free registration on sewasetu.assam.gov.in",
      as: "sewasetu.assam.gov.in ত বিনামূলীয়া পঞ্জীয়ন",
    },
    fix: {
      en: "An Employment Exchange registration card is mandatory. Register free on sewasetu.assam.gov.in before applying.",
      as: "নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড বাধ্যতামূলক। আবেদন কৰাৰ আগতে sewasetu.assam.gov.in ত বিনামূলীয়াকৈ পঞ্জীয়ন কৰক।",
    },
    link: {
      href: SEWASETU_URL,
      label: {
        en: "Register free on sewasetu.assam.gov.in",
        as: "sewasetu.assam.gov.in ত বিনামূলীয়াকৈ পঞ্জীয়ন কৰক",
      },
    },
  },
  {
    id: "family",
    label: {
      en: "No government employee or pensioner in the family",
      as: "পৰিয়ালত কোনো চৰকাৰী কৰ্মচাৰী বা পেঞ্চনাৰ নাই",
    },
    hint: {
      en: "As per the expected CMAAA 3.0 rules",
      as: "প্ৰত্যাশিত CMAAA 3.0 নিয়ম অনুসৰি",
    },
    fix: {
      en: "Families with a government employee or pensioner are not eligible for CMAAA.",
      as: "চৰকাৰী কৰ্মচাৰী বা পেঞ্চনাৰ থকা পৰিয়াল CMAAA ৰ বাবে অযোগ্য।",
    },
  },
  {
    id: "fresh",
    label: {
      en: "Not a CMAAA 1.0 / 2.0 beneficiary",
      as: "CMAAA 1.0 / 2.0 ৰ সুবিধাৰ্থী নহয়",
    },
    hint: {
      en: "One benefit per person; one member per family",
      as: "জনপ্ৰতি এটা সুবিধা; পৰিয়ালৰ প্ৰতি এজন সদস্য",
    },
    fix: {
      en: "Earlier CMAAA 1.0 / 2.0 beneficiaries cannot apply again.",
      as: "পূৰ্বৰ CMAAA 1.0 / 2.0 ৰ সুবিধাৰ্থীয়ে পুনৰ আবেদন কৰিব নোৱাৰে।",
    },
  },
];

export type CmaaaCategoryId = "general" | "scStObc" | "professional";

export interface CmaaaCategoryOption {
  id: CmaaaCategoryId;
  label: CmaaaText;
  /** Which support tier this category maps to. */
  tier: CmaaaTierId;
}

export const CMAAA_CATEGORIES: CmaaaCategoryOption[] = [
  {
    id: "general",
    label: { en: "General", as: "সাধাৰণ" },
    tier: "general",
  },
  {
    id: "scStObc",
    label: { en: "SC / ST / OBC", as: "SC / ST / OBC" },
    tier: "general",
  },
  {
    id: "professional",
    label: { en: "Professional", as: "পেছাদাৰী" },
    tier: "professional",
  },
];
/* ------------------------------------------------------------------ *
 * Targeted sectors
 * ------------------------------------------------------------------ */

export interface CmaaaSector {
  id: string;
  label: CmaaaText;
}

export const CMAAA_SECTORS: CmaaaSector[] = [
  {
    id: "agri",
    label: { en: "Agriculture & Horticulture", as: "কৃষি আৰু উদ্যান শস্য" },
  },
  { id: "poultry", label: { en: "Poultry", as: "কুকুৰা পালন" } },
  { id: "dairy", label: { en: "Dairy", as: "দুগ্ধ উৎপাদন" } },
  { id: "goat", label: { en: "Goat Farming", as: "ছাগলী পালন" } },
  { id: "piggery", label: { en: "Piggery", as: "গাহৰি পালন" } },
  { id: "fisheries", label: { en: "Fisheries", as: "মীন পালন" } },
  {
    id: "plantation",
    label: {
      en: "Plantation (Bamboo/Rubber/Agar)",
      as: "বাগান (বাঁহ/ৰবৰ/আগৰ)",
    },
  },
  { id: "garment", label: { en: "Readymade Garment", as: "তৈয়াৰী পোচাক" } },
  { id: "packaging", label: { en: "Packaging", as: "পেকেজিং" } },
  { id: "fabrication", label: { en: "Fabrication", as: "ফেব্ৰিকেচন" } },
  { id: "hardware", label: { en: "Hardware Business", as: "হাৰ্ডৱেৰ ব্যৱসায়" } },
  {
    id: "wood",
    label: { en: "Wood-based Industries", as: "কাঠভিত্তিক উদ্যোগ" },
  },
  { id: "stationery", label: { en: "Stationary", as: "ষ্টেশ্যনেৰী" } },
  {
    id: "professional-courses",
    label: {
      en: "Self-Employment after Professional Courses",
      as: "পেছাদাৰী পাঠ্যক্ৰমৰ পিছত স্ব-নিয়োজন",
    },
  },
  { id: "other-services", label: { en: "Other Services", as: "অন্যান্য সেৱা" } },
];

/* ------------------------------------------------------------------ *
 * Documents checklist
 * ------------------------------------------------------------------ */

export interface CmaaaDocument {
  id: string;
  label: CmaaaText;
  hint: CmaaaText;
}

export const CMAAA_DOCUMENTS: CmaaaDocument[] = [
  {
    id: "photo",
    label: {
      en: "Recent passport-size photograph",
      as: "শেহতীয়া পাছপ'ৰ্ট মাপৰ ফটো",
    },
    hint: { en: "JPG, under 2 MB", as: "JPG, ২ MB ৰ ভিতৰত" },
  },
  {
    id: "identity",
    label: {
      en: "Identity & address proof (Aadhaar / Voter ID / Passport / Driving License)",
      as: "পৰিচয় আৰু ঠিকনাৰ প্ৰমাণ (আধাৰ / ভোটাৰ আইডি / পাছপ'ৰ্ট / ড্ৰাইভিং লাইচেন্স)",
    },
    hint: { en: "Any one document", as: "যিকোনো এখন নথি" },
  },
  {
    id: "pan",
    label: { en: "PAN card", as: "পেন কাৰ্ড" },
    hint: { en: "Clear scan or photo", as: "স্পষ্ট স্কেন বা ফটো" },
  },
  {
    id: "residence",
    label: {
      en: "Proof of permanent residence (PRC / Voter ID / NRC)",
      as: "স্থায়ী বাসিন্দাৰ প্ৰমাণ (PRC / ভোটাৰ আইডি / NRC)",
    },
    hint: { en: "Assam residence proof", as: "অসমৰ বাসিন্দাৰ প্ৰমাণ" },
  },
  {
    id: "education",
    label: {
      en: "Educational qualification certificates",
      as: "শিক্ষাগত যোগ্যতাৰ প্ৰমাণপত্ৰ",
    },
    hint: { en: "Class 10 onwards", as: "দশম শ্ৰেণীৰ পৰা" },
  },
  {
    id: "exchange",
    label: {
      en: "Valid Assam Employment Exchange registration card",
      as: "বৈধ অসম নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড",
    },
    hint: {
      en: "Free on sewasetu.assam.gov.in",
      as: "sewasetu.assam.gov.in ত বিনামূলীয়া",
    },
  },
  {
    id: "bank",
    label: {
      en: "First page of active bank passbook or cancelled cheque",
      as: "সক্ৰিয় বেংক পাছবুকৰ প্ৰথম পৃষ্ঠা বা বাতিল চেক",
    },
    hint: { en: "Scheduled commercial bank", as: "অনুসূচিত বাণিজ্যিক বেংক" },
  },
  {
    id: "caste",
    label: { en: "Caste certificate (if applicable)", as: "জাতি প্ৰমাণপত্ৰ (প্ৰযোজ্য হ'লে)" },
    hint: { en: "For SC / ST / OBC applicants", as: "SC / ST / OBC আবেদনকাৰীৰ বাবে" },
  },
  {
    id: "project-report",
    label: { en: "Project report (sector-wise)", as: "প্ৰকল্প প্ৰতিবেদন (খণ্ড অনুসৰি)" },
    hint: { en: "For your chosen sector", as: "আপোনাৰ বাছনি কৰা খণ্ডৰ বাবে" },
  },
];
/* ------------------------------------------------------------------ *
 * How to apply — step-by-step online application on cmaaa.assam.gov.in
 * ------------------------------------------------------------------ */

export interface CmaaaStep {
  id: string;
  title: CmaaaText;
  body: CmaaaText;
}

export const CMAAA_STEPS: CmaaaStep[] = [
  {
    id: "register",
    title: { en: "Register on the official portal", as: "অফিচিয়েল প'ৰ্টেলত পঞ্জীয়ন কৰক" },
    body: {
      en: "Open cmaaa.assam.gov.in and register with your mobile number and basic details to create your applicant account.",
      as: "cmaaa.assam.gov.in খোলক আৰু ম'বাইল নম্বৰ আৰু মৌলিক তথ্যৰ সৈতে পঞ্জীয়ন কৰি আবেদনকাৰী একাউণ্ট বনাওক।",
    },
  },
  {
    id: "profile",
    title: { en: "Complete your profile", as: "প্ৰফাইল সম্পূৰ্ণ কৰক" },
    body: {
      en: "Fill in your personal, address, education and bank details exactly as they appear in your documents.",
      as: "নথিপত্ৰ অনুসৰিয়েই ব্যক্তিগত, ঠিকনা, শিক্ষা আৰু বেংকৰ তথ্য পূৰণ কৰক।",
    },
  },
  {
    id: "exchange",
    title: { en: "Link your Employment Exchange card", as: "নিয়োগ বিনিময় কাৰ্ড সংযোগ কৰক" },
    body: {
      en: "Enter your valid Assam Employment Exchange registration number. If you do not have a card, register free on sewasetu.assam.gov.in first.",
      as: "বৈধ অসম নিয়োগ বিনিময় পঞ্জীয়ন নম্বৰ দিয়ক। কাৰ্ড নাথাকিলে প্ৰথমে sewasetu.assam.gov.in ত বিনামূলীয়াকৈ পঞ্জীয়ন কৰক।",
    },
  },
  {
    id: "category",
    title: { en: "Choose your category and sector", as: "শ্ৰেণী আৰু খণ্ড বাছনি কৰক" },
    body: {
      en: "Select General, SC/ST/OBC or Professional category and pick your business sector from the approved list.",
      as: "সাধাৰণ, SC/ST/OBC বা পেছাদাৰী শ্ৰেণী আৰু অনুমোদিত তালিকাৰ পৰা ব্যৱসায়ৰ খণ্ড বাছি লওক।",
    },
  },
  {
    id: "upload",
    title: { en: "Upload your documents", as: "নথিপত্ৰ আপলোড কৰক" },
    body: {
      en: "Upload a passport photo, ID proof, PAN, residence proof, education certificates, bank details and your sector-wise project report as JPG/PDF under 2 MB.",
      as: "পাছপ'ৰ্ট ফটো, পৰিচয় প্ৰমাণ, পেন, বাসিন্দাৰ প্ৰমাণ, শিক্ষাগত প্ৰমাণপত্ৰ, বেংকৰ তথ্য আৰু প্ৰকল্প প্ৰতিবেদন JPG/PDF ৰূপত ২ MB ৰ ভিতৰত আপলোড কৰক।",
    },
  },
  {
    id: "fee",
    title: { en: "Pay the registration fee", as: "পঞ্জীয়ন মাচুল পৰিশোধ কৰক" },
    body: {
      en: "Pay the application fee shown on the portal. The CMAAA 3.0 fee will be notified officially (2.0 charged ₹200 General / ₹100 SC/ST/OBC).",
      as: "প'ৰ্টেলত দেখুওৱা আবেদন মাচুল পৰিশোধ কৰক। CMAAA 3.0 ৰ মাচুল চৰকাৰীভাৱে জনোৱা হ'ব (2.0 ত সাধাৰণ ₹২০০ / SC-ST-OBC ₹১০০ আছিল)।",
    },
  },
  {
    id: "submit",
    title: { en: "Submit and track your application", as: "জমা দি আবেদনৰ অৱস্থা চাওক" },
    body: {
      en: "Review every entry, submit the form and save your application number to track status and bank loan processing updates.",
      as: "সকলো তথ্য পৰীক্ষা কৰি ফৰ্ম জমা দিয়ক আৰু আবেদন নম্বৰ সংৰক্ষণ কৰক, যাতে অৱস্থা আৰু বেংক ঋণৰ অগ্ৰগতি চাব পাৰে।",
    },
  },
];
/* ------------------------------------------------------------------ *
 * FAQs — rendered in the accordion and mirrored in the FAQPage JSON-LD
 * ------------------------------------------------------------------ */

export interface CmaaaFaq {
  id: string;
  q: CmaaaText;
  a: CmaaaText;
}

export const CMAAA_FAQ: CmaaaFaq[] = [
  {
    id: "what-is",
    q: { en: "What is CMAAA 3.0?", as: "CMAAA 3.0 কি?" },
    a: {
      en: "CMAAA 3.0 is the third phase of the Chief Minister's Atmanirbhar Asom Abhijan, launched by the Government of Assam to help 50,000 unemployed youths start self-employment ventures with 50% grant and 50% interest-free government loan support.",
      as: "CMAAA 3.0 হ'ল মুখ্যমন্ত্ৰীৰ আত্মনিৰ্ভৰ অসম অভিযানৰ তৃতীয় পৰ্যায়। অসম চৰকাৰে ৫০,০০০ নিবনুৱা যুৱকক ৫০% অনুদান আৰু ৫০% সুদমুক্ত চৰকাৰী ঋণৰ সহায়ত স্ব-নিয়োজনৰ বাবে এই আঁচনি আগবঢ়াইছে।",
    },
  },
  {
    id: "when-apply",
    q: {
      en: "When can I apply for CMAAA 3.0?",
      as: "CMAAA 3.0 ৰ বাবে কেতিয়া আবেদন কৰিব পাৰি?",
    },
    a: {
      en: "Online applications on cmaaa.assam.gov.in start on 1 January 2027. The last date has not been announced yet and will be updated here once the official 3.0 notification is published.",
      as: "cmaaa.assam.gov.in ত অনলাইন আবেদন ১ জানুৱাৰী ২০২৭ ৰ পৰা আৰম্ভ হ'ব। শেষ তাৰিখ এতিয়ালৈকে ঘোষণা হোৱা নাই; চৰকাৰী ৩.০ জাননী প্ৰকাশ হোৱাৰ লগে লগে ইয়াত আপডেট কৰা হ'ব।",
    },
  },
  {
    id: "how-much",
    q: {
      en: "How much financial assistance does CMAAA 3.0 give?",
      as: "CMAAA 3.0 ত কিমান আৰ্থিক সহায় পোৱা যায়?",
    },
    a: {
      en: "General category applicants (including graduates, ITI and diploma holders) can get ₹2 Lakh in total — ₹1 Lakh grant plus ₹1 Lakh interest-free loan. Professional degree holders (engineering, medicine, dental, veterinary, fishery, agriculture and similar) can get ₹5 Lakh — ₹2.5 Lakh grant plus ₹2.5 Lakh interest-free loan.",
      as: "সাধাৰণ শ্ৰেণীৰ আবেদনকাৰীয়ে (স্নাতক, ITI আৰু ডিপ্লমাধাৰীকে ধৰি) মুঠ ₹২ লাখ পাব — ₹১ লাখ অনুদান আৰু ₹১ লাখ সুদমুক্ত ঋণ। পেছাদাৰী ডিগ্ৰীধাৰীয়ে (ইঞ্জিনিয়াৰিং, চিকিৎসা, দন্ত, পশুচিকিৎসা, মীন পালন, কৃষি আৰু একেধৰণৰ ডিগ্ৰী) মুঠ ₹৫ লাখ পাব — ₹২.৫ লাখ অনুদান আৰু ₹২.৫ লাখ সুদমুক্ত ঋণ।",
    },
  },
  {
    id: "age-limit",
    q: { en: "What is the age limit for CMAAA 3.0?", as: "CMAAA 3.0 ৰ বয়সৰ সীমা কিমান?" },
    a: {
      en: "Applicants should be between 28 and 45 years of age. The reference cut-off date for CMAAA 3.0 will be notified officially; CMAAA 2.0 used 1 April 2024 as the cut-off date.",
      as: "আবেদনকাৰীৰ বয়স ২৮ ৰ পৰা ৪৫ বছৰৰ ভিতৰত হ'ব লাগিব। CMAAA 3.0 ৰ উল্লেখনীয় কটা-অফ তাৰিখ চৰকাৰীভাৱে জনোৱা হ'ব; CMAAA 2.0 ত ১ এপ্ৰিল ২০২৪ কটা-অফ তাৰিখ হিচাপে ব্যৱহাৰ কৰা হৈছিল।",
    },
  },
  {
    id: "employment-exchange",
    q: {
      en: "Is Assam Employment Exchange registration mandatory for CMAAA 3.0?",
      as: "CMAAA 3.0 ৰ বাবে অসম নিয়োগ বিনিময় পঞ্জীয়ন বাধ্যতামূলক নেকি?",
    },
    a: {
      en: "Yes. A valid Assam Employment Exchange registration card is mandatory. Registration is free and can be done online on sewasetu.assam.gov.in.",
      as: "হয়। বৈধ অসম নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড বাধ্যতামূলক। sewasetu.assam.gov.in ত বিনামূলীয়াকৈ অনলাইন পঞ্জীয়ন কৰিব পাৰি।",
    },
  },
  {
    id: "fee",
    q: {
      en: "What is the CMAAA 3.0 registration fee?",
      as: "CMAAA 3.0 ৰ পঞ্জীয়ন মাচুল কিমান?",
    },
    a: {
      en: "The 3.0 application fee has not been notified yet and will be shown on the official portal. In CMAAA 2.0 the fee was ₹200 for General applicants and ₹100 for SC/ST/OBC applicants.",
      as: "৩.০ ৰ আবেদন মাচুল এতিয়াও ঘোষণা কৰা হোৱা নাই; অফিচিয়েল প'ৰ্টেলত দেখুওৱা হ'ব। CMAAA 2.0 ত সাধাৰণৰ বাবে ₹২০০ আৰু SC/ST/OBC ৰ বাবে ₹১০০ আছিল।",
    },
  },
  {
    id: "who-not-eligible",
    q: { en: "Who is not eligible for CMAAA 3.0?", as: "CMAAA 3.0 ৰ বাবে কোনসকল অযোগ্য?" },
    a: {
      en: "Government employees and pensioners, families with more than one applicant (only one member per family is allowed), loan defaulters with a poor CIBIL score, and anyone who already received the CMAAA 1.0 or 2.0 benefit are not eligible.",
      as: "চৰকাৰী কৰ্মচাৰী আৰু পেঞ্চনাৰ, এখন পৰিয়ালৰ এজনতকৈ অধিক আবেদনকাৰী (পৰিয়ালৰ প্ৰতি এজনকেহে অনুমোদিত), ঋণ খেলাপী বা দুৰ্বল CIBIL থকাসকল, আৰু CMAAA 1.0 বা 2.0 ৰ সুবিধা ইতিমধ্যে পোৱাসকল অযোগ্য।",
    },
  },
  {
    id: "documents",
    q: {
      en: "What documents are required for CMAAA 3.0?",
      as: "CMAAA 3.0 ৰ বাবে কি কি নথি প্ৰয়োজন?",
    },
    a: {
      en: "Keep ready a passport-size photo, Aadhaar/Voter ID, PAN card, PRC or Voter ID proof of Assam residence, educational certificates, valid Employment Exchange card, bank passbook first page or cancelled cheque, caste certificate (if applicable) and a sector-wise project report — all as JPG/PDF files under 2 MB.",
      as: "পাছপ'ৰ্ট মাপৰ শেহতীয়া ফটো, আধাৰ/ভোটাৰ আইডি, পেন কাৰ্ড, অসমৰ স্থায়ী বাসিন্দাৰ প্ৰমাণ (PRC/ভোটাৰ আইডি/NRC), শিক্ষাগত প্ৰমাণপত্ৰ, বৈধ নিয়োগ বিনিময় পঞ্জীয়ন কাৰ্ড, সক্ৰিয় বেংক পাছবুকৰ প্ৰথম পৃষ্ঠা বা বাতিল চেক, জাতি প্ৰমাণপত্ৰ (প্ৰযোজ্য হ'লে) আৰু খণ্ড অনুসৰি প্ৰকল্প প্ৰতিবেদন — সকলো JPG/PDF ৰূপত ২ MB ৰ ভিতৰত ৰাখক।",
    },
  },
];
/* ------------------------------------------------------------------ *
 * Official links & help
 * ------------------------------------------------------------------ */

export type CmaaaLinkId = "portal" | "sewasetu" | "email" | "channel";

export interface CmaaaOfficialLink {
  id: CmaaaLinkId;
  href: string;
  /** Visible URL, email or handle. */
  display: string;
  name: CmaaaText;
  body: CmaaaText;
  cta: CmaaaText;
}

export const CMAAA_OFFICIAL_LINKS: CmaaaOfficialLink[] = [
  {
    id: "portal",
    href: CMAAA_PORTAL_URL,
    display: "cmaaa.assam.gov.in",
    name: { en: "CMAAA 3.0 official portal", as: "CMAAA 3.0 অফিচিয়েল প'ৰ্টেল" },
    body: {
      en: "Apply online from 1 January 2027",
      as: "১ জানুৱাৰী ২০২৭ ৰ পৰা অনলাইনে আবেদন কৰক",
    },
    cta: { en: "Open cmaaa.assam.gov.in", as: "cmaaa.assam.gov.in খোলক" },
  },
  {
    id: "sewasetu",
    href: SEWASETU_URL,
    display: "sewasetu.assam.gov.in",
    name: {
      en: "Assam Employment Exchange registration",
      as: "অসম নিয়োগ বিনিময় পঞ্জীয়ন",
    },
    body: {
      en: "Free registration for your Employment Exchange card",
      as: "নিয়োগ বিনিময় কাৰ্ডৰ বাবে বিনামূলীয়া পঞ্জীয়ন",
    },
    cta: { en: "Open sewasetu.assam.gov.in", as: "sewasetu.assam.gov.in খোলক" },
  },
  {
    id: "email",
    href: `mailto:${CMAAA_HELP_EMAIL}`,
    display: CMAAA_HELP_EMAIL,
    name: { en: "Official helpline email", as: "অফিচিয়েল হেল্পলাইন ইমেইল" },
    body: { en: "Write to the CMAAA support team", as: "CMAAA সহায় দললৈ লিখক" },
    cta: { en: `Email ${CMAAA_HELP_EMAIL}`, as: `${CMAAA_HELP_EMAIL} লৈ ইমেইল কৰক` },
  },
  {
    id: "channel",
    href: WHATSAPP_CHANNEL_URL,
    display: "WhatsApp Channel",
    name: { en: "SakoriHub WhatsApp channel", as: "SakoriHub ৱাটছএপ চেনেল" },
    body: {
      en: "Get CMAAA 3.0 updates as they are notified",
      as: "CMAAA 3.0 ৰ আপডেট জাননী লাভ কৰক",
    },
    cta: { en: "Follow the channel", as: "চেনেল অনুসৰণ কৰক" },
  },
];

/* ------------------------------------------------------------------ *
 * Page copy
 * ------------------------------------------------------------------ */

export const CMAAA_COPY = {
  hero: {
    badgeGovt: { en: "Government of Assam", as: "অসম চৰকাৰ" },
    badgeScheme: { en: "CMAAA 3.0 guide", as: "CMAAA 3.0 গাইড" },
    h1Lead: { en: "CMAAA 3.0", as: "CMAAA 3.0" },
    h1Tail: {
      en: "Chief Minister's Atmanirbhar Asom Abhijan",
      as: "মুখ্যমন্ত্ৰীৰ আত্মনিৰ্ভৰ অসম অভিযান",
    },
    lead: {
      en: "The Government of Assam has launched CMAAA 3.0 for 50,000 unemployed youths — with 50% grant and 50% interest-free government loan support. Online applications open 1 January 2027 on the official portal.",
      as: "অসম চৰকাৰে ৫০,০০০ নিবনুৱা যুৱকৰ বাবে CMAAA 3.0 আৰম্ভ কৰিছে — ৫০% অনুদান আৰু ৫০% সুদমুক্ত চৰকাৰী ঋণৰ সহায়। অনলাইন আবেদন ১ জানুৱাৰী ২০২৭ ৰ পৰা অফিচিয়েল প'ৰ্টেলত আৰম্ভ হ'ব।",
    },
    ctaApply: { en: "Apply on cmaaa.assam.gov.in", as: "cmaaa.assam.gov.in ত আবেদন কৰক" },
    ctaCheck: { en: "Check eligibility", as: "যোগ্যতা পৰীক্ষা কৰক" },
    ctaShare: { en: "Share on WhatsApp", as: "হোৱাটছএপত শ্বেয়াৰ কৰক" },
    lastUpdated: { en: "Last updated: 1 January 2027", as: "শেষ আপডেট: ১ জানুৱাৰী ২০২৭" },
    pendingNote: {
      en: "Rules awaiting the official CMAAA 3.0 notification will be updated here as soon as they are announced.",
      as: "CMAAA 3.0 ৰ চৰকাৰী জাননী ঘোষণা হোৱাৰ লগে লগে বাকী নিয়মবোৰ ইয়াত আপডেট কৰা হ'ব।",
    },
    stats: [
      {
        value: { en: "50,000", as: "৫০,০০০" },
        label: { en: "Unemployed youths", as: "নিবনুৱা যুৱক" },
      },
      {
        value: { en: "₹2–₹5 Lakh", as: "₹২–₹৫ লাখ" },
        label: { en: "Total support", as: "মুঠ সহায়" },
      },
      {
        value: { en: "50% + 50%", as: "৫০% + ৫০%" },
        label: { en: "Grant + interest-free loan", as: "অনুদান + সুদমুক্ত ঋণ" },
      },
      {
        value: { en: "1 Jan 2027", as: "১ জানুৱাৰী ২০২৭" },
        label: { en: "Applications open", as: "আবেদন আৰম্ভ" },
      },
    ],
  },
  facts: {
    title: { en: "CMAAA 3.0 at a glance", as: "এক নজৰত CMAAA 3.0" },
    scheme: { en: "Scheme", as: "আঁচনি" },
    schemeValue: {
      en: "Chief Minister's Atmanirbhar Asom Abhijan (CMAAA) 3.0",
      as: "মুখ্যমন্ত্ৰীৰ আত্মনিৰ্ভৰ অসম অভিযান (CMAAA) 3.0",
    },
    launchedBy: { en: "Launched by", as: "আৰম্ভ কৰিছে" },
    launchedByValue: { en: "Government of Assam", as: "অসম চৰকাৰ" },
    beneficiaries: { en: "Beneficiaries", as: "সুবিধাৰ্থী" },
    beneficiariesValue: {
      en: "50,000 unemployed youths across Assam",
      as: "অসমৰ ৫০,০০০ নিবনুৱা যুৱক",
    },
    startDate: { en: "Application starts", as: "আবেদন আৰম্ভ" },
    startDateValue: { en: "1 January 2027", as: "১ জানুৱাৰী ২০২৭" },
    lastDate: { en: "Last date", as: "শেষ তাৰিখ" },
    lastDateValue: { en: "To be notified soon", as: "শীঘ্ৰেই জনোৱা হ'ব" },
    support: { en: "Support", as: "সহায়" },
    supportValue: {
      en: "50% grant + 50% interest-free government loan",
      as: "৫০% অনুদান + ৫০% সুদমুক্ত চৰকাৰী ঋণ",
    },
    amount: { en: "Amount", as: "পৰিমাণ" },
    amountValue: {
      en: "₹2 Lakh (General) · ₹5 Lakh (Professional)",
      as: "₹২ লাখ (সাধাৰণ) · ₹৫ লাখ (পেছাদাৰী)",
    },
    portal: { en: "Official portal", as: "অফিচিয়েল প'ৰ্টেল" },
    help: { en: "Helpline email", as: "হেল্পলাইন ইমেইল" },
  },
  assistance: {
    title: {
      en: "Financial assistance: 50% grant + 50% interest-free loan",
      as: "আৰ্থিক সহায়: ৫০% অনুদান + ৫০% সুদমুক্ত ঋণ",
    },
    intro: {
      en: "CMAAA 3.0 support is released as half grant and half interest-free government loan, based on your category.",
      as: "CMAAA 3.0 ৰ সহায় আপোনাৰ শ্ৰেণী অনুসৰি আধা অনুদান আৰু আধা সুদমুক্ত চৰকাৰী ঋণ হিচাপে দিয়া হয়।",
    },
    totalLabel: { en: "total support", as: "মুঠ সহায়" },
    note: {
      en: "Amounts as announced by the Government of Assam for CMAAA 3.0.",
      as: "অসম চৰকাৰে CMAAA 3.0 ৰ বাবে ঘোষণা কৰা পৰিমাণ।",
    },
  },
  checker: {
    eyebrow: { en: "5-second eligibility checker", as: "৫ ছেকেণ্ডৰ যোগ্যতা পৰীক্ষা" },
    title: { en: "Are you eligible for CMAAA 3.0?", as: "আপুনি CMAAA 3.0 ৰ বাবে যোগ্য নেকি?" },
    intro: {
      en: "Answer five quick yes/no questions. The result updates instantly — nothing is saved or sent anywhere.",
      as: "পাঁচটা সৰু হয়/নহয় প্ৰশ্নৰ উত্তৰ দিয়ক। ফলাফল লগে লগে দেখিব — একো সংৰক্ষণ বা পঠিওৱা নহয়।",
    },
    yes: { en: "Yes", as: "হয়" },
    no: { en: "No", as: "নহয়" },
    categoryLabel: { en: "Your category", as: "আপোনাৰ শ্ৰেণী" },
    eligibleTitle: {
      en: "You appear eligible for CMAAA 3.0",
      as: "আপুনি CMAAA 3.0 ৰ বাবে যোগ্য যেন লাগে",
    },
    eligibleNote: {
      en: "Based on the rules above. Final eligibility will be confirmed on cmaaa.assam.gov.in once the official 3.0 notification is published.",
      as: "ওপৰৰ নিয়ম অনুসৰি। চৰকাৰী ৩.০ জাননী প্ৰকাশ হ'লে cmaaa.assam.gov.in ত চূড়ান্ত যোগ্যতা নিশ্চিত কৰা হ'ব।",
    },
    eligibleSupport: { en: "Potential support for you", as: "আপোনাৰ বাবে সম্ভাব্য সহায়" },
    ineligibleTitleOne: {
      en: "Not eligible yet — 1 point to fix",
      as: "এতিয়ালৈ অযোগ্য — ১ টা দফা ঠিক কৰিব লাগিব",
    },
    ineligibleTitleMany: {
      en: "Not eligible yet — {count} points to fix",
      as: "এতিয়ালৈ অযোগ্য — {count} টা দফা ঠিক কৰিব লাগিব",
    },
    ineligibleNote: {
      en: "These are expected CMAAA 3.0 rules based on CMAAA 2.0. Fix what you can before the portal opens on 1 January 2027.",
      as: "এইবোৰ CMAAA 2.0 ৰ আধাৰত প্ৰত্যাশিত CMAAA 3.0 নিয়ম। ১ জানুৱাৰী ২০২৭ ৰ আগতে যিমান পাৰি ঠিক কৰি লওক।",
    },
  },
  rules: {
    title: { en: "CMAAA 3.0 eligibility rules", as: "CMAAA 3.0 ৰ যোগ্যতাৰ নিয়ম" },
    intro: {
      en: "Where CMAAA 3.0 has not published its own rule yet, the CMAAA 2.0 rule is shown as expected until the official notification is released.",
      as: "CMAAA 3.0 ৱে নিজাকৈ নিয়ম প্ৰকাশ নকৰালৈকে CMAAA 2.0 ৰ নিয়মবোৰ “প্ৰত্যাশিত” হিচাপে দেখুওৱা হৈছে; চৰকাৰী জাননী প্ৰকাশ হ'লে আপডেট কৰা হ'ব।",
    },
    expectedBadge: { en: "Expected · CMAAA 2.0 rule", as: "প্ৰত্যাশিত · CMAAA 2.0 নিয়ম" },
  },
  fee: {
    title: { en: "Registration fee", as: "পঞ্জীয়ন মাচুল" },
    badge: { en: "3.0 fee to be notified", as: "৩.০ ৰ মাচুল জনোৱা হ'ব" },
    body: {
      en: "The CMAAA 3.0 application fee has not been notified yet and will be shown on the official portal. In CMAAA 2.0 the fee was ₹200 for General and ₹100 for SC/ST/OBC applicants.",
      as: "CMAAA 3.0 ৰ আবেদন মাচুল এতিয়ালৈকে ঘোষণা কৰা হোৱা নাই; অফিচিয়েল প'ৰ্টেলত দেখুওৱা হ'ব। CMAAA 2.0 ত সাধাৰণৰ বাবে ₹২০০ আৰু SC/ST/OBC ৰ বাবে ₹১০০ আছিল।",
    },
  },
  sectors: {
    title: { en: "Targeted sectors", as: "লক্ষ্য কৰা খণ্ডসমূহ" },
    intro: {
      en: "CMAAA 3.0 supports self-employment ventures in these sectors.",
      as: "CMAAA 3.0 ৱে এই খণ্ডসমূহত স্ব-নিয়োজনৰ উদ্যোগক সহায় কৰে।",
    },
  },
  documents: {
    title: {
      en: "Documents required for CMAAA 3.0",
      as: "CMAAA 3.0 ৰ বাবে প্ৰয়োজনীয় নথিপত্ৰ",
    },
    intro: {
      en: "Tick off what you already have. Your checklist stays on this page while you prepare.",
      as: "আপোনাৰ ওচৰত থকা নথিবোৰ টিক কৰক। প্ৰস্তুতিৰ সময়ত তালিকাখন এই পৃষ্ঠাতে থাকিব।",
    },
    trackerTitle: { en: "Document readiness tracker", as: "নথি সাজুতাৰ ট্ৰেকাৰ" },
    trackerAria: { en: "Documents ready", as: "সাজু নথিপত্ৰ" },
    trackerReady: { en: "ready", as: "সাজু" },
    trackerDone: {
      en: "All 9 documents ready — you are set for the portal.",
      as: "৯ টা নথিয়েই সাজু — আপুনি প'ৰ্টেলৰ বাবে সাজু।",
    },
    formatNote: {
      en: "Upload clear scans as JPG or PDF, each under 2 MB, as required by the portal.",
      as: "প'ৰ্টেলে বিচৰাৰ দৰে স্পষ্ট স্কেন JPG বা PDF ৰূপত, প্ৰতিটো ২ MB ৰ ভিতৰত আপলোড কৰক।",
    },
    resizeCta: {
      en: "Resize / Compress Photo & PDF Free",
      as: "ফটো আৰু PDF বিনামূলীয়াকৈ ৰিজাইজ / কম্প্ৰেছ কৰক",
    },
  },
  tools: {
    eyebrow: { en: "Preparation toolkit", as: "প্ৰস্তুতিৰ সঁজুলি" },
    resizeTitle: { en: "Resize photo & compress PDF", as: "ফটো ৰিজাইজ আৰু PDF কম্প্ৰেছ" },
    resizeBody: {
      en: "Resize passport photos and compress scanned PDFs to a target KB size on Pixara before uploading.",
      as: "আপলোড কৰাৰ আগতে Pixara ত পাছপ'ৰ্ট ফটো ৰিজাইজ কৰক আৰু স্কেন কৰা PDF লক্ষ্য KB মাপলৈ কম্প্ৰেছ কৰক।",
    },
    resizeCta: { en: "Open resize.pixara.in", as: "resize.pixara.in খোলক" },
    cvTitle: { en: "Create a neat bio-data or CV", as: "পৰিষ্কাৰ বায়'ডাটা বা CV বনাওক" },
    cvBody: {
      en: "Build a neat bio-data or personal summary if needed for local business or bank interactions on CVDesk.",
      as: "স্থানীয় ব্যৱসায় বা বেংকৰ কাম-কাজত প্ৰয়োজন হ'লে CVDesk ত পৰিষ্কাৰ বায়'ডাটা বা ব্যক্তিগত সাৰাংশ বনাওক।",
    },
    cvCta: { en: "Open cvdesk.in", as: "cvdesk.in খোলক" },
  },
  steps: {
    title: {
      en: "How to apply for CMAAA 3.0 online",
      as: "CMAAA 3.0 ৰ বাবে অনলাইনে কেনেকৈ আবেদন কৰিব",
    },
    intro: {
      en: "Applications open 1 January 2027 on cmaaa.assam.gov.in. Keep your documents and sector-wise project report ready before you start.",
      as: "আবেদন ১ জানুৱাৰী ২০২৭ ৰ পৰা cmaaa.assam.gov.in ত আৰম্ভ হ'ব। আৰম্ভ কৰাৰ আগতে নথিপত্ৰ আৰু খণ্ড অনুসৰি প্ৰকল্প প্ৰতিবেদন সাজু ৰাখক।",
    },
    stepLabel: { en: "Step {number}", as: "পদক্ষেপ {number}" },
  },
  faqSection: {
    title: { en: "CMAAA 3.0 FAQs", as: "CMAAA 3.0 ৰ সঘনাই সোধা প্ৰশ্ন" },
    intro: {
      en: "Quick answers on eligibility, documents, fees and the application process.",
      as: "যোগ্যতা, নথিপত্ৰ, মাচুল আৰু আবেদন প্ৰক্ৰিয়াৰ চমু উত্তৰ।",
    },
  },
  links: {
    title: { en: "Official links & help", as: "অফিচিয়েল লিংক আৰু সহায়" },
    intro: {
      en: "Use only the official Government of Assam destinations for applications and updates.",
      as: "আবেদন আৰু আপডেটৰ বাবে কেৱল অসম চৰকাৰৰ অফিচিয়েল ঠিকনাসমূহ ব্যৱহাৰ কৰক।",
    },
  },
  disclaimer: {
    en: "SakoriHub is an independent information portal, not a government website. Always verify eligibility, dates and fees on cmaaa.assam.gov.in before you apply.",
    as: "SakoriHub এক স্বতন্ত্ৰ তথ্য প'ৰ্টেল, চৰকাৰী ৱেবছাইট নহয়। আবেদন কৰাৰ আগতে cmaaa.assam.gov.in ত যোগ্যতা, তাৰিখ আৰু মাচুল সদায় নিশ্চিত কৰক।",
  },
  share: {
    message: {
      en: `CMAAA 3.0 (Assam) opens 1 January 2027 — 50,000 youths, ₹2–₹5 Lakh support (50% grant + 50% interest-free loan).\nCheck eligibility, documents & apply guide:\n${CMAAA_PAGE_URL}\nvia SakoriHub`,
      as: `CMAAA 3.0 (অসম) ১ জানুৱাৰী ২০২৭ ৰ পৰা আৰম্ভ — ৫০,০০০ যুৱক, ₹২–₹৫ লাখ সহায় (৫০% অনুদান + ৫০% সুদমুক্ত ঋণ)।\nযোগ্যতা, নথিপত্ৰ আৰু আবেদন গাইড চাওক:\n${CMAAA_PAGE_URL}\nSakoriHub ৰ পৰা`,
    },
  },
};
