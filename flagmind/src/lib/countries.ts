import { FACTS } from "@/data/facts";
import { IDENTICAL_FLAGS, RAW_COUNTRIES, SIMILAR_FLAGS } from "@/data/countries.raw";
import { latinToCyrillic } from "@/lib/i18n/translit";
import type { CategoryId, ContinentId, Country, Locale } from "@/lib/types";

export const COUNTRIES: Country[] = RAW_COUNTRIES.map((r) => {
  const [iso2, iso3, en, ru, uz, capEn, capRu, capUz, continent, region, difficulty, aliases, cyr] = r;
  const fact = FACTS[iso2];
  if (!fact) throw new Error(`Missing fact for ${iso2}`);
  return {
    id: iso2,
    iso2: iso2.toUpperCase(),
    iso3,
    names: { en, ru, uz, "uz-Cyrl": cyr?.n ?? latinToCyrillic(uz) },
    capital: { en: capEn, ru: capRu, uz: capUz, "uz-Cyrl": cyr?.c ?? latinToCyrillic(capUz) },
    continent,
    region,
    flag: `/flags/${iso2}.svg`,
    difficulty,
    aliases,
    fact: { en: fact[0], ru: fact[1], uz: fact[2], "uz-Cyrl": latinToCyrillic(fact[2]) },
  };
});

export const COUNTRY_BY_ID: Record<string, Country> = Object.fromEntries(
  COUNTRIES.map((c) => [c.id, c]),
);

export function getCountry(id: string): Country {
  const c = COUNTRY_BY_ID[id];
  if (!c) throw new Error(`Unknown country: ${id}`);
  return c;
}

export function countryName(id: string, locale: Locale): string {
  return COUNTRY_BY_ID[id]?.names[locale] ?? id;
}

/** Countries of the Commonwealth of Independent States (members and associate member). */
export const CIS_IDS = ["am", "az", "by", "kz", "kg", "md", "ru", "tj", "tm", "uz"];

export function countriesInCategory(category: CategoryId): Country[] {
  switch (category) {
    case "world":
      return COUNTRIES;
    case "central-asia":
      return COUNTRIES.filter((c) => c.region === "central-asia");
    case "cis":
      return COUNTRIES.filter((c) => CIS_IDS.includes(c.id));
    default:
      return COUNTRIES.filter((c) => c.continent === (category as ContinentId));
  }
}

/** Easy, widely recognisable flags (used by Kids mode). */
export function easyCountries(): Country[] {
  return COUNTRIES.filter((c) => c.difficulty === 1);
}

const identicalMap = new Map<string, string[]>();
for (const group of IDENTICAL_FLAGS) for (const id of group) identicalMap.set(id, group);

/** True if `guess` should be accepted for `target` (same country or a visually identical flag). */
export function isAcceptedAnswer(target: string, guess: string): boolean {
  if (target === guess) return true;
  return identicalMap.get(target)?.includes(guess) ?? false;
}

export function identicalTo(id: string): string[] {
  return (identicalMap.get(id) ?? []).filter((x) => x !== id);
}

/** Other countries whose flags are easy to confuse with this one. */
export function similarTo(id: string): string[] {
  const out = new Set<string>();
  for (const group of SIMILAR_FLAGS) {
    if (group.includes(id)) group.forEach((g) => g !== id && out.add(g));
  }
  return [...out];
}
