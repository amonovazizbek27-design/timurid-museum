"use client";
import { useI18n } from "@/hooks/use-i18n";
import { ACHIEVEMENTS } from "@/lib/game/progress";
import { progressSnapshot, useProgress } from "@/lib/store/progress";
import { AchievementCard } from "./AchievementCard";

export function AchievementsGrid() {
  const { d } = useI18n();
  useProgress((s) => s.achievements); // re-render on change
  useProgress((s) => s.roundsPlayed);
  const p = progressSnapshot();
  const unlocked = ACHIEVEMENTS.filter((a) => p.achievements[a.id]).length;
  return (
    <div className="grid gap-4">
      <p className="text-sm font-semibold text-muted-foreground">
        {d.achievements.unlocked}: <span className="tabular text-foreground" data-testid="achievements-count">{unlocked}</span> / {ACHIEVEMENTS.length}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {ACHIEVEMENTS.map((a) => (
          <AchievementCard key={a.id} def={a} progress={p} />
        ))}
      </div>
    </div>
  );
}
