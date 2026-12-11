import { describe, expect, it } from "vitest";
import {
  answerBonus,
  applyHint,
  BONUS_POINTS,
  createRound,
  potentialPoints,
  revealAt,
  skipRound,
  submitGuess,
  type RoundState,
} from "@/lib/game/engine";
import { seededRng } from "@/lib/game/random";
import { MODE_CONFIG } from "@/lib/game/modes";

const rng = seededRng(42);
const round = (mode: RoundState["mode"] = "classic", countryId = "fr") =>
  createRound({ mode, category: "world", countryId, level: 1, radius: 0.08, rng, now: 0 });

function reveal(r: RoundState, x: number, y: number) {
  return revealAt(r, { x, y }).round;
}

describe("classic scoring", () => {
  it("starts at 1000 and the first fragment is free", () => {
    let r = round();
    expect(potentialPoints(r)).toBe(1000);
    r = reveal(r, 0.1, 0.1);
    expect(potentialPoints(r)).toBe(1000);
  });

  it("each extra fragment removes 10% of the remaining points", () => {
    let r = round();
    r = reveal(r, 0.1, 0.1);
    r = reveal(r, 0.5, 0.5);
    expect(potentialPoints(r)).toBe(900);
    r = reveal(r, 0.9, 0.9);
    expect(potentialPoints(r)).toBe(810);
  });

  it("each wrong answer removes 20% of the remaining points", () => {
    let r = round();
    r = submitGuess(r, "de").round;
    expect(potentialPoints(r)).toBe(800);
    r = submitGuess(r, "it").round;
    expect(potentialPoints(r)).toBe(640);
  });

  it("a correct answer keeps the remaining points", () => {
    let r = round();
    r = reveal(r, 0.1, 0.1);
    r = reveal(r, 0.6, 0.6);
    r = submitGuess(r, "de").round;
    const res = submitGuess(r, "fr");
    expect(res.result).toBe("correct");
    expect(res.round.status).toBe("won");
    expect(res.round.points).toBe(Math.round(1000 * 0.9 * 0.8));
  });

  it("clicking inside an open fragment is free and adds nothing", () => {
    let r = round();
    r = reveal(r, 0.5, 0.5);
    r = reveal(r, 0.7, 0.5);
    const before = potentialPoints(r);
    const res = revealAt(r, { x: 0.52, y: 0.51 });
    expect(res.result).toBe("inside");
    expect(res.round.fragments).toHaveLength(2);
    expect(potentialPoints(res.round)).toBe(before);
  });

  it("repeating the same wrong answer is not charged twice", () => {
    let r = round();
    r = submitGuess(r, "de").round;
    const res = submitGuess(r, "de");
    expect(res.result).toBe("duplicate");
    expect(res.round.wrong).toBe(1);
    expect(potentialPoints(res.round)).toBe(800);
  });

  it("reveals the answer after five wrong answers", () => {
    let r = round();
    for (const g of ["de", "it", "es", "pt"]) r = submitGuess(r, g).round;
    expect(r.status).toBe("playing");
    const res = submitGuess(r, "be");
    expect(res.result).toBe("lost");
    expect(res.round.status).toBe("lost");
    expect(res.round.points).toBe(0);
  });

  it("hints cost points in Classic", () => {
    let r = round();
    r = applyHint(r, "continent", rng).round;
    expect(potentialPoints(r)).toBe(850);
    const again = applyHint(r, "continent", rng);
    expect(again.result).toEqual({ ok: false, reason: "alreadyUsed" });
  });

  it("skipping ends the round with zero points", () => {
    const r = skipRound(reveal(round(), 0.5, 0.5));
    expect(r.status).toBe("skipped");
    expect(r.points).toBe(0);
    expect(revealAt(r, { x: 0.1, y: 0.1 }).result).toBe("ignored");
  });
});

describe("unlimited mode", () => {
  it("never ends because of wrong answers", () => {
    let r = round("unlimited");
    const wrong = ["de", "it", "es", "pt", "be", "nl", "pl", "cz", "at", "ch"];
    for (const g of wrong) r = submitGuess(r, g).round;
    expect(r.status).toBe("playing");
    expect(potentialPoints(r)).toBeGreaterThanOrEqual(MODE_CONFIG.unlimited.minPoints);
    expect(submitGuess(r, "fr").result).toBe("correct");
  });

  it("hints are free", () => {
    let r = round("unlimited");
    for (const h of ["fragment", "continent", "firstLetter", "capital", "eliminate"] as const) {
      const res = applyHint(r, h, rng);
      expect(res.result.ok).toBe(true);
      r = res.round;
    }
    expect(potentialPoints(r)).toBe(1000);
  });

  it("the full-flag hint lowers the reward to the minimum", () => {
    const r = applyHint(round("unlimited"), "fullFlag", rng).round;
    expect(potentialPoints(r)).toBe(MODE_CONFIG.unlimited.minPoints);
  });
});

describe("hints", () => {
  it("fragment hint opens a piece away from existing ones", () => {
    let r = reveal(round("unlimited"), 0.1, 0.1);
    r = applyHint(r, "fragment", rng).round;
    expect(r.fragments).toHaveLength(2);
    const [a, b] = r.fragments;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.2);
  });

  it("enlarge grows the last fragment", () => {
    let r = round("unlimited");
    expect(applyHint(r, "enlarge", rng).result).toEqual({ ok: false, reason: "noFragment" });
    r = reveal(r, 0.5, 0.5);
    r = applyHint(r, "enlarge", rng).round;
    expect(r.fragments[0].r).toBeCloseTo(0.12);
  });

  it("eliminate shows options containing the answer, then removes wrong ones", () => {
    let r = applyHint(round("unlimited"), "eliminate", rng).round;
    expect(r.options).toHaveLength(6);
    expect(r.options).toContain("fr");
    for (let i = 0; i < 4; i++) r = applyHint(r, "eliminate", rng).round;
    const visible = r.options!.filter((o) => !r.eliminated.includes(o));
    expect(visible).toHaveLength(2);
    expect(visible).toContain("fr");
    expect(applyHint(r, "eliminate", rng).result.ok).toBe(false);
  });
});

describe("kids mode", () => {
  it("offers four options including the answer and has no penalties", () => {
    let r = round("kids", "jp");
    expect(r.options).toHaveLength(4);
    expect(r.options).toContain("jp");
    r = reveal(r, 0.2, 0.2);
    r = reveal(r, 0.8, 0.8);
    r = submitGuess(r, r.options!.find((o) => o !== "jp")!).round;
    expect(potentialPoints(r)).toBe(100);
  });
});

describe("expert mode", () => {
  it("gives a 1.5× bonus for few fragments and asks a capital question", () => {
    let r = round("expert", "uz");
    r = reveal(r, 0.2, 0.2);
    const won = submitGuess(r, "uz").round;
    expect(won.points).toBe(3000);
    expect(won.bonus?.options).toContain("uz");
    const bonus = answerBonus(won, "uz");
    expect(bonus.bonus?.correct).toBe(true);
    expect(bonus.points).toBe(3000 + BONUS_POINTS);
    expect(answerBonus(bonus, "kz").points).toBe(bonus.points);
  });
});

describe("identical flags", () => {
  it("accepts Romania for Chad", () => {
    const res = submitGuess(round("classic", "td"), "ro");
    expect(res.result).toBe("correct");
    expect(res.round.acceptedAs).toBe("ro");
  });
});
