"use client";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { LOCALE_LABELS } from "@/lib/i18n";
import { useSettings } from "@/lib/store/settings";
import { LOCALES, type Locale } from "@/lib/types";

export function LanguageSwitcher() {
  const { d, locale } = useI18n();
  const setLocale = useSettings((s) => s.setLocale);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-10 gap-1 px-2 sm:gap-1.5 sm:px-2.5" aria-label={`${d.header.language}: ${LOCALE_LABELS[locale].label}`}>
          <Languages />
          <span className="text-xs font-bold">{LOCALE_LABELS[locale].short}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{d.header.language}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as Locale)}>
          {LOCALES.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} lang={LOCALE_LABELS[l].htmlLang}>
              {LOCALE_LABELS[l].label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
