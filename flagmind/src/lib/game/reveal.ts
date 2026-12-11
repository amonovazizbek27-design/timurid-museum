import type { Fragment } from "@/lib/types";
import { defaultRng, type Rng } from "./random";

/** Board width / height. All flags are rendered in a 4:3 frame. */
export const BOARD_ASPECT = 4 / 3;
export const BOARD_W = 400;
export const BOARD_H = 300;
export const MAX_RADIUS = 0.32;

/** Converts a pointer position into board-relative coordinates (0…1 on both axes). */
export function toBoardPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  const x = (clientX - rect.left) / rect.width;
  const y = (clientY - rect.top) / rect.height;
  return { x: clamp01(x), y: clamp01(y) };
}

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/** Distance between two board points, in units of board width. */
export function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = (a.y - b.y) / BOARD_ASPECT;
  return Math.sqrt(dx * dx + dy * dy);
}

/** True when the point lies inside an already revealed fragment. */
export function isInsideAny(p: { x: number; y: number }, fragments: readonly Fragment[]): boolean {
  return fragments.some((f) => distance(p, f) < f.r);
}

/** Share of the board that is revealed (grid sampling, 0…1). */
export function coverage(fragments: readonly Fragment[], grid = 48): number {
  if (fragments.length === 0) return 0;
  const gy = Math.round(grid / BOARD_ASPECT);
  let hit = 0;
  for (let i = 0; i < grid; i++) {
    for (let j = 0; j < gy; j++) {
      const p = { x: (i + 0.5) / grid, y: (j + 0.5) / gy };
      if (isInsideAny(p, fragments)) hit++;
    }
  }
  return hit / (grid * gy);
}

/**
 * Chooses where a hint fragment should open: the candidate point that is farthest
 * from everything already revealed, so every hint shows something new.
 */
export function pickHintPoint(fragments: readonly Fragment[], r: number, rng: Rng = defaultRng, samples = 160): { x: number; y: number } {
  const marginX = Math.min(0.45, r * 0.6);
  const marginY = Math.min(0.45, r * 0.6 * BOARD_ASPECT);
  let best = { x: 0.5, y: 0.5 };
  let bestScore = -Infinity;
  for (let i = 0; i < samples; i++) {
    const p = {
      x: marginX + rng() * (1 - 2 * marginX),
      y: marginY + rng() * (1 - 2 * marginY),
    };
    const score = fragments.length === 0 ? -distance(p, { x: 0.5, y: 0.5 }) : Math.min(...fragments.map((f) => distance(p, f) - f.r));
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}
