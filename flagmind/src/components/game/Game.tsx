"use client";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Info, Layers, Sparkles, Target, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useI18n } from "@/hooks/use-i18n";
import { COUNTRY_BY_ID } from "@/lib/countries";
import { potentialPoints } from "@/lib/game/engine";
import { MODE_CONFIG } from "@/lib/game/modes";
import { sfx } from "@/lib/sound";
import { useGame } from "@/lib/store/game";
import { useSettings } from "@/lib/store/settings";
import type { HintId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AnswerChoices } from "./AnswerChoices";
import { CategorySelect } from "./CategorySelect";
import { CountrySearch } from "./CountrySearch";
import { DifficultySelector } from "./DifficultySelector";
import { GameBoard } from "./GameBoard";
import { GameControls } from "./GameControls";
import { GameResult } from "./GameResult";
import { HintChips } from "./HintChips";
import { HintPanel } from "./HintPanel";
import { MODE_ICONS } from "./ModeSelector";
import { ScorePanel } from "./ScorePanel";
import { SpeedResult, SpeedSetup, SpeedTimer } from "./SpeedPanels";

type Feedback = { tone: "info" | "error" | "success"; text: string; id: number } | null;

const AUTO_NEXT_SECONDS = 5;

export function Game() {
  const hydrated = useHydrated();
  if (!hydrated) return <GameSkeleton />;
  return <GameInner />;
}

function GameSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]" aria-busy="true">
      <div className="grid gap-4">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-cover-pattern" />
        <div className="h-12 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="hidden h-64 animate-pulse rounded-2xl bg-muted lg:block" />
    </div>
  );
}

function GameInner() {
  const { d, f, n, country } = useI18n();
  const mode = useGame((s) => s.mode);
  const session = useGame((s) => s.sessions[s.mode]);
  const category = useGame((s) => s.categories[s.mode]);
  const speed = useGame((s) => s.speed);
  const actions = useGame.getState;
  const autoNextSetting = useSettings((s) => s.autoNext);
  const round = session.round;
  const cfg = MODE_CONFIG[mode];

  const [feedback, setFeedback] = useState<Feedback>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [stayed, setStayed] = useState(false);
  const feedbackId = useRef(0);

  const say = useCallback((tone: NonNullable<Feedback>["tone"], text: string) => {
    feedbackId.current += 1;
    setFeedback({ tone, text, id: feedbackId.current });
  }, []);

  // Make sure there is always a flag to play (except in Speed mode before the start).
  useEffect(() => {
    if (mode !== "speed") actions().ensureRound(mode);
  }, [mode, actions]);

  // Clear messages when a new round starts.
  useEffect(() => {
    setFeedback(null);
    setStayed(false);
    setCountdown(null);
  }, [round?.id]);

  const next = useCallback(() => {
    setCountdown(null);
    actions().nextRound();
  }, [actions]);

  // Automatic next flag: Unlimited / Continents after a correct answer, Speed after every round.
  const finished = !!round && round.status !== "playing";
  useEffect(() => {
    if (!round || !finished) return;
    if (mode === "speed") {
      if (speed.status !== "running") return;
      const id = window.setTimeout(() => actions().nextRound("speed"), round.status === "won" ? 650 : 900);
      return () => window.clearTimeout(id);
    }
    const auto = cfg.autoNext && autoNextSetting && round.status === "won" && !stayed && !round.bonus;
    if (!auto) return;
    setCountdown(AUTO_NEXT_SECONDS);
    const id = window.setInterval(() => {
      setCountdown((c) => {
        if (c === null) return null;
        if (c <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => actions().nextRound(), 0);
          return null;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, round?.id, round?.status, mode, cfg.autoNext, autoNextSetting, stayed, speed.status, actions]); // eslint-disable-line react-hooks/exhaustive-deps

  const onReveal = useCallback(
    (p: { x: number; y: number }) => {
      const res = actions().reveal(p);
      if (res === "revealed") sfx.reveal();
      return res;
    },
    [actions],
  );

  const onGuess = useCallback(
    (id: string) => {
      const res = actions().guess(id);
      const name = country(id);
      switch (res) {
        case "correct":
          sfx.correct();
          say("success", d.game.correctToast);
          break;
        case "wrong":
          sfx.wrong();
          say("error", f(mode === "kids" ? d.game.wrongKids : d.game.wrong, { country: name }));
          break;
        case "lost":
          sfx.wrong();
          setFeedback(null);
          break;
        case "duplicate":
          say("info", f(d.game.duplicate, { country: name }));
          break;
        default:
          break;
      }
    },
    [actions, country, d, f, mode, say],
  );

  const onHint = useCallback(
    (h: HintId) => {
      const res = actions().hint(h);
      if (!res.ok) {
        if (res.reason !== "finished") say("info", d.hints[res.reason]);
        return;
      }
      sfx.hint();
      if (h === "fullFlag" && !cfg.hintsCost) say("info", d.hints.fullFlagNote);
    },
    [actions, cfg.hintsCost, d, say],
  );

  // ----- Speed mode screens
  if (mode === "speed" && speed.status === "setup") return <SpeedSetup />;
  if (mode === "speed" && speed.status === "finished") return <SpeedResult />;
  if (!round) return <GameSkeleton />;

  const c = COUNTRY_BY_ID[round.countryId];
  const playing = round.status === "playing";
  const ModeIcon = MODE_ICONS[mode];
  const points = playing ? potentialPoints(round) : round.points;
  const revealAll = !playing || (round.hints.fullFlag ?? 0) > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid min-w-0 content-start gap-4">
        {/* Title row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <ModeIcon className="size-3.5" /> {d.modes[mode].name}
            </p>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{d.game.title}</h1>
          </div>
          {cfg.categorySelectable && mode !== "speed" && (
            <CategorySelect value={category} onChange={(cat) => actions().setCategory(mode, cat)} />
          )}
        </div>

        {mode === "speed" && <SpeedTimer />}

        {/* Status bar */}
        <dl className="grid grid-cols-4 gap-1 rounded-2xl border bg-card p-1.5 text-center sm:gap-2 sm:p-2" data-testid="status-bar">
          <div className="rounded-xl px-1 py-1.5 sm:px-2">
            <dt className="truncate text-[10px] font-semibold uppercase text-muted-foreground sm:text-[11px] sm:tracking-wide">{d.game.levelLabel}</dt>
            <dd className="tabular font-display text-lg font-extrabold" data-testid="level">{n(round.level)}</dd>
          </div>
          <div className="rounded-xl bg-secondary/60 px-1 py-1.5 sm:px-2">
            <dt className="truncate text-[10px] font-semibold uppercase text-muted-foreground sm:text-[11px] sm:tracking-wide">{d.game.points}</dt>
            <dd className="tabular font-display text-lg font-extrabold text-primary" data-testid="points">{n(points)}</dd>
          </div>
          <div className="rounded-xl px-1 py-1.5 sm:px-2">
            <dt className="flex items-center justify-center gap-1 truncate text-[10px] font-semibold uppercase text-muted-foreground sm:text-[11px] sm:tracking-wide">
              <Layers className="hidden size-3 sm:block" aria-hidden="true" /> {d.game.fragments}
            </dt>
            <dd className="tabular font-display text-lg font-extrabold" data-testid="fragment-count">{n(round.fragments.length)}</dd>
          </div>
          <div className="rounded-xl px-1 py-1.5 sm:px-2">
            <dt className="flex items-center justify-center gap-1 truncate text-[10px] font-semibold uppercase text-muted-foreground sm:text-[11px] sm:tracking-wide">
              <Target className="hidden size-3 sm:block" aria-hidden="true" /> {d.game.attempts}
            </dt>
            <dd className="tabular font-display text-lg font-extrabold" data-testid="attempts">
              {n(round.wrong)}
              {cfg.maxWrong !== null && <span className="text-sm font-semibold text-muted-foreground">/{cfg.maxWrong}</span>}
            </dd>
          </div>
        </dl>

        <GameBoard
          flag={c.flag}
          fragments={round.fragments}
          revealAll={revealAll}
          interactive={playing}
          onReveal={onReveal}
          label={d.game.boardLabel}
          emptyHint={d.game.boardEmpty}
          insideHint={d.game.insideAlready}
          loadingText={d.game.loading}
          roundKey={round.id}
        />

        {/* Feedback line */}
        <div aria-live="polite" className="min-h-6" data-testid="feedback">
          <AnimatePresence mode="wait">
            {feedback && playing && (
              <motion.p
                key={feedback.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium",
                  feedback.tone === "error" && "text-danger",
                  feedback.tone === "success" && "text-success",
                  feedback.tone === "info" && "text-muted-foreground",
                )}
              >
                {feedback.tone === "error" ? <XCircle className="size-4 shrink-0" /> : feedback.tone === "success" ? <CheckCircle2 className="size-4 shrink-0" /> : <Info className="size-4 shrink-0" />}
                {feedback.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {playing ? (
          <div className="grid gap-3">
            <HintChips round={round} />
            {cfg.input === "choices" ? (
              <AnswerChoices round={round} onChoose={onGuess} large />
            ) : (
              <>
                <CountrySearch
                  onSubmit={onGuess}
                  tried={round.guesses}
                  onMessage={(t) => say("info", t)}
                  autoFocus={mode === "speed"}
                  resetKey={round.id}
                />
                {round.options && <AnswerChoices round={round} onChoose={onGuess} />}
              </>
            )}
            {mode === "expert" && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" /> {d.modes.expert.features[3]}
              </p>
            )}
          </div>
        ) : mode === "speed" ? (
          <p className={cn("text-center font-semibold", round.status === "won" ? "text-success" : "text-muted-foreground")} aria-live="polite">
            {round.status === "won" ? `${d.result.correct} ${country(c.id)}` : f(d.result.skipped, { country: country(c.id) })}
          </p>
        ) : (
          <GameResult
            round={round}
            onNext={next}
            onBonus={(id) => actions().answerBonus(id)}
            countdown={countdown}
            countdownTotal={AUTO_NEXT_SECONDS}
            onStay={() => {
              setStayed(true);
              setCountdown(null);
            }}
          />
        )}

        {playing && <GameControls playing={playing} onSkip={() => actions().skip()} onNext={next} />}
      </div>

      <aside className="grid content-start gap-4">
        {playing && <HintPanel round={round} onHint={onHint} />}
        <ScorePanel />
        {mode !== "speed" && (
          <div className="rounded-2xl border bg-card p-4">
            <DifficultySelector mode={mode} onChange={() => actions().refreshRadius()} />
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{d.game.keyboardHint}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
