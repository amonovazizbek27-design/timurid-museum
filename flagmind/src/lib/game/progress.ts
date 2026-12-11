/**
 * Personal statistics and achievements — pure functions over a serialisable object
 * stored in LocalStorage (and exportable as JSON).
 */
import { COUNTRIES, COUNTRY_BY_ID, countriesInCategory } from "@/lib/countries";
import type { ContinentId, ModeId } from "@/lib/types";
import { CONTINENTS } from "@/lib/types";
import type { RoundState } from "./engine";

export interface CountryStat {
  seen: number;
  correct: number;
  /** Wrong guesses made while this country was the answer. */
  wrong: number;
  /** Rounds lost or skipped on this country. */
  missed: number;
  /** Marked "I knew it" in flashcards. */
  known?: boolean;
  needsReview?: boolean;
  last?: number;
}

export interface HistoryItem {
  countryId: string;
  mode: ModeId;
  status: RoundState["status"];
  points: number;
  fragments: number;
  wrong: number;
  at: number;
}

export interface ProgressState {
  version: 1;
  roundsPlayed: number;
  roundsWon: number;
  correctAnswers: number;
  wrongAnswers: number;
  skipped: number;
  lost: number;
  totalScore: number;
  bestRoundScore: number;
  currentStreak: number;
  bestStreak: number;
  countries: Record<string, CountryStat>;
  speedBest: Record<string, number>;
  speedRuns: number;
  expertPerfect: number;
  kidsCorrect: number;
  flashcardsReviewed: number;
  achievements: Record<string, number>;
  history: HistoryItem[];
}

export const HISTORY_LIMIT = 60;

export function emptyProgress(): ProgressState {
  return {
    version: 1,
    roundsPlayed: 0,
    roundsWon: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    skipped: 0,
    lost: 0,
    totalScore: 0,
    bestRoundScore: 0,
    currentStreak: 0,
    bestStreak: 0,
    countries: {},
    speedBest: {},
    speedRuns: 0,
    expertPerfect: 0,
    kidsCorrect: 0,
    flashcardsReviewed: 0,
    achievements: {},
    history: [],
  };
}

function stat(p: ProgressState, id: string): CountryStat {
  return p.countries[id] ?? { seen: 0, correct: 0, wrong: 0, missed: 0 };
}

/** Records a single wrong guess (called immediately, so statistics survive a reload). */
export function recordWrongGuess(p: ProgressState, targetId: string): ProgressState {
  const s = stat(p, targetId);
  return {
    ...p,
    wrongAnswers: p.wrongAnswers + 1,
    countries: { ...p.countries, [targetId]: { ...s, wrong: s.wrong + 1, needsReview: true } },
  };
}

/** Records a finished round. */
export function recordRound(p: ProgressState, round: RoundState, now = Date.now()): ProgressState {
  const s = stat(p, round.countryId);
  const won = round.status === "won";
  const next: ProgressState = { ...p };
  next.roundsPlayed += 1;
  const newStat: CountryStat = { ...s, seen: s.seen + 1, last: now };
  if (won) {
    next.roundsWon += 1;
    next.correctAnswers += 1;
    next.totalScore += round.points;
    next.bestRoundScore = Math.max(next.bestRoundScore, round.points);
    next.currentStreak += 1;
    next.bestStreak = Math.max(next.bestStreak, next.currentStreak);
    newStat.correct += 1;
    if (round.wrong === 0) newStat.needsReview = false;
    if (round.mode === "expert" && round.fragments.length === 1 && round.wrong === 0 && Object.keys(round.hints).length === 0) {
      next.expertPerfect += 1;
    }
    if (round.mode === "kids") next.kidsCorrect += 1;
  } else {
    next.currentStreak = 0;
    newStat.missed += 1;
    newStat.needsReview = true;
    if (round.status === "skipped") next.skipped += 1;
    if (round.status === "lost") next.lost += 1;
  }
  next.countries = { ...p.countries, [round.countryId]: newStat };
  next.history = [
    {
      countryId: round.countryId,
      mode: round.mode,
      status: round.status,
      points: round.points,
      fragments: round.fragments.length,
      wrong: round.wrong,
      at: now,
    },
    ...p.history,
  ].slice(0, HISTORY_LIMIT);
  return next;
}

/** Adds the points of an answered bonus question to the total. */
export function recordBonus(p: ProgressState, points: number): ProgressState {
  if (points <= 0) return p;
  return { ...p, totalScore: p.totalScore + points };
}

export function recordSpeedRun(p: ProgressState, duration: number, solved: number): ProgressState {
  const key = String(duration);
  return {
    ...p,
    speedRuns: p.speedRuns + 1,
    speedBest: { ...p.speedBest, [key]: Math.max(p.speedBest[key] ?? 0, solved) },
  };
}

export function recordFlashcard(p: ProgressState, id: string, knew: boolean): ProgressState {
  const s = stat(p, id);
  return {
    ...p,
    flashcardsReviewed: p.flashcardsReviewed + 1,
    countries: {
      ...p.countries,
      [id]: { ...s, known: knew ? true : s.known, needsReview: knew ? false : true },
    },
  };
}

export function isLearned(s: CountryStat | undefined): boolean {
  return !!s && (s.correct > 0 || !!s.known);
}

export function learnedIds(p: ProgressState): string[] {
  return Object.entries(p.countries)
    .filter(([id, s]) => COUNTRY_BY_ID[id] && isLearned(s))
    .map(([id]) => id);
}

/** Share of answers that were correct (0…1). */
export function accuracy(p: ProgressState): number {
  const total = p.correctAnswers + p.wrongAnswers;
  return total === 0 ? 0 : p.correctAnswers / total;
}

export function continentProgress(p: ProgressState): { continent: ContinentId; learned: number; total: number }[] {
  const learned = new Set(learnedIds(p));
  return CONTINENTS.map((continent) => {
    const all = COUNTRIES.filter((c) => c.continent === continent);
    return { continent, total: all.length, learned: all.filter((c) => learned.has(c.id)).length };
  });
}

/** Countries with the most mistakes (wrong guesses count once, missed rounds twice). */
export function frequentMistakes(p: ProgressState, limit = 10): { id: string; mistakes: number }[] {
  return Object.entries(p.countries)
    .map(([id, s]) => ({ id, mistakes: s.wrong + s.missed * 2 }))
    .filter((x) => x.mistakes > 0 && COUNTRY_BY_ID[x.id])
    .sort((a, b) => b.mistakes - a.mistakes)
    .slice(0, limit);
}

export function reviewIds(p: ProgressState): string[] {
  return Object.entries(p.countries)
    .filter(([id, s]) => COUNTRY_BY_ID[id] && s.needsReview)
    .sort(([, a], [, b]) => b.wrong + b.missed * 2 - (a.wrong + a.missed * 2))
    .map(([id]) => id);
}

// ---------------------------------------------------------------- achievements

export interface AchievementDef {
  id: string;
  icon: string;
  /** Returns [current, goal]. */
  progress: (p: ProgressState) => [number, number];
}

function learnedIn(p: ProgressState, ids: string[]): number {
  const learned = new Set(learnedIds(p));
  return ids.filter((id) => learned.has(id)).length;
}

const ids = (cat: Parameters<typeof countriesInCategory>[0]) => countriesInCategory(cat).map((c) => c.id);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first10", icon: "flag", progress: (p) => [p.roundsWon, 10] },
  { id: "europe", icon: "castle", progress: (p) => [learnedIn(p, ids("europe")), ids("europe").length] },
  { id: "asia", icon: "mountain", progress: (p) => [learnedIn(p, ids("asia")), ids("asia").length] },
  { id: "centralAsia", icon: "compass", progress: (p) => [learnedIn(p, ids("central-asia")), ids("central-asia").length] },
  { id: "africa", icon: "sun", progress: (p) => [learnedIn(p, ids("africa")), ids("africa").length] },
  {
    id: "americas",
    icon: "globe",
    progress: (p) => {
      const all = [...ids("north-america"), ...ids("south-america")];
      return [learnedIn(p, all), all.length];
    },
  },
  { id: "oceania", icon: "waves", progress: (p) => [learnedIn(p, ids("oceania")), ids("oceania").length] },
  { id: "learned50", icon: "book-open", progress: (p) => [learnedIds(p).length, 50] },
  { id: "learned100", icon: "graduation-cap", progress: (p) => [learnedIds(p).length, 100] },
  { id: "learned195", icon: "trophy", progress: (p) => [learnedIds(p).length, COUNTRIES.length] },
  { id: "streak10", icon: "flame", progress: (p) => [p.bestStreak, 10] },
  { id: "speed15", icon: "timer", progress: (p) => [Math.max(0, ...Object.values(p.speedBest)), 15] },
  { id: "expertEye", icon: "eye", progress: (p) => [p.expertPerfect, 1] },
  { id: "kids20", icon: "smile", progress: (p) => [p.kidsCorrect, 20] },
  { id: "flashcards50", icon: "layers", progress: (p) => [p.flashcardsReviewed, 50] },
];

/** Marks newly completed achievements and returns their ids. */
export function checkAchievements(p: ProgressState, now = Date.now()): { progress: ProgressState; unlocked: string[] } {
  const unlocked: string[] = [];
  const achievements = { ...p.achievements };
  for (const a of ACHIEVEMENTS) {
    if (achievements[a.id]) continue;
    const [cur, goal] = a.progress(p);
    if (cur >= goal) {
      achievements[a.id] = now;
      unlocked.push(a.id);
    }
  }
  return unlocked.length ? { progress: { ...p, achievements }, unlocked } : { progress: p, unlocked };
}
