import type { Metadata } from "next";
import StaticPage from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Submit a job opening, report an issue, or follow the official SakoriHub WhatsApp channel. Operated by Pixara Solutions, Laluk, North Lakhimpur, Assam.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <StaticPage page="contact" />;
}
