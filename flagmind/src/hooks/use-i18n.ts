"use client";
import { useMemo } from "react";
import { COUNTRY_BY_ID } from "@/lib/countries";
import { format, formatNumber, getDictionary } from "@/lib/i18n";
import { useSettings } from "@/lib/store/settings";

export function useI18n() {
  const locale = useSettings((s) => s.locale);
  return useMemo(() => {
    const d = getDictionary(locale);
    return {
      locale,
      d,
      f: format,
      n: (value: number) => formatNumber(value, locale),
      country: (id: string) => COUNTRY_BY_ID[id]?.names[locale] ?? id,
      capital: (id: string) => COUNTRY_BY_ID[id]?.capital[locale] ?? "",
    };
  }, [locale]);
}
