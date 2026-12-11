import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { HydratedOnly } from "@/components/layout/HydratedOnly";
import { SettingsPanel } from "@/components/SettingsPanel";

export const metadata: Metadata = { title: "Settings", alternates: { canonical: "/settings/" } };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader section="settings" />
      <HydratedOnly>
        <SettingsPanel />
      </HydratedOnly>
    </div>
  );
}
