import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Privacy & Disclaimer",
  description:
    "SakoriHub's privacy policy, cookies and advertising notice (including Google AdSense), disclaimer, and contact for corrections or removal requests.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <StaticPage page="privacy" />;
}
