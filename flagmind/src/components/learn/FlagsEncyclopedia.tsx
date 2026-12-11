"use client";
import { CheckCircle2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CountryCard, FlagImage } from "@/components/CountryCard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { useHydrated } from "@/hooks/use-hydrated";
import { useI18n } from "@/hooks/use-i18n";
import { COUNTRIES, COUNTRY_BY_ID } from "@/lib/countries";
import { normalize } from "@/lib/game/normalize";
import { isLearned } from "@/lib/game/progress";
import { useProgress } from "@/lib/store/progress";
import { CONTINENTS, type ContinentId } from "@/lib/types";

export function FlagsEncyclopedia() {
  const { d, f, locale } = useI18n();
  const hydrated = useHydrated();
  const stats = useProgress((s) => s.countries);
  const [q, setQ] = useState("");
  const [continent, setContinent] = useState<ContinentId | "all">("all");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    const nq = normalize(q);
    return COUNTRIES.filter((c) => continent === "all" || c.continent === continent)
      .filter((c) => !nq || [...Object.values(c.names), ...c.aliases, c.capital[locale]].some((n) => normalize(n).includes(nq)))
      .sort((a, b) => a.names[locale].localeCompare(b.names[locale], locale));
  }, [q, continent, locale]);

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={d.flags.search}
            aria-label={d.flags.search}
            data-testid="flags-search"
            className="h-11 w-full rounded-xl border bg-card pl-10 pr-4 text-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          />
        </div>
        <Segmented<ContinentId | "all">
          size="sm"
          label={d.country.continent}
          value={continent}
          onChange={setContinent}
          options={[{ value: "all", label: d.flags.all }, ...CONTINENTS.map((c) => ({ value: c, label: d.categories[c] }))]}
        />
      </div>
      <p className="text-sm text-muted-foreground" data-testid="flags-count">{f(d.flags.count, { n: list.length })}</p>
      {list.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">{d.flags.empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="flags-grid">
          {list.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => setOpen(c.id)}
                className="group w-full rounded-2xl border bg-card p-2.5 text-left transition-shadow hover:shadow-md"
                data-testid={`flag-${c.id}`}
              >
                <FlagImage country={c} alt={c.names[locale]} />
                <span className="mt-2 flex items-start justify-between gap-1 px-0.5">
                  <span className="text-sm font-semibold leading-tight">{c.names[locale]}</span>
                  {hydrated && isLearned(stats[c.id]) && <CheckCircle2 className="size-4 shrink-0 text-success" aria-label={d.flags.learned} />}
                </span>
                <span className="block px-0.5 text-xs text-muted-foreground">{c.capital[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent closeLabel={d.common.close} aria-describedby={undefined}>
          <DialogTitle className="sr-only">{open ? COUNTRY_BY_ID[open].names[locale] : ""}</DialogTitle>
          {open && <CountryCard country={COUNTRY_BY_ID[open]} learned={hydrated && isLearned(stats[open])} onSelectSimilar={setOpen} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
