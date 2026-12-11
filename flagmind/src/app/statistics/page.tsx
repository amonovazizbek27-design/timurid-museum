import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { HydratedOnly } from "@/components/layout/HydratedOnly";
import { StatisticsPanel } from "@/components/stats/StatisticsPanel";

export const metadata: Metadata = { title: "Statistics", alternates: { canonical: "/statistics/" } };

export default function StatisticsPage() {
  return (
    <>
      <PageHeader section="stats" />
      <HydratedOnly>
        <StatisticsPanel />
      </HydratedOnly>
    </>
  );
}
