import { describe, expect, it } from "vitest";
import { createRound, submitGuess, skipRound, revealAt } from "@/lib/game/engine";
import { seededRng } from "@/lib/game/random";
import {
  accuracy,
  checkAchievements,
  continentProgress,
  emptyProgress,
  frequentMistakes,
  learnedIds,
  recordFlashcard,
  recordRound,
  recordWrongGuess,
  reviewIds,
  HISTORY_LIMIT,
} from "@/lib/game/progress";
import { COUNTRIES } from "@/lib/countries";

const rng = seededRng(9);
const mk = (id: string) => createRound({ mode: "classic", category: "world", countryId: id, level: 1, radius: 0.08, rng, now: 0 });

describe("progress", () => {
  it("records wins, streaks, totals and learned countries", () => {
    let p = emptyProgress();
    for (const id of ["fr", "de", "it"]) {
      const r = submitGuess(revealAt(mk(id), { x: 0.5, y: 0.5 }).round, id).round;
      p = recordRound(p, r);
    }
    expect(p.roundsPlayed).toBe(3);
    expect(p.roundsWon).toBe(3);
    expect(p.currentStreak).toBe(3);
    expect(p.bestStreak).toBe(3);
    expect(p.totalScore).toBe(3000);
    expect(p.bestRoundScore).toBe(1000);
    expect(learnedIds(p).sort()).toEqual(["de", "fr", "it"]);
  });

  it("tracks mistakes and accuracy", () => {
    let p = emptyProgress();
    p = recordWrongGuess(p, "td");
    p = recordWrongGuess(p, "td");
    p = recordRound(p, skipRound(mk("td")));
    p = recordRound(p, submitGuess(mk("fr"), "fr").round);
    expect(p.currentStreak).toBe(1);
    expect(p.wrongAnswers).toBe(2);
    expect(accuracy(p)).toBeCloseTo(1 / 3);
    expect(frequentMistakes(p)[0]).toEqual({ id: "td", mistakes: 4 });
    expect(reviewIds(p)).toEqual(["td"]);
    p = recordFlashcard(p, "td", true);
    expect(reviewIds(p)).toEqual([]);
  });

  it("caps history and computes continent progress", () => {
    let p = emptyProgress();
    for (let i = 0; i < HISTORY_LIMIT + 20; i++) {
      const c = COUNTRIES[i % COUNTRIES.length];
      p = recordRound(p, submitGuess(mk(c.id), c.id).round);
    }
    expect(p.history).toHaveLength(HISTORY_LIMIT);
    const total = continentProgress(p).reduce((n, c) => n + c.total, 0);
    expect(total).toBe(195);
  });

  it("unlocks achievements once", () => {
    let p = emptyProgress();
    for (const c of COUNTRIES.slice(0, 10)) p = recordRound(p, submitGuess(mk(c.id), c.id).round);
    const first = checkAchievements(p, 123);
    expect(first.unlocked).toContain("first10");
    expect(first.unlocked).toContain("streak10");
    expect(checkAchievements(first.progress).unlocked).toEqual([]);
  });

  it("unlocks the all-195 achievement", () => {
    let p = emptyProgress();
    for (const c of COUNTRIES) p = recordRound(p, submitGuess(mk(c.id), c.id).round);
    const { unlocked } = checkAchievements(p);
    for (const id of ["learned50", "learned100", "learned195", "europe", "asia", "africa", "americas", "oceania", "centralAsia"]) {
      expect(unlocked).toContain(id);
    }
  });
});
