"use client";
import { Award, BookOpen, Castle, Compass, Eye, Flag, Flame, Globe, GraduationCap, Layers, Lock, Mountain, Smile, Sun, Timer, Trophy, Waves } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/hooks/use-i18n";
import type { AchievementDef } from "@/lib/game/progress";
import type { ProgressState } from "@/lib/game/progress";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Award> = {
  flag: Flag,
  castle: Castle,
  mountain: Mountain,
  compass: Compass,
  sun: Sun,
  globe: Globe,
  waves: Waves,
  "book-open": BookOpen,
  "graduation-cap": GraduationCap,
  trophy: Trophy,
  flame: Flame,
  timer: Timer,
  eye: Eye,
  smile: Smile,
  layers: Layers,
};

export function AchievementCard({ def, progress }: { def: AchievementDef; progress: ProgressState }) {
  const { d, f, locale } = useI18n();
  const item = d.achievements.items[def.id as keyof typeof d.achievements.items];
  const [cur, goal] = def.progress(progress);
  const unlockedAt = progress.achievements[def.id];
  const Icon = ICONS[def.icon] ?? Award;
  return (
    <article
      className={cn("flex gap-4 rounded-2xl border bg-card p-4", unlockedAt ? "border-success/40" : "")}
      data-testid={`achievement-${def.id}`}
      data-unlocked={!!unlockedAt}
    >
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl",
          unlockedAt ? "bg-success/12 text-success" : "bg-muted text-muted-foreground",
        )}
      >
        {unlockedAt ? <Icon className="size-6" /> : <Lock className="size-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display font-bold">{item?.title ?? def.id}</h3>
        <p className="text-sm text-muted-foreground">{item?.desc}</p>
        <div className="mt-2 flex items-center gap-3">
          <Progress value={Math.min(cur, goal)} max={goal} className="h-1.5" indicatorClassName={unlockedAt ? "bg-success" : undefined} label={item?.title} />
          <span className="tabular shrink-0 text-xs font-semibold text-muted-foreground">{f(d.achievements.progress, { n: Math.min(cur, goal), goal })}</span>
        </div>
        {unlockedAt && (
          <p className="mt-1 text-xs font-semibold text-success">
            {d.achievements.unlocked} · {new Date(unlockedAt).toLocaleDateString(locale === "en" ? "en-GB" : locale === "ru" ? "ru-RU" : "uz-UZ")}
          </p>
        )}
      </div>
    </article>
  );
}
