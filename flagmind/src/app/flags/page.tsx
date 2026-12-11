import type { Metadata } from "next";
import { FlagsEncyclopedia } from "@/components/learn/FlagsEncyclopedia";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Flag encyclopedia",
  description: "All 195 national flags: 193 UN member states plus the Holy See and Palestine, with capitals, regions and facts.",
  alternates: { canonical: "/flags/" },
};

export default function FlagsPage() {
  return (
    <>
      <PageHeader section="flags" />
      <FlagsEncyclopedia />
    </>
  );
}
