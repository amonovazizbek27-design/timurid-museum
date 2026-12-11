import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { HydratedOnly } from "@/components/layout/HydratedOnly";
import { AchievementsGrid } from "@/components/stats/AchievementsGrid";

export const metadata: Metadata = { title: "Achievements", alternates: { canonical: "/achievements/" } };

export default function AchievementsPage() {
  return (
    <>
      <PageHeader section="achievements" />
      <HydratedOnly>
        <AchievementsGrid />
      </HydratedOnly>
    </>
  );
}
