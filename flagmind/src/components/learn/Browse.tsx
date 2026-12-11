"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { CountryCard } from "@/components/CountryCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { COUNTRY_BY_ID } from "@/lib/countries";
import { isLearned } from "@/lib/game/progress";
import { useProgress } from "@/lib/store/progress";

/** Learning mode: one country at a time with full information. */
export function Browse({ ids }: { ids: string[] }) {
  const { d, f, locale } = useI18n();
  const stats = useProgress((s) => s.countries);
  const [i, setI] = useState(0);
  const sorted = [...ids].sort((a, b) => COUNTRY_BY_ID[a].names[locale].localeCompare(COUNTRY_BY_ID[b].names[locale], locale));
  useEffect(() => setI(0), [ids.length]);
  const id = sorted[Math.min(i, sorted.length - 1)];
  if (!id) return null;
  const go = (delta: number) => setI((x) => (x + delta + sorted.length) % sorted.length);
  return (
    <div className="mx-auto grid max-w-xl gap-4" data-testid="browse">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => go(-1)} aria-label={d.learn.prev}>
          <ChevronLeft /> <span className="hidden sm:inline">{d.learn.prev}</span>
        </Button>
        <span className="tabular text-sm text-muted-foreground">{f(d.learn.of, { n: i + 1, total: sorted.length })}</span>
        <Button variant="outline" onClick={() => go(1)} aria-label={d.learn.next} data-testid="browse-next">
          <span className="hidden sm:inline">{d.learn.next}</span> <ChevronRight />
        </Button>
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <CountryCard country={COUNTRY_BY_ID[id]} learned={isLearned(stats[id])} onSelectSimilar={(sid) => {
          const idx = sorted.indexOf(sid);
          if (idx >= 0) setI(idx);
        }} />
      </div>
    </div>
  );
}
