"use client";
import { useI18n } from "@/hooks/use-i18n";

type Section = "stats" | "settings" | "modes" | "flags" | "achievements" | "learn";

/** Localised page title + subtitle for a dictionary section. */
export function PageHeader({ section }: { section: Section }) {
  const { d } = useI18n();
  const { title, subtitle } = d[section] as { title: string; subtitle?: string };
  return (
    <div className="mb-8">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
