"use client";
import { useI18n } from "@/hooks/use-i18n";

export function SkipLink() {
  const { d } = useI18n();
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
      {d.nav.skipToContent}
    </a>
  );
}
