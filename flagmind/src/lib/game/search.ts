import { COUNTRIES } from "@/lib/countries";
import type { Country, Locale } from "@/lib/types";
import { editDistance, normalize, typoBudget } from "./normalize";

interface IndexEntry {
  country: Country;
  /** Original text (for display of the matched alias). */
  label: string;
  norm: string;
  compact: string;
  words: string[];
}

let INDEX: IndexEntry[] | null = null;

function buildIndex(): IndexEntry[] {
  const entries: IndexEntry[] = [];
  for (const country of COUNTRIES) {
    const labels = new Set<string>([
      ...Object.values(country.names),
      ...country.aliases,
    ]);
    for (const label of labels) {
      const norm = normalize(label);
      if (!norm) continue;
      entries.push({ country, label, norm, compact: norm.replace(/ /g, ""), words: norm.split(" ") });
    }
  }
  return entries;
}

function index(): IndexEntry[] {
  if (!INDEX) INDEX = buildIndex();
  return INDEX;
}

export interface SearchResult {
  country: Country;
  /** Name in the requested locale. */
  name: string;
  /** Alternative name that matched, when it differs from `name`. */
  matched?: string;
  rank: number;
}

/**
 * Autocomplete search. Matches prefixes, word prefixes, substrings and — for longer
 * queries — small typos, in every supported language and alias.
 * Never returns flag images; only names.
 */
export function searchCountries(query: string, locale: Locale, limit = 8): SearchResult[] {
  const q = normalize(query);
  if (!q) return [];
  const qc = q.replace(/ /g, "");
  const budget = typoBudget(qc.length);
  const best = new Map<string, { rank: number; label: string }>();

  for (const e of index()) {
    let rank: number | null = null;
    if (e.norm === q || e.compact === qc) rank = 0;
    else if (e.norm.startsWith(q) || e.compact.startsWith(qc)) rank = 1;
    else if (e.words.some((w) => w.startsWith(q))) rank = 2;
    else if (qc.length >= 3 && e.compact.includes(qc)) rank = 3;
    else if (budget > 0) {
      // Compare with the whole name and with a same-length prefix (typo while still typing).
      const whole = editDistance(qc, e.compact, budget);
      const prefix =
        e.compact.length > qc.length ? editDistance(qc, e.compact.slice(0, qc.length), budget) : whole;
      const d = Math.min(whole, prefix);
      if (d <= budget) rank = 4 + d;
    }
    if (rank === null) continue;
    // Prefer the name in the current locale when ranks tie.
    const localeBonus = e.label === e.country.names[locale] ? -0.5 : 0;
    const r = rank + localeBonus;
    const prev = best.get(e.country.id);
    if (!prev || r < prev.rank) best.set(e.country.id, { rank: r, label: e.label });
  }

  const results: SearchResult[] = [];
  for (const [id, v] of best) {
    const country = COUNTRIES.find((c) => c.id === id)!;
    const name = country.names[locale];
    results.push({
      country,
      name,
      matched: normalize(v.label) !== normalize(name) ? v.label : undefined,
      rank: v.rank,
    });
  }
  return results
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, locale))
    .slice(0, limit);
}

export type ResolveResult =
  | { kind: "match"; country: Country }
  | { kind: "ambiguous"; candidates: Country[] }
  | { kind: "none" };

/**
 * Turns free text into a country: exact match on any name/alias in any language first,
 * then a unique close match (typos). Used when the player presses Enter without
 * choosing an item from the list.
 */
export function resolveGuess(input: string): ResolveResult {
  const q = normalize(input);
  if (!q) return { kind: "none" };
  const qc = q.replace(/ /g, "");

  const exact = new Set<Country>();
  for (const e of index()) if (e.norm === q || e.compact === qc) exact.add(e.country);
  if (exact.size === 1) return { kind: "match", country: [...exact][0] };
  if (exact.size > 1) return { kind: "ambiguous", candidates: [...exact] };

  // Stricter budget than autocomplete: a full answer must be close to a full name.
  const budget = qc.length <= 4 ? 0 : qc.length <= 7 ? 1 : 2;
  if (budget === 0) return { kind: "none" };
  const byCountry = new Map<string, { country: Country; d: number }>();
  for (const e of index()) {
    const d = editDistance(qc, e.compact, budget);
    if (d > budget) continue;
    const prev = byCountry.get(e.country.id);
    if (!prev || d < prev.d) byCountry.set(e.country.id, { country: e.country, d });
  }
  if (byCountry.size === 0) return { kind: "none" };
  const sorted = [...byCountry.values()].sort((a, b) => a.d - b.d);
  if (sorted.length === 1 || sorted[0].d < sorted[1].d) return { kind: "match", country: sorted[0].country };
  return { kind: "ambiguous", candidates: sorted.filter((s) => s.d === sorted[0].d).map((s) => s.country) };
}

