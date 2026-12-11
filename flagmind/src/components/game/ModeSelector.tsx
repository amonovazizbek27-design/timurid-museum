"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Baby, Check, Gauge, GraduationCap, Globe2, Infinity as InfinityIcon, LayoutGrid, Medal, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useI18n } from "@/hooks/use-i18n";
import { useGame } from "@/lib/store/game";
import { MODES, type ModeId } from "@/lib/types";
import { cn } from "@/lib/utils";

export const MODE_ICONS: Record<ModeId, typeof Trophy> = {
  unlimited: InfinityIcon,
  classic: Trophy,
  kids: Baby,
  expert: Medal,
  speed: Gauge,
  continents: Globe2,
};

/** Header button that shows the current mode and opens the mode page. */
export function ModeButton() {
  const { d } = useI18n();
  const mode = useGame((s) => s.mode);
  const hydrated = useHydrated();
  const Icon = hydrated ? MODE_ICONS[mode] : LayoutGrid;
  return (
    <Button asChild variant="outline" size="sm" className="mr-1 h-9 gap-1.5 rounded-lg px-2.5">
      <Link href="/modes/" aria-label={`${d.header.chooseMode}: ${hydrated ? d.modes[mode].name : ""}`}>
        <Icon className="text-primary" />
        <span className="hidden max-w-28 truncate text-xs md:inline">{hydrated ? d.modes[mode].name : d.header.chooseMode}</span>
      </Link>
    </Button>
  );
}

/** Grid of all game modes. */
export function ModeSelector() {
  const { d } = useI18n();
  const router = useRouter();
  const current = useGame((s) => s.mode);
  const setMode = useGame((s) => s.setMode);
  const hydrated = useHydrated();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {MODES.map((m) => {
        const Icon = MODE_ICONS[m];
        const info = d.modes[m];
        const active = hydrated && current === m;
        return (
          <article
            key={m}
            className={cn("flex flex-col rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md", active && "border-primary ring-2 ring-primary/15")}
            data-testid={`mode-${m}`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" />
              </span>
              {active && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{d.modes.current}</span>}
            </div>
            <h2 className="mt-4 font-display text-xl font-extrabold">{info.name}</h2>
            <p className="text-sm font-semibold text-primary">{info.short}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{info.desc}</p>
            <ul className="mb-5 mt-3 grid gap-1.5 text-sm">
              {info.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {feat}
                </li>
              ))}
            </ul>
            <Button
              className="mt-auto w-full"
              variant={active ? "default" : "outline"}
              onClick={() => {
                setMode(m);
                router.push("/play/");
              }}
            >
              {d.modes.play}
            </Button>
          </article>
        );
      })}
      <article className="flex flex-col rounded-2xl border border-dashed bg-card p-5 transition-shadow hover:shadow-md" data-testid="mode-learning">
        <span className="flex size-11 items-center justify-center rounded-xl bg-success/12 text-success">
          <GraduationCap className="size-5" />
        </span>
        <h2 className="mt-4 font-display text-xl font-extrabold">{d.modes.learning.name}</h2>
        <p className="text-sm font-semibold text-success">{d.modes.learning.short}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.modes.learning.desc}</p>
        <ul className="mb-5 mt-3 grid gap-1.5 text-sm">
          {d.modes.learning.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {feat}
            </li>
          ))}
        </ul>
        <Button asChild className="mt-auto w-full" variant="outline">
          <Link href="/learn/">{d.modes.open}</Link>
        </Button>
      </article>
    </div>
  );
}
