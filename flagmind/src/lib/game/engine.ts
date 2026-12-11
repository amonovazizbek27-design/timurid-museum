/**
 * Pure game engine. Every function takes a round and returns a new round, so the logic
 * is easy to test and can later run on a server without changes.
 */
import { COUNTRY_BY_ID, isAcceptedAnswer, similarTo } from "@/lib/countries";
import type { CategoryId, Fragment, HintId, ModeId, RoundStatus } from "@/lib/types";
import { MODE_CONFIG } from "./modes";
import { defaultRng, shuffle, uid, type Rng } from "./random";
import { isInsideAny, MAX_RADIUS, pickHintPoint } from "./reveal";

export interface RoundFragment extends Fragment {
  /** "hint" fragments are never charged in modes where hints are free. */
  src: "click" | "hint";
}

export interface BonusChallenge {
  /** Country ids whose capitals are offered as answers. */
  options: string[];
  answer?: string;
  correct?: boolean;
  points: number;
}

export interface RoundState {
  id: string;
  level: number;
  mode: ModeId;
  category: CategoryId;
  countryId: string;
  radius: number;
  fragments: RoundFragment[];
  /** Ids of countries guessed in this round, in order (including the final correct one). */
  guesses: string[];
  wrong: number;
  hints: Partial<Record<HintId, number>>;
  /** Multiple-choice options (Kids mode, or after the "eliminate" hint). */
  options: string[] | null;
  /** Options already removed by the eliminate hint. */
  eliminated: string[];
  status: RoundStatus;
  /** Final points when finished; 0 while playing (use potentialPoints()). */
  points: number;
  /** Set when the player named a country whose flag is identical to the target. */
  acceptedAs?: string;
  bonus?: BonusChallenge;
  startedAt: number;
  endedAt?: number;
}

/** Point reduction applied by each hint in modes where hints cost points. */
export const HINT_FACTOR: Record<HintId, number> = {
  fragment: 1, // charged as a regular fragment instead
  enlarge: 0.9,
  continent: 0.85,
  firstLetter: 0.75,
  capital: 0.7,
  eliminate: 0.8,
  fullFlag: 0.2,
};

export const ONE_SHOT_HINTS: HintId[] = ["continent", "firstLetter", "capital", "fullFlag"];
export const BONUS_POINTS = 300;
export const ENLARGE_FACTOR = 1.5;

export function createRound(params: {
  mode: ModeId;
  category: CategoryId;
  countryId: string;
  level: number;
  radius: number;
  optionPool?: readonly string[];
  rng?: Rng;
  now?: number;
}): RoundState {
  const rng = params.rng ?? defaultRng;
  const cfg = MODE_CONFIG[params.mode];
  return {
    id: uid(rng),
    level: params.level,
    mode: params.mode,
    category: params.category,
    countryId: params.countryId,
    radius: params.radius,
    fragments: [],
    guesses: [],
    wrong: 0,
    hints: {},
    options:
      cfg.input === "choices" ? buildOptions(params.countryId, 4, params.optionPool ?? Object.keys(COUNTRY_BY_ID), rng) : null,
    eliminated: [],
    status: "playing",
    points: 0,
    startedAt: params.now ?? Date.now(),
  };
}

/** Builds answer options: the target plus look-alike / same-continent distractors. */
export function buildOptions(target: string, count: number, pool: readonly string[], rng: Rng = defaultRng): string[] {
  const t = COUNTRY_BY_ID[target];
  const poolSet = new Set(pool.filter((id) => id !== target));
  const picked: string[] = [];
  const take = (ids: string[]) => {
    for (const id of shuffle(ids, rng)) {
      if (picked.length >= count - 1) return;
      if (!picked.includes(id) && id !== target) picked.push(id);
    }
  };
  take(similarTo(target).filter((id) => poolSet.has(id)).slice(0, Math.ceil((count - 1) / 2)));
  take([...poolSet].filter((id) => COUNTRY_BY_ID[id]?.continent === t?.continent));
  take([...poolSet]);
  if (picked.length < count - 1) take(Object.keys(COUNTRY_BY_ID).filter((id) => id !== target));
  return shuffle([target, ...picked], rng);
}

export function paidFragments(round: RoundState): number {
  const cfg = MODE_CONFIG[round.mode];
  const charged = round.fragments.filter((f) => f.src === "click" || cfg.hintsCost).length;
  return Math.max(0, charged - cfg.freeFragments);
}

function hintMultiplier(round: RoundState): number {
  const cfg = MODE_CONFIG[round.mode];
  if (!cfg.hintsCost) return 1;
  let m = 1;
  for (const [hint, uses] of Object.entries(round.hints) as [HintId, number][]) {
    m *= Math.pow(HINT_FACTOR[hint], uses);
  }
  return m;
}

export function usedAnyHint(round: RoundState): boolean {
  return Object.values(round.hints).some((n) => (n ?? 0) > 0);
}

/** Points the player would get for a correct answer right now. */
export function potentialPoints(round: RoundState): number {
  const cfg = MODE_CONFIG[round.mode];
  if (round.mode === "kids") return cfg.startPoints;
  if (!cfg.hintsCost && (round.hints.fullFlag ?? 0) > 0) return cfg.minPoints;
  let p = cfg.startPoints;
  p *= Math.pow(cfg.fragmentFactor, paidFragments(round));
  p *= Math.pow(cfg.wrongFactor, round.wrong);
  p *= hintMultiplier(round);
  if (cfg.efficiencyBonus > 1 && round.fragments.length <= cfg.bonusFragments && !usedAnyHint(round) && round.wrong === 0) {
    p *= cfg.efficiencyBonus;
  }
  return Math.max(cfg.minPoints, Math.round(p));
}

export type RevealResult = "revealed" | "inside" | "ignored";

export function revealAt(round: RoundState, point: { x: number; y: number }): { round: RoundState; result: RevealResult } {
  if (round.status !== "playing") return { round, result: "ignored" };
  if (isInsideAny(point, round.fragments)) return { round, result: "inside" };
  const fragment: RoundFragment = { x: point.x, y: point.y, r: round.radius, src: "click" };
  return { round: { ...round, fragments: [...round.fragments, fragment] }, result: "revealed" };
}

export type HintResult = { ok: true } | { ok: false; reason: "finished" | "alreadyUsed" | "noFragment" | "maxed" | "unavailable" };

export function applyHint(round: RoundState, hint: HintId, rng: Rng = defaultRng): { round: RoundState; result: HintResult } {
  if (round.status !== "playing") return { round, result: { ok: false, reason: "finished" } };
  const cfg = MODE_CONFIG[round.mode];
  if (!cfg.hints.includes(hint)) return { round, result: { ok: false, reason: "unavailable" } };
  if (ONE_SHOT_HINTS.includes(hint) && (round.hints[hint] ?? 0) > 0) {
    return { round, result: { ok: false, reason: "alreadyUsed" } };
  }
  let next: RoundState = { ...round };

  switch (hint) {
    case "fragment": {
      const p = pickHintPoint(round.fragments, round.radius, rng);
      next.fragments = [...round.fragments, { ...p, r: round.radius, src: "hint" }];
      break;
    }
    case "enlarge": {
      if (round.fragments.length === 0) return { round, result: { ok: false, reason: "noFragment" } };
      const last = round.fragments[round.fragments.length - 1];
      if (last.r >= MAX_RADIUS) return { round, result: { ok: false, reason: "maxed" } };
      const enlarged = { ...last, r: Math.min(MAX_RADIUS, last.r * ENLARGE_FACTOR) };
      next.fragments = [...round.fragments.slice(0, -1), enlarged];
      break;
    }
    case "eliminate": {
      if (!round.options) {
        next.options = buildOptions(round.countryId, 6, Object.keys(COUNTRY_BY_ID), rng);
      } else {
        const remaining = round.options.filter(
          (id) => id !== round.countryId && !round.eliminated.includes(id) && !round.guesses.includes(id),
        );
        if (remaining.length <= 1) return { round, result: { ok: false, reason: "maxed" } };
        const drop = remaining[Math.floor(rng() * remaining.length)];
        next.eliminated = [...round.eliminated, drop];
      }
      break;
    }
    default:
      break;
  }
  next.hints = { ...round.hints, [hint]: (round.hints[hint] ?? 0) + 1 };
  return { round: next, result: { ok: true } };
}

export type GuessResult = "correct" | "wrong" | "duplicate" | "lost" | "ignored";

export function submitGuess(round: RoundState, guessId: string, rng: Rng = defaultRng, now = Date.now()): { round: RoundState; result: GuessResult } {
  if (round.status !== "playing" || !COUNTRY_BY_ID[guessId]) return { round, result: "ignored" };
  if (round.guesses.includes(guessId)) return { round, result: "duplicate" };
  const cfg = MODE_CONFIG[round.mode];

  if (isAcceptedAnswer(round.countryId, guessId)) {
    const won: RoundState = {
      ...round,
      guesses: [...round.guesses, guessId],
      status: "won",
      endedAt: now,
      acceptedAs: guessId !== round.countryId ? guessId : undefined,
    };
    won.points = potentialPoints(round);
    if (cfg.bonusChallenge) {
      const pool = Object.keys(COUNTRY_BY_ID);
      won.bonus = { options: buildOptions(round.countryId, 4, pool, rng), points: 0 };
    }
    return { round: won, result: "correct" };
  }

  const wrong = round.wrong + 1;
  const next: RoundState = { ...round, guesses: [...round.guesses, guessId], wrong };
  if (cfg.maxWrong !== null && wrong >= cfg.maxWrong) {
    return { round: { ...next, status: "lost", points: 0, endedAt: now }, result: "lost" };
  }
  return { round: next, result: "wrong" };
}

export function skipRound(round: RoundState, now = Date.now()): RoundState {
  if (round.status !== "playing") return round;
  return { ...round, status: "skipped", points: 0, endedAt: now };
}

export function answerBonus(round: RoundState, optionId: string): RoundState {
  if (!round.bonus || round.bonus.answer) return round;
  const correct = optionId === round.countryId;
  const points = correct ? BONUS_POINTS : 0;
  return {
    ...round,
    bonus: { ...round.bonus, answer: optionId, correct, points },
    points: round.points + points,
  };
}

export function isFinished(round: RoundState): boolean {
  return round.status !== "playing";
}
