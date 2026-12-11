import { describe, expect, it } from "vitest";
import { drawFromDeck } from "@/lib/game/deck";
import { seededRng } from "@/lib/game/random";
import { coverage, distance, isInsideAny, toBoardPoint, pickHintPoint } from "@/lib/game/reveal";
import { countriesInCategory } from "@/lib/countries";

describe("deck", () => {
  it("never repeats a country before the cycle ends", () => {
    const pool = countriesInCategory("world").map((c) => c.id);
    const rng = seededRng(7);
    let deck: string[] | undefined;
    let last: string | null = null;
    const seen = new Set<string>();
    for (let i = 0; i < pool.length; i++) {
      const r = drawFromDeck(deck, pool, last, rng);
      expect(seen.has(r.id)).toBe(false);
      seen.add(r.id);
      deck = r.deck;
      last = r.id;
    }
    expect(seen.size).toBe(195);
    expect(deck).toHaveLength(0);
  });

  it("starts a new cycle without repeating the last card", () => {
    const rng = seededRng(1);
    for (let i = 0; i < 50; i++) {
      const r = drawFromDeck([], ["a", "b"], "a", rng);
      expect(r.id).toBe("b");
      expect(r.newCycle).toBe(true);
    }
  });

  it("drops ids that are no longer in the pool", () => {
    const r = drawFromDeck(["zz", "fr"], ["fr", "de"], null, seededRng(3));
    expect(r.id).toBe("fr");
  });

  it("handles more than 1000 draws", () => {
    const pool = countriesInCategory("central-asia").map((c) => c.id);
    const rng = seededRng(11);
    let deck: string[] | undefined;
    let last: string | null = null;
    for (let i = 0; i < 1500; i++) {
      const r = drawFromDeck(deck, pool, last, rng);
      expect(r.id).not.toBe(last);
      deck = r.deck;
      last = r.id;
    }
  });
});

describe("reveal geometry", () => {
  it("maps pointer coordinates proportionally regardless of board size", () => {
    const small = toBoardPoint(150, 100, { left: 50, top: 25, width: 200, height: 150 });
    const big = toBoardPoint(500, 325, { left: 100, top: 25, width: 800, height: 600 });
    expect(small).toEqual({ x: 0.5, y: 0.5 });
    expect(big).toEqual({ x: 0.5, y: 0.5 });
    expect(toBoardPoint(0, 0, { left: 10, top: 10, width: 100, height: 75 })).toEqual({ x: 0, y: 0 });
  });

  it("measures distance in board-width units (4:3)", () => {
    expect(distance({ x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(1);
    expect(distance({ x: 0, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(0.75);
  });

  it("detects points inside revealed circles", () => {
    const f = [{ x: 0.5, y: 0.5, r: 0.1 }];
    expect(isInsideAny({ x: 0.55, y: 0.5 }, f)).toBe(true);
    expect(isInsideAny({ x: 0.65, y: 0.5 }, f)).toBe(false);
  });

  it("computes coverage", () => {
    expect(coverage([])).toBe(0);
    expect(coverage([{ x: 0.5, y: 0.5, r: 2 }])).toBe(1);
    const c = coverage([{ x: 0.5, y: 0.5, r: 0.1 }]);
    // circle area π·0.1² in a 1 × 0.75 board ≈ 4.2 %
    expect(c).toBeGreaterThan(0.03);
    expect(c).toBeLessThan(0.055);
  });

  it("hint points stay inside the board", () => {
    const rng = seededRng(5);
    for (let i = 0; i < 100; i++) {
      const p = pickHintPoint([{ x: 0.5, y: 0.5, r: 0.1 }], 0.08, rng);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
    }
  });
});
