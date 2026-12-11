import type { Metadata } from "next";
import { LearnView } from "@/components/learn/LearnView";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Learn the flags",
  description: "Flashcards, a browsable atlas of 195 flags with capitals and facts, and a review of your mistakes.",
  alternates: { canonical: "/learn/" },
};

export default function LearnPage() {
  return (
    <>
      <PageHeader section="learn" />
      <LearnView />
    </>
  );
}
