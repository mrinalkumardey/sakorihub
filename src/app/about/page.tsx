import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "About",
  description:
    "SakoriHub is a free, fast job portal for Assam and Northeast India, operated by Pixara Solutions. See how listings are verified and linked to official notifications.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <StaticPage page="about" />;
}
