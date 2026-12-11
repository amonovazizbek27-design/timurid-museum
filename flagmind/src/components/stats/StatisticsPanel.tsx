"use client";
import Link from "next/link";
import { BarChart3, CheckCircle2, Flame, Gamepad2, GraduationCap, Medal, SkipForward, Target, Timer, Trophy, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/hooks/use-i18n";
import { COUNTRIES } from "@/lib/countries";
import { accuracy, continentProgress, frequentMistakes, learnedIds } from "@/lib/game/progress";
import { SPEED_DURATIONS } from "@/lib/game/modes";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";
import { useDurationLabel } from "@/components/game/SpeedPanels";

export function StatisticsPanel() {
  const { d, f, n, country } = useI18n();
  const p = useProgress();
  const label = useDurationLabel();
  const learned = learnedIds(p).length;
  const mistakes = frequentMistakes(p, 8);

  const tiles = [
    { icon: Gamepad2, label: d.stats.rounds, value: n(p.roundsPlayed), id: "rounds" },
    { icon: CheckCircle2, label: d.stats.correct, value: n(p.correctAnswers), id: "correct" },
    { icon: XCircle, label: d.stats.wrong, value: n(p.wrongAnswers), id: "wrong" },
    { icon: Target, label: d.stats.accuracy, value: p.correctAnswers + p.wrongAnswers === 0 ? "—" : `${Math.round(accuracy(p) * 100)}%`, id: "accuracy" },
    { icon: Trophy, label: d.stats.total, value: n(p.totalScore), id: "total" },
    { icon: Medal, label: d.stats.bestRound, value: n(p.bestRoundScore), id: "best-round" },
    { icon: Flame, label: d.stats.bestStreak, value: n(p.bestStreak), id: "best-streak" },
    { icon: SkipForward, label: d.stats.skipped, value: n(p.skipped), id: "skipped" },
  ];

  return (
    <div className="grid gap-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(({ icon: Icon, label: l, value, id }) => (
          <div key={id} className="rounded-2xl border bg-card p-4">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Icon className="size-3.5" aria-hidden="true" /> {l}
            </dt>
            <dd className="tabular mt-1.5 font-display text-2xl font-extrabold" data-testid={`stats-${id}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5" aria-labelledby="learned-title">
          <h2 id="learned-title" className="flex items-center gap-2 font-display text-lg font-bold">
            <GraduationCap className="size-5 text-primary" /> {d.stats.learned}
          </h2>
          <p className="tabular mt-2 font-display text-3xl font-extrabold" data-testid="stats-learned">
            {n(learned)} <span className="text-lg text-muted-foreground">/ {n(COUNTRIES.length)}</span>
          </p>
          <Progress value={learned} max={COUNTRIES.length} className="mt-3" label={d.stats.learned} />
          <h3 className="mt-6 text-sm font-bold">{d.stats.continents}</h3>
          <ul className="mt-3 grid gap-3">
            {continentProgress(p).map((c) => (
              <li key={c.continent}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{d.categories[c.continent]}</span>
                  <span className="tabular text-muted-foreground">
                    {c.learned}/{c.total}
                  </span>
                </div>
                <Progress value={c.learned} max={c.total} indicatorClassName="bg-teal" label={d.categories[c.continent]} />
              </li>
            ))}
          </ul>
        </section>

        <div className="grid content-start gap-6">
          <section className="rounded-2xl border bg-card p-5" aria-labelledby="mistakes-title">
            <div className="flex items-center justify-between gap-2">
              <h2 id="mistakes-title" className="flex items-center gap-2 font-display text-lg font-bold">
                <BarChart3 className="size-5 text-primary" /> {d.stats.mistakes}
              </h2>
              {mistakes.length > 0 && (
                <Button asChild size="sm" variant="secondary">
                  <Link href="/learn/?tab=review">{d.stats.practice}</Link>
                </Button>
              )}
            </div>
            {mistakes.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">{d.stats.noMistakes}</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {mistakes.map((m) => (
                  <li key={m.id} className="flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2 text-sm">
                    <span className="font-medium">{country(m.id)}</span>
                    <span className="tabular font-bold text-danger">{m.mistakes}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-5" aria-labelledby="speed-title">
            <h2 id="speed-title" className="flex items-center gap-2 font-display text-lg font-bold">
              <Timer className="size-5 text-primary" /> {d.stats.speedBest}
            </h2>
            <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
              {SPEED_DURATIONS.map((s) => (
                <div key={s} className="rounded-xl bg-muted/70 p-2">
                  <dt className="text-xs text-muted-foreground">{label(s)}</dt>
                  <dd className="tabular font-display text-xl font-extrabold">{p.speedBest[String(s)] ?? 0}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className="rounded-2xl border bg-card p-5" aria-labelledby="recent-title">
        <h2 id="recent-title" className="font-display text-lg font-bold">{d.stats.recent}</h2>
        {p.history.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{d.stats.noHistory}</p>
        ) : (
          <ul className="mt-3 divide-y">
            {p.history.slice(0, 15).map((h, i) => (
              <li key={`${h.at}-${i}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0 truncate font-medium">{country(h.countryId)}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-muted-foreground sm:inline">{d.modes[h.mode].name}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold",
                      h.status === "won" ? "bg-success/12 text-success" : h.status === "lost" ? "bg-danger/10 text-danger" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {h.status === "won" ? d.stats.statusWon : h.status === "lost" ? d.stats.statusLost : d.stats.statusSkipped}
                  </span>
                  <span className="tabular w-16 text-right font-bold">{h.status === "won" ? f(d.result.earned, { n: n(h.points) }) : "—"}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
