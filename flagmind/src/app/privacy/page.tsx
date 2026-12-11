import type { Metadata } from "next";
import { PrivacyContent } from "@/components/home/StaticContent";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "FlagMind collects no personal data. Progress is stored only in your browser.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
