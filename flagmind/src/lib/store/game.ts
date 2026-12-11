"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { countriesInCategory, easyCountries } from "@/lib/countries";
import { drawFromDeck } from "@/lib/game/deck";
import {
  answerBonus,
  applyHint,
  createRound,
  revealAt,
  skipRound,
  submitGuess,
  type GuessResult,
  type HintResult,
  type RevealResult,
  type RoundState,
} from "@/lib/game/engine";
import { fragmentRadius, MODE_CONFIG, type SpeedDuration } from "@/lib/game/modes";
import { recordBonus, recordRound, recordSpeedRun, recordWrongGuess } from "@/lib/game/progress";
import type { CategoryId, HintId, ModeId } from "@/lib/types";
import { MODES } from "@/lib/types";
import { progressSnapshot, useProgress } from "./progress";
import { useSettings } from "./settings";

export interface ModeSession {
  round: RoundState | null;
  /** Number of the current level (increments with every new flag, never limited). */
  level: number;
  score: number;
  solved: number;
}

export interface SpeedSession {
  status: "setup" | "running" | "finished";
  duration: SpeedDuration;
  endsAt: number | null;
  solved: number;
  score: number;
  newBest: boolean;
}

export interface GameData {
  mode: ModeId;
  categories: Record<ModeId, CategoryId>;
  sessions: Record<ModeId, ModeSession>;
  /** Remaining cards of each category cycle (no repeats until a cycle ends). */
  decks: Record<string, string[]>;
  lastDrawn: Record<string, string>;
  speed: SpeedSession;
}

interface GameActions {
  setMode: (mode: ModeId) => void;
  setCategory: (mode: ModeId, category: CategoryId) => void;
  /** Makes sure the given mode has a round to play (used on page load). */
  ensureRound: (mode: ModeId) => void;
  nextRound: (mode?: ModeId) => RoundState;
  reveal: (point: { x: number; y: number }) => RevealResult;
  hint: (hint: HintId) => HintResult;
  guess: (countryId: string) => GuessResult;
  skip: () => void;
  answerBonus: (countryId: string) => void;
  /** Applies a new fragment size to the current round if nothing has been opened yet. */
  refreshRadius: () => void;
  startSpeed: (duration: SpeedDuration) => void;
  finishSpeed: () => void;
  resetSpeed: () => void;
  resetAll: () => void;
  replace: (data: Partial<GameData>) => void;
}

const emptySession = (): ModeSession => ({ round: null, level: 0, score: 0, solved: 0 });

export function initialGameData(): GameData {
  return {
    mode: "unlimited",
    categories: Object.fromEntries(MODES.map((m) => [m, "world"])) as Record<ModeId, CategoryId>,
    sessions: Object.fromEntries(MODES.map((m) => [m, emptySession()])) as Record<ModeId, ModeSession>,
    decks: {},
    lastDrawn: {},
    speed: { status: "setup", duration: 60, endsAt: null, solved: 0, score: 0, newBest: false },
  };
}

function poolFor(mode: ModeId, category: CategoryId): { key: string; ids: string[] } {
  if (MODE_CONFIG[mode].pool === "easy") return { key: "easy", ids: easyCountries().map((c) => c.id) };
  const cat = mode === "continents" && category === "world" ? "world" : category;
  return { key: `cat:${cat}`, ids: countriesInCategory(cat).map((c) => c.id) };
}

export const useGame = create<GameData & GameActions>()(
  persist(
    (set, get) => {
      const current = () => {
        const s = get();
        return { s, session: s.sessions[s.mode], round: s.sessions[s.mode].round };
      };
      const putRound = (mode: ModeId, round: RoundState, extra: Partial<ModeSession> = {}) =>
        set((s) => ({ sessions: { ...s.sessions, [mode]: { ...s.sessions[mode], round, ...extra } } }));

      /** Book-keeping when a round ends: statistics, session score, speed counters. */
      const finishRound = (round: RoundState) => {
        useProgress.getState().apply((p) => recordRound(p, round));
        const s = get();
        const session = s.sessions[round.mode];
        const won = round.status === "won";
        set({
          sessions: {
            ...s.sessions,
            [round.mode]: {
              ...session,
              round,
              score: session.score + (won ? round.points : 0),
              solved: session.solved + (won ? 1 : 0),
            },
          },
        });
        if (round.mode === "speed" && s.speed.status === "running" && won) {
          set({ speed: { ...s.speed, solved: s.speed.solved + 1, score: s.speed.score + round.points } });
        }
      };

      return {
        ...initialGameData(),

        setMode: (mode) => {
          set({ mode });
          if (mode !== "speed") get().ensureRound(mode);
        },

        setCategory: (mode, category) => {
          const s = get();
          if (s.categories[mode] === category) return;
          set({ categories: { ...s.categories, [mode]: category } });
          const round = s.sessions[mode].round;
          // Start a fresh flag from the new region. An untouched or finished round is simply replaced.
          if (mode !== "speed" || s.speed.status === "running") {
            if (round && round.status === "playing" && (round.fragments.length > 0 || round.guesses.length > 0)) {
              finishRound(skipRound(round));
            }
            get().nextRound(mode);
          }
        },

        ensureRound: (mode) => {
          const s = get();
          if (!s.sessions[mode].round) get().nextRound(mode);
        },

        nextRound: (modeArg) => {
          const s = get();
          const mode = modeArg ?? s.mode;
          const category = MODE_CONFIG[mode].categorySelectable ? s.categories[mode] : "world";
          const { key, ids } = poolFor(mode, category);
          const drawn = drawFromDeck(s.decks[key], ids, s.lastDrawn[key] ?? null);
          const session = s.sessions[mode];
          const radius = fragmentRadius(mode, useSettings.getState().fragmentSize);
          const round = createRound({
            mode,
            category,
            countryId: drawn.id,
            level: session.level + 1,
            radius,
            optionPool: MODE_CONFIG[mode].pool === "easy" ? easyCountries().map((c) => c.id) : undefined,
          });
          set({
            decks: { ...s.decks, [key]: drawn.deck },
            lastDrawn: { ...s.lastDrawn, [key]: drawn.id },
            sessions: { ...s.sessions, [mode]: { ...session, round, level: session.level + 1 } },
          });
          return round;
        },

        reveal: (point) => {
          const { s, round } = current();
          if (!round) return "ignored";
          const res = revealAt(round, point);
          if (res.result === "revealed") putRound(s.mode, res.round);
          return res.result;
        },

        hint: (hint) => {
          const { s, round } = current();
          if (!round) return { ok: false, reason: "finished" };
          const res = applyHint(round, hint);
          if (res.result.ok) putRound(s.mode, res.round);
          return res.result;
        },

        guess: (countryId) => {
          const { s, round } = current();
          if (!round) return "ignored";
          if (s.mode === "speed" && (s.speed.status !== "running" || (s.speed.endsAt ?? 0) < Date.now())) return "ignored";
          const res = submitGuess(round, countryId);
          if (res.result === "wrong" || res.result === "lost") {
            useProgress.getState().apply((p) => recordWrongGuess(p, round.countryId));
          }
          if (res.result === "correct" || res.result === "lost") finishRound(res.round);
          else if (res.result === "wrong") putRound(s.mode, res.round);
          return res.result;
        },

        skip: () => {
          const { round } = current();
          if (!round || round.status !== "playing") return;
          finishRound(skipRound(round));
        },

        answerBonus: (countryId) => {
          const { s, round } = current();
          if (!round?.bonus || round.bonus.answer) return;
          const updated = answerBonus(round, countryId);
          const gained = updated.points - round.points;
          if (gained > 0) {
            useProgress.getState().apply((p) => recordBonus(p, gained));
          }
          const session = s.sessions[s.mode];
          putRound(s.mode, updated, { score: session.score + gained });
        },

        refreshRadius: () => {
          const { s, round } = current();
          if (!round || round.status !== "playing" || round.fragments.length > 0) return;
          putRound(s.mode, { ...round, radius: fragmentRadius(s.mode, useSettings.getState().fragmentSize) });
        },

        startSpeed: (duration) => {
          set((s) => ({
            mode: "speed",
            speed: { status: "running", duration, endsAt: Date.now() + duration * 1000, solved: 0, score: 0, newBest: false },
            sessions: { ...s.sessions, speed: { ...emptySession() } },
          }));
          get().nextRound("speed");
        },

        finishSpeed: () => {
          const s = get();
          if (s.speed.status !== "running") return;
          const before = progressSnapshot().speedBest[String(s.speed.duration)] ?? 0;
          const solved = s.speed.solved;
          useProgress.getState().apply((p) => recordSpeedRun(p, s.speed.duration, solved));
          set({
            speed: { ...s.speed, status: "finished", endsAt: null, newBest: solved > before },
            // the unfinished flag is discarded, it does not count as a mistake
            sessions: { ...s.sessions, speed: { ...s.sessions.speed, round: null } },
          });
        },

        resetSpeed: () => set((s) => ({ speed: { ...s.speed, status: "setup", endsAt: null, solved: 0, score: 0, newBest: false } })),

        resetAll: () => set(initialGameData()),

        replace: (data) => set({ ...initialGameData(), ...data }),
      };
    },
    {
      name: "flagmind-game",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        mode: s.mode,
        categories: s.categories,
        sessions: s.sessions,
        decks: s.decks,
        lastDrawn: s.lastDrawn,
        speed: s.speed,
      }),
      merge: (persisted, currentState) => {
        const p = (persisted ?? {}) as Partial<GameData>;
        const base = initialGameData();
        return {
          ...currentState,
          ...base,
          ...p,
          categories: { ...base.categories, ...(p.categories ?? {}) },
          sessions: { ...base.sessions, ...(p.sessions ?? {}) },
          speed: { ...base.speed, ...(p.speed ?? {}) },
        };
      },
    },
  ),
);

export function gameSnapshot(): GameData {
  const s = useGame.getState();
  return { mode: s.mode, categories: s.categories, sessions: s.sessions, decks: s.decks, lastDrawn: s.lastDrawn, speed: s.speed };
}
