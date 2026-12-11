"use client";
import { CaseSensitive, CircleDot, Flag, Globe2, Landmark, ListFilter, Lightbulb, ZoomIn } from "lucide-react";
import { HINT_FACTOR, ONE_SHOT_HINTS, type RoundState } from "@/lib/game/engine";
import { MODE_CONFIG } from "@/lib/game/modes";
import { useI18n } from "@/hooks/use-i18n";
import type { HintId } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<HintId, typeof Flag> = {
  fragment: CircleDot,
  enlarge: ZoomIn,
  continent: Globe2,
  firstLetter: CaseSensitive,
  capital: Landmark,
  eliminate: ListFilter,
  fullFlag: Flag,
};

export function HintPanel({ round, onHint }: { round: RoundState; onHint: (h: HintId) => void }) {
  const { d, f } = useI18n();
  const cfg = MODE_CONFIG[round.mode];
  const playing = round.status === "playing";

  const costLabel = (h: HintId) => {
    if (!cfg.hintsCost) return d.hints.free;
    const factor = h === "fragment" ? cfg.fragmentFactor : HINT_FACTOR[h];
    return f(d.hints.cost, { n: Math.round((1 - factor) * 100) });
  };

  return (
    <section aria-labelledby="hints-title" className="rounded-2xl border bg-card p-4">
      <h2 id="hints-title" className="mb-3 flex items-center gap-2 text-sm font-bold">
        <Lightbulb className="size-4 text-warning" /> {d.hints.title}
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-2">
        {cfg.hints.map((h) => {
          const Icon = ICONS[h];
          const used = (round.hints[h] ?? 0) > 0;
          const oneShotUsed = used && ONE_SHOT_HINTS.includes(h);
          return (
            <button
              key={h}
              type="button"
              disabled={!playing || oneShotUsed}
              onClick={() => onHint(h)}
              title={d.hints[`${h}Desc` as const]}
              data-testid={`hint-${h}`}
              className={cn(
                "group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors",
                "hover:border-primary/40 hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
              )}
            >
              <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-tight">{d.hints[h]}</span>
                <span className="block text-[11px] font-medium text-muted-foreground">{oneShotUsed ? d.hints.used : costLabel(h)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
