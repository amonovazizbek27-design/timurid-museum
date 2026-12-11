"use client";
import { AnimatePresence, motion } from "motion/react";
import { Check, Eye, PartyPopper, RotateCcw, Undo2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FlagImage } from "@/components/CountryCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/hooks/use-i18n";
import { COUNTRY_BY_ID } from "@/lib/countries";
import { shuffle } from "@/lib/game/random";
import { recordFlashcard } from "@/lib/game/progress";
import { useProgress } from "@/lib/store/progress";

/** Flip cards: see the flag, recall the country, reveal the answer and rate yourself. */
export function Flashcards({ ids, deckKey, emptyText }: { ids: string[]; deckKey: string; emptyText?: string }) {
  const { d, f, locale } = useI18n();
  const apply = useProgress((s) => s.apply);
  const [queue, setQueue] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);

  const total = useMemo(() => ids.length, [ids]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const start = () => {
    setQueue(shuffle(ids));
    setDone(0);
    setFlipped(false);
  };
  useEffect(start, [deckKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (ids.length === 0) return <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">{emptyText}</p>;

  if (queue.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center" data-testid="deck-done">
        <PartyPopper className="mx-auto size-10 text-primary" />
        <h2 className="mt-3 font-display text-xl font-bold">{d.learn.deckDone}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{d.learn.deckDoneText}</p>
        <Button className="mt-5" onClick={start}>
          <RotateCcw /> {d.learn.restart}
        </Button>
      </div>
    );
  }

  const c = COUNTRY_BY_ID[queue[0]];
  const rate = (knew: boolean) => {
    apply((p) => recordFlashcard(p, c.id, knew));
    setFlipped(false);
    setQueue((q) => (knew ? q.slice(1) : [...q.slice(1), q[0]]));
    if (knew) setDone((x) => x + 1);
  };

  return (
    <div className="mx-auto grid max-w-xl gap-4" data-testid="flashcards">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Progress value={done} max={total} className="h-1.5" label={d.learn.flashcards} />
        <span className="tabular shrink-0">{f(d.learn.cardsLeft, { n: queue.length })}</span>
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <p className="mb-3 text-center text-sm font-semibold text-muted-foreground">{d.learn.whichCountry}</p>
        <FlagImage country={c} alt={flipped ? c.names[locale] : d.learn.whichCountry} />
        <AnimatePresence mode="wait">
          {flipped ? (
            <motion.div key="back" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 text-center" data-testid="card-answer">
              <h2 className="font-display text-2xl font-extrabold">{c.names[locale]}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {c.capital[locale]} · {d.categories[c.continent]}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{c.fact[locale]}</p>
            </motion.div>
          ) : (
            <motion.div key="front" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 flex justify-center">
              <Button size="lg" onClick={() => setFlipped(true)} data-testid="show-answer">
                <Eye /> {d.learn.showAnswer}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {flipped && (
        <div className="grid grid-cols-2 gap-2">
          <Button size="lg" variant="outline" onClick={() => rate(false)} data-testid="again">
            <Undo2 /> {d.learn.again}
          </Button>
          <Button size="lg" variant="success" onClick={() => rate(true)} data-testid="knew">
            <Check /> {d.learn.knewIt}
          </Button>
        </div>
      )}
    </div>
  );
}
