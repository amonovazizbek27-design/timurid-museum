import type { Metadata } from "next";
import { AboutContent } from "@/components/home/StaticContent";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about/" } };

export default function AboutPage() {
  return <AboutContent />;
}
