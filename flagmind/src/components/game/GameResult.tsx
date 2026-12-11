"use client";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, Globe2, Landmark, Layers, Lightbulb, MapPin, Pause, RotateCcw, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { COUNTRY_BY_ID, identicalTo, similarTo } from "@/lib/countries";
import { MODE_CONFIG } from "@/lib/game/modes";
import { usedAnyHint, type RoundState } from "@/lib/game/engine";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

export interface GameResultProps {
  round: RoundState;
  onNext: () => void;
  onBonus: (id: string) => void;
  /** Seconds until the next flag loads automatically (null = no auto-advance). */
  countdown: number | null;
  countdownTotal: number;
  onStay: () => void;
}

export function GameResult({ round, onNext, onBonus, countdown, countdownTotal, onStay }: GameResultProps) {
  const { d, f, n, locale, country, capital } = useI18n();
  const c = COUNTRY_BY_ID[round.countryId];
  const won = round.status === "won";
  const kids = round.mode === "kids";
  const cfg = MODE_CONFIG[round.mode];
  const similar = [...new Set([...identicalTo(c.id), ...similarTo(c.id)])].slice(0, 4);
  const expertBonus = won && cfg.efficiencyBonus > 1 && round.fragments.length <= cfg.bonusFragments && !usedAnyHint(round) && round.wrong === 0;

  const title = won ? (kids ? d.result.correctKids : d.result.correct) : round.status === "lost" ? f(d.result.lost, { country: c.names[locale] }) : f(d.result.skipped, { country: c.names[locale] });

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-live="polite"
      data-testid="game-result"
      data-status={round.status}
      className="rounded-2xl border bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={cn("flex items-center gap-1.5 text-sm font-bold", won ? "text-success" : "text-muted-foreground")}>
            {won ? <CheckCircle2 className="size-4" /> : <RotateCcw className="size-4" />} {title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl" data-testid="result-country">{c.names[locale]}</h2>
          {!won && <p className="mt-1 text-sm text-muted-foreground">{d.result.calmWrong}</p>}
        </div>
        {won && (
          <div className="rounded-xl bg-success/10 px-3 py-2 text-right dark:bg-success/20">
            <p className="tabular font-display text-2xl font-extrabold text-success" data-testid="result-points">{f(d.result.earned, { n: n(round.points) })}</p>
            {expertBonus && <p className="text-xs font-semibold text-success">{d.result.expertBonus}</p>}
          </div>
        )}
      </div>

      {round.acceptedAs && <p className="mt-3 rounded-xl bg-secondary px-3 py-2 text-sm">{f(d.result.acceptedIdentical, { guess: country(round.acceptedAs) })}</p>}

      <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { icon: Landmark, label: d.result.capital, value: c.capital[locale] },
          { icon: Globe2, label: d.result.continent, value: d.categories[c.continent] },
          { icon: Layers, label: d.result.fragmentsUsed, value: n(round.fragments.length) },
          { icon: Target, label: d.result.attempts, value: n(round.guesses.length) },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl bg-muted/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon className="size-3.5" aria-hidden="true" /> {label}
            </dt>
            <dd className="mt-0.5 text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex gap-3 rounded-xl border border-dashed p-3">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <div className="text-sm leading-relaxed">
          <p className="font-semibold">{d.result.fact}</p>
          <p className="text-muted-foreground">{c.fact[locale]}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" /> {d.regions[c.region]}
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{d.result.similar}:</span> {similar.map((id) => country(id)).join(", ")}
        </p>
      )}

      {round.bonus && (
        <div className="mt-4 rounded-xl bg-secondary/70 p-4" data-testid="bonus">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <Sparkles className="size-4 text-primary" /> {d.result.bonusTitle}
          </p>
          <p className="mt-1 text-sm">{f(d.result.bonusQuestion, { country: c.names[locale] })}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {round.bonus.options.map((id) => {
              const answered = round.bonus?.answer;
              const isRight = id === c.id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!!answered}
                  onClick={() => onBonus(id)}
                  className={cn(
                    "rounded-xl border bg-card px-3 py-2 text-left text-sm font-semibold transition-colors hover:border-primary disabled:cursor-default",
                    answered && isRight && "border-success bg-success/10 text-success",
                    answered === id && !isRight && "border-danger/40 bg-danger/10 text-danger",
                  )}
                >
                  {capital(id)}
                </button>
              );
            })}
          </div>
          {round.bonus.answer && (
            <p className="mt-2 text-sm font-semibold" role="status">
              {round.bonus.correct ? f(d.result.bonusCorrect, { n: round.bonus.points }) : f(d.result.bonusWrong, { capital: c.capital[locale] })}
            </p>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={onNext} autoFocus data-testid="next-flag" className="flex-1 sm:flex-none">
          {d.controls.next} <ArrowRight />
        </Button>
        {countdown !== null && (
          <div className="flex min-w-48 flex-1 items-center gap-3">
            <div className="flex-1">
              <p className="mb-1 text-xs text-muted-foreground" aria-live="off">{f(d.result.autoNext, { n: countdown })}</p>
              <Progress value={countdownTotal - countdown} max={countdownTotal} className="h-1.5" />
            </div>
            <Button variant="ghost" size="sm" onClick={onStay}>
              <Pause /> {d.result.stay}
            </Button>
          </div>
        )}
      </div>
    </motion.section>
  );
}
