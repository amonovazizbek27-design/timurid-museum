"use client";
import { CaseSensitive, Globe2, Landmark } from "lucide-react";
import { COUNTRY_BY_ID } from "@/lib/countries";
import type { RoundState } from "@/lib/game/engine";
import { useI18n } from "@/hooks/use-i18n";

/** Values revealed by one-shot hints for the current round. */
export function HintChips({ round }: { round: RoundState }) {
  const { d, f, locale } = useI18n();
  const c = COUNTRY_BY_ID[round.countryId];
  if (!c || round.status !== "playing") return null;
  const chips: { key: string; icon: typeof Globe2; text: string }[] = [];
  if (round.hints.continent) chips.push({ key: "c", icon: Globe2, text: f(d.hints.continentValue, { value: d.categories[c.continent] }) });
  if (round.hints.firstLetter) chips.push({ key: "f", icon: CaseSensitive, text: f(d.hints.firstLetterValue, { value: c.names[locale].charAt(0).toUpperCase() }) });
  if (round.hints.capital) chips.push({ key: "k", icon: Landmark, text: f(d.hints.capitalValue, { value: c.capital[locale] }) });
  if (!chips.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label={d.hints.title} data-testid="hint-chips">
      {chips.map(({ key, icon: Icon, text }) => (
        <li key={key} className="inline-flex items-center gap-1.5 rounded-full bg-teal/12 px-3 py-1.5 text-sm font-semibold text-cyan-800 dark:bg-teal/20 dark:text-cyan-200">
          <Icon className="size-4" aria-hidden="true" /> {text}
        </li>
      ))}
    </ul>
  );
}
