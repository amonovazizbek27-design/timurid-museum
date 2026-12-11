import { shuffle, type Rng, defaultRng } from "./random";

/**
 * A "deck" is the list of country ids that have not been shown yet in the current cycle
 * of a category. Countries never repeat until the deck is exhausted; then a new
 * shuffled cycle starts (and its first card is never the card that was just shown).
 */
export function drawFromDeck(
  deck: string[] | undefined,
  pool: readonly string[],
  last: string | null,
  rng: Rng = defaultRng,
): { id: string; deck: string[]; newCycle: boolean } {
  if (pool.length === 0) throw new Error("Empty pool");
  const poolSet = new Set(pool);
  let remaining = (deck ?? []).filter((id) => poolSet.has(id));
  let newCycle = false;
  if (remaining.length === 0) {
    remaining = shuffle(pool, rng);
    newCycle = true;
    if (remaining.length > 1 && remaining[0] === last) {
      const j = 1 + Math.floor(rng() * (remaining.length - 1));
      [remaining[0], remaining[j]] = [remaining[j], remaining[0]];
    }
  }
  const [id, ...rest] = remaining;
  return { id, deck: rest, newCycle };
}
