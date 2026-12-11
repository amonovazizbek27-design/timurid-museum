"use client";
import { Gauge, Play, RotateCcw, Timer, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { useI18n } from "@/hooks/use-i18n";
import { SPEED_DURATIONS, type SpeedDuration } from "@/lib/game/modes";
import { useGame } from "@/lib/store/game";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";
import { CategorySelect } from "./CategorySelect";
import { DifficultySelector } from "./DifficultySelector";

export function useDurationLabel() {
  const { d, f } = useI18n();
  return (s: number) => (s < 60 ? f(d.speed.seconds, { n: s }) : f(d.speed.minutes, { n: s / 60 }));
}

export function SpeedSetup() {
  const { d, f } = useI18n();
  const label = useDurationLabel();
  const speed = useGame((s) => s.speed);
  const category = useGame((s) => s.categories.speed);
  const setCategory = useGame((s) => s.setCategory);
  const start = useGame((s) => s.startSpeed);
  const best = useProgress((s) => s.speedBest);
  const [duration, setDuration] = useState<SpeedDuration>(speed.duration);

  return (
    <section className="mx-auto max-w-xl rounded-2xl border bg-card p-6 text-center" data-testid="speed-setup">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Gauge className="size-7" />
      </span>
      <h2 className="mt-4 font-display text-2xl font-extrabold">{d.speed.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.modes.speed.desc}</p>
      <div className="mt-6 grid justify-items-center gap-4">
        <div className="grid gap-1.5">
          <span className="text-xs font-semibold text-muted-foreground">{d.speed.choose}</span>
          <Segmented<string>
            label={d.speed.choose}
            value={String(duration)}
            onChange={(v) => setDuration(Number(v) as SpeedDuration)}
            options={SPEED_DURATIONS.map((s) => ({ value: String(s), label: label(s) }))}
          />
        </div>
        <div className="flex flex-wrap items-end justify-center gap-4">
          <div className="grid gap-1.5 text-left">
            <span className="text-xs font-semibold text-muted-foreground">{d.categories.label}</span>
            <CategorySelect value={category} onChange={(c) => setCategory("speed", c)} />
          </div>
          <DifficultySelector mode="speed" />
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Trophy className="size-4 text-warning" /> {f(d.speed.best, { n: best[String(duration)] ?? 0 })}
        </p>
        <Button size="lg" className="min-w-48" onClick={() => start(duration)} data-testid="speed-start">
          <Play /> {d.speed.start}
        </Button>
      </div>
    </section>
  );
}

export function SpeedTimer() {
  const { d, n } = useI18n();
  const speed = useGame((s) => s.speed);
  const finish = useGame((s) => s.finishSpeed);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (speed.status !== "running") return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [speed.status]);

  const left = Math.max(0, (speed.endsAt ?? 0) - now);
  useEffect(() => {
    if (speed.status === "running" && left <= 0) finish();
  }, [left, speed.status, finish]);

  const secs = Math.ceil(left / 1000);
  const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const low = secs <= 10;
  return (
    <div className="rounded-2xl border bg-card p-3" data-testid="speed-timer">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className={cn("flex items-center gap-1.5 font-semibold", low && "text-danger")}>
          <Timer className="size-4" /> {d.speed.timeLeft}: <span className="tabular font-mono">{mmss}</span>
        </span>
        <span className="font-semibold">
          {d.speed.solved}: <span className="tabular" data-testid="speed-solved">{n(speed.solved)}</span>
        </span>
      </div>
      <Progress value={left} max={speed.duration * 1000} label={d.speed.timeLeft} indicatorClassName={cn("transition-none", low ? "bg-danger" : "bg-teal")} />
      <div className="mt-2 text-right">
        <Button variant="ghost" size="sm" onClick={finish}>{d.speed.abandon}</Button>
      </div>
    </div>
  );
}

export function SpeedResult() {
  const { d, f, n } = useI18n();
  const label = useDurationLabel();
  const speed = useGame((s) => s.speed);
  const start = useGame((s) => s.startSpeed);
  const reset = useGame((s) => s.resetSpeed);
  const best = useProgress((s) => s.speedBest[String(speed.duration)] ?? 0);
  return (
    <section className="mx-auto max-w-xl rounded-2xl border bg-card p-6 text-center" data-testid="speed-result" aria-live="polite">
      <p className="text-sm font-bold text-muted-foreground">{d.speed.timeUp}</p>
      <h2 className="mt-2 font-display text-3xl font-extrabold">{f(d.speed.result, { n: n(speed.solved) })}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {label(speed.duration)} · {f(d.result.earned, { n: n(speed.score) })}
      </p>
      {speed.newBest && speed.solved > 0 && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-sm font-bold text-warning"><Trophy className="size-4" /> {d.speed.newBest}</p>}
      <p className="mt-3 text-sm text-muted-foreground">{f(d.speed.best, { n: best })}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button size="lg" onClick={() => start(speed.duration)}>
          <RotateCcw /> {d.controls.playAgain}
        </Button>
        <Button size="lg" variant="outline" onClick={reset}>
          {d.speed.choose}
        </Button>
      </div>
    </section>
  );
}
