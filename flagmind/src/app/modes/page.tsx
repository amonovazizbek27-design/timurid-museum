import type { Metadata } from "next";
import { ModeSelector } from "@/components/game/ModeSelector";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Game modes",
  description: "Unlimited, Classic, Kids, Expert, Speed and Continents — six free ways to learn the flags of the world.",
  alternates: { canonical: "/modes/" },
};

export default function ModesPage() {
  return (
    <>
      <PageHeader section="modes" />
      <ModeSelector />
    </>
  );
}
