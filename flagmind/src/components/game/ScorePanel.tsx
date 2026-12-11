"use client";
import { Flame, Medal, Target, Trophy } from "lucide-react";
import { accuracy } from "@/lib/game/progress";
import { useProgress } from "@/lib/store/progress";
import { useI18n } from "@/hooks/use-i18n";

/** Personal progress shown next to the game board. */
export function ScorePanel() {
  const { d, n } = useI18n();
  const p = useProgress();
  const items = [
    { icon: Trophy, label: d.score.guessed, value: n(p.roundsWon), testid: "stat-guessed" },
    { icon: Flame, label: d.score.streak, value: n(p.currentStreak), testid: "stat-streak" },
    { icon: Medal, label: d.score.best, value: n(p.bestStreak), testid: "stat-best" },
    { icon: Target, label: d.score.accuracy, value: p.correctAnswers + p.wrongAnswers === 0 ? "—" : `${Math.round(accuracy(p) * 100)}%`, testid: "stat-accuracy" },
  ];
  return (
    <section aria-labelledby="score-title" className="rounded-2xl border bg-card p-4">
      <h2 id="score-title" className="mb-3 text-sm font-bold">{d.score.title}</h2>
      <dl className="grid grid-cols-2 gap-2">
        {items.map(({ icon: Icon, label, value, testid }) => (
          <div key={label} className="rounded-xl bg-muted/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon className="size-3.5" aria-hidden="true" /> {label}
            </dt>
            <dd className="tabular mt-1 font-display text-xl font-extrabold" data-testid={testid}>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2.5 text-sm">
        <span className="text-muted-foreground">{d.score.record}</span>
        <span className="tabular font-bold">{n(p.bestRoundScore)}</span>
      </div>
    </section>
  );
}
