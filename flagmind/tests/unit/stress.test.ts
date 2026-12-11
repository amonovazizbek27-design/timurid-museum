import { describe, expect, it } from "vitest";
import { COUNTRIES, countriesInCategory, easyCountries } from "@/lib/countries";
import { drawFromDeck } from "@/lib/game/deck";
import { applyHint, answerBonus, createRound, potentialPoints, revealAt, skipRound, submitGuess, type RoundState } from "@/lib/game/engine";
import { MODE_CONFIG, fragmentRadius } from "@/lib/game/modes";
import { checkAchievements, emptyProgress, recordBonus, recordRound, recordWrongGuess } from "@/lib/game/progress";
import { seededRng } from "@/lib/game/random";
import { CATEGORIES, HINTS, MODES, type ModeId } from "@/lib/types";

/** Plays thousands of random rounds through the real engine and checks invariants after every step. */
describe("stress: 3000 random rounds", () => {
  it("keeps every invariant", () => {
    const rng = seededRng(2026);
    let progress = emptyProgress();
    const decks: Record<string, string[] | undefined> = {};
    const last: Record<string, string | null> = {};
    const cyclesSeen: Record<string, Set<string>> = {};
    const ids = COUNTRIES.map((c) => c.id);

    for (let i = 0; i < 3000; i++) {
      const mode: ModeId = MODES[i % MODES.length];
      const cfg = MODE_CONFIG[mode];
      const category = cfg.categorySelectable ? CATEGORIES[Math.floor(rng() * CATEGORIES.length)] : "world";
      const pool = cfg.pool === "easy" ? easyCountries().map((c) => c.id) : countriesInCategory(category).map((c) => c.id);
      const key = cfg.pool === "easy" ? "easy" : `cat:${category}`;
      const draw = drawFromDeck(decks[key], pool, last[key] ?? null, rng);
      if (draw.newCycle) cyclesSeen[key] = new Set();
      cyclesSeen[key] ??= new Set();
      expect(cyclesSeen[key].has(draw.id), `repeat in ${key}`).toBe(false);
      cyclesSeen[key].add(draw.id);
      expect(pool).toContain(draw.id);
      decks[key] = draw.deck;
      last[key] = draw.id;

      let round: RoundState = createRound({ mode, category, countryId: draw.id, level: i + 1, radius: fragmentRadius(mode, "medium"), optionPool: pool, rng });
      let prevPoints = potentialPoints(round);
      expect(prevPoints).toBeLessThanOrEqual(cfg.startPoints * Math.max(1, cfg.efficiencyBonus));

      for (let step = 0; step < 40 && round.status === "playing"; step++) {
        const action = rng();
        if (action < 0.45) {
          const before = round.fragments.length;
          const res = revealAt(round, { x: rng(), y: rng() });
          if (res.result === "inside") expect(res.round.fragments.length).toBe(before);
          round = res.round;
        } else if (action < 0.6) {
          round = applyHint(round, HINTS[Math.floor(rng() * HINTS.length)], rng).round;
        } else if (action < 0.95) {
          const guess = rng() < 0.3 ? round.countryId : ids[Math.floor(rng() * ids.length)];
          const res = submitGuess(round, guess, rng);
          if (res.result === "wrong") progress = recordWrongGuess(progress, round.countryId);
          if (res.result === "duplicate") expect(potentialPoints(res.round)).toBe(potentialPoints(round));
          round = res.round;
        } else {
          round = skipRound(round);
        }
        for (const f of round.fragments) {
          expect(f.x).toBeGreaterThanOrEqual(0);
          expect(f.x).toBeLessThanOrEqual(1);
          expect(f.y).toBeGreaterThanOrEqual(0);
          expect(f.y).toBeLessThanOrEqual(1);
          expect(f.r).toBeGreaterThan(0);
        }
        if (round.status === "playing") {
          const pts = potentialPoints(round);
          expect(Number.isFinite(pts)).toBe(true);
          expect(pts).toBeGreaterThanOrEqual(cfg.minPoints);
          expect(pts).toBeLessThanOrEqual(prevPoints); // points never go up during a round
          prevPoints = pts;
        }
        if (cfg.maxWrong === null) expect(round.status).not.toBe("lost");
      }
      if (round.status === "playing") round = skipRound(round);
      if (round.status === "won") expect(round.points).toBeGreaterThan(0);
      else expect(round.points).toBe(0);

      progress = recordRound(progress, round);
      if (round.bonus) {
        const b = answerBonus(round, round.bonus.options[Math.floor(rng() * round.bonus.options.length)]);
        progress = recordBonus(progress, b.bonus?.points ?? 0);
      }
      progress = checkAchievements(progress).progress;
    }

    expect(progress.roundsPlayed).toBe(3000);
    expect(progress.roundsWon + progress.skipped + progress.lost).toBe(3000);
    expect(progress.history.length).toBeLessThanOrEqual(60);
    expect(progress.bestStreak).toBeGreaterThanOrEqual(progress.currentStreak);
    expect(Object.keys(progress.countries).length).toBeGreaterThan(150);
  });
});
