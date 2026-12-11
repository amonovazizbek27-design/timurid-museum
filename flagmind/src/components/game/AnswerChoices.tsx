"use client";
import { motion } from "motion/react";
import type { RoundState } from "@/lib/game/engine";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

/** Multiple-choice answers (Kids mode, or after the "eliminate" hint). */
export function AnswerChoices({ round, onChoose, large }: { round: RoundState; onChoose: (id: string) => void; large?: boolean }) {
  const { d, country } = useI18n();
  if (!round.options) return null;
  const visible = round.options.filter((id) => !round.eliminated.includes(id));
  return (
    <div>
      {!large && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{d.hints.options}</p>}
      {large && <p className="mb-3 text-center font-display text-lg font-bold">{d.game.chooseAnswer}</p>}
      <div className={cn("grid gap-2", large ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3")} role="group" aria-label={d.game.chooseAnswer}>
        {visible.map((id) => {
          const tried = round.guesses.includes(id);
          return (
            <motion.button
              layout
              key={id}
              type="button"
              disabled={tried || round.status !== "playing"}
              onClick={() => onChoose(id)}
              data-testid={`choice-${id}`}
              className={cn(
                "rounded-xl border bg-card px-4 text-left font-semibold transition-colors hover:border-primary hover:bg-secondary/60 disabled:cursor-not-allowed",
                large ? "py-4 text-lg" : "py-2.5 text-sm",
                tried && "border-danger/30 bg-danger/5 text-muted-foreground line-through",
              )}
            >
              {country(id)}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
