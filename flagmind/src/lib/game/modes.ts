import type { FragmentSize, HintId, ModeId } from "@/lib/types";

export interface ModeConfig {
  id: ModeId;
  /** Points available at the start of each flag. */
  startPoints: number;
  /** Multiplier applied for every paid fragment (the first fragment is free). */
  fragmentFactor: number;
  /** Multiplier applied for every wrong answer. */
  wrongFactor: number;
  /** Number of wrong answers after which the answer is revealed (null = unlimited attempts). */
  maxWrong: number | null;
  /** Free fragments per flag. */
  freeFragments: number;
  /** Whether hints reduce points. */
  hintsCost: boolean;
  /** Free-text search vs. multiple choice. */
  input: "search" | "choices";
  /** Fixed fragment size; null means the player's chosen size is used. */
  fragmentSize: FragmentSize | "tiny" | "huge" | null;
  /** Minimum points for a correct answer (keeps Unlimited rewarding). */
  minPoints: number;
  pool: "category" | "easy";
  timer: boolean;
  bonusChallenge: boolean;
  /** Multiplier for flags solved with ≤ `bonusFragments` fragments and no hints. */
  efficiencyBonus: number;
  bonusFragments: number;
  autoNext: boolean;
  categorySelectable: boolean;
  /** Hints offered in this mode. */
  hints: HintId[];
}

const ALL_HINTS: HintId[] = ["fragment", "enlarge", "continent", "firstLetter", "capital", "eliminate", "fullFlag"];

export const MODE_CONFIG: Record<ModeId, ModeConfig> = {
  unlimited: {
    id: "unlimited",
    startPoints: 1000,
    fragmentFactor: 0.9,
    wrongFactor: 0.8,
    maxWrong: null,
    freeFragments: 1,
    hintsCost: false,
    input: "search",
    fragmentSize: null,
    minPoints: 10,
    pool: "category",
    timer: false,
    bonusChallenge: false,
    efficiencyBonus: 1,
    bonusFragments: 0,
    autoNext: true,
    categorySelectable: true,
    hints: ALL_HINTS,
  },
  classic: {
    id: "classic",
    startPoints: 1000,
    fragmentFactor: 0.9,
    wrongFactor: 0.8,
    maxWrong: 5,
    freeFragments: 1,
    hintsCost: true,
    input: "search",
    fragmentSize: "medium",
    minPoints: 0,
    pool: "category",
    timer: false,
    bonusChallenge: false,
    efficiencyBonus: 1,
    bonusFragments: 0,
    autoNext: false,
    categorySelectable: true,
    hints: ALL_HINTS,
  },
  kids: {
    id: "kids",
    startPoints: 100,
    fragmentFactor: 1,
    wrongFactor: 1,
    maxWrong: null,
    freeFragments: Infinity,
    hintsCost: false,
    input: "choices",
    fragmentSize: "huge",
    minPoints: 100,
    pool: "easy",
    timer: false,
    bonusChallenge: false,
    efficiencyBonus: 1,
    bonusFragments: 0,
    autoNext: false,
    categorySelectable: false,
    hints: ["fragment", "enlarge", "continent", "capital", "eliminate", "fullFlag"],
  },
  expert: {
    id: "expert",
    startPoints: 2000,
    fragmentFactor: 0.88,
    wrongFactor: 0.75,
    maxWrong: 5,
    freeFragments: 1,
    hintsCost: true,
    input: "search",
    fragmentSize: "tiny",
    minPoints: 0,
    pool: "category",
    timer: false,
    bonusChallenge: true,
    efficiencyBonus: 1.5,
    bonusFragments: 3,
    autoNext: false,
    categorySelectable: true,
    hints: ALL_HINTS,
  },
  speed: {
    id: "speed",
    startPoints: 100,
    fragmentFactor: 0.9,
    wrongFactor: 0.8,
    maxWrong: null,
    freeFragments: 1,
    hintsCost: true,
    input: "search",
    fragmentSize: null,
    minPoints: 10,
    pool: "category",
    timer: true,
    bonusChallenge: false,
    efficiencyBonus: 1,
    bonusFragments: 0,
    autoNext: true,
    categorySelectable: true,
    hints: ["fragment", "enlarge", "continent", "firstLetter", "fullFlag"],
  },
  continents: {
    id: "continents",
    startPoints: 1000,
    fragmentFactor: 0.9,
    wrongFactor: 0.8,
    maxWrong: null,
    freeFragments: 1,
    hintsCost: false,
    input: "search",
    fragmentSize: null,
    minPoints: 10,
    pool: "category",
    timer: false,
    bonusChallenge: false,
    efficiencyBonus: 1,
    bonusFragments: 0,
    autoNext: true,
    categorySelectable: true,
    hints: ALL_HINTS,
  },
};

/** Fragment radius as a fraction of the board width. */
export const FRAGMENT_RADIUS: Record<FragmentSize | "tiny" | "huge", number> = {
  huge: 0.15,
  large: 0.11,
  medium: 0.08,
  small: 0.055,
  tiny: 0.035,
};

export function fragmentRadius(mode: ModeId, chosen: FragmentSize): number {
  const fixed = MODE_CONFIG[mode].fragmentSize;
  return FRAGMENT_RADIUS[fixed ?? chosen];
}

export const SPEED_DURATIONS = [30, 60, 180, 300] as const;
export type SpeedDuration = (typeof SPEED_DURATIONS)[number];
