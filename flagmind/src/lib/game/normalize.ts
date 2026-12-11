/**
 * Text normalisation used by search and answer checking.
 * Makes matching independent of case, diacritics, apostrophe variants (Uzbek oʻ/gʻ),
 * hyphens and the Russian ё/е distinction.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // combining marks (é → e, ё → е, й → и)
    .replace(/[ʻʼ‘’`'´"“”«»]/g, "")
    .replace(/&/g, " and ")
    .replace(/[-‐‑‒–—_.,()/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Same as normalize() but also removes spaces — used for "compact" comparisons (e.g. "newzealand"). */
export function compact(input: string): string {
  return normalize(input).replace(/ /g, "");
}

/**
 * Optimal string alignment (restricted Damerau–Levenshtein) distance with an early exit:
 * returns `max + 1` as soon as the distance is known to exceed `max`.
 */
export function editDistance(a: string, b: string, max = Infinity): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  if (la === 0) return lb;
  if (lb === 0) return la;

  let prevPrev = new Array<number>(lb + 1).fill(0);
  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, prevPrev[j - 2] + 1);
      }
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lb];
}

/** How many typos we tolerate for a query of a given length. */
export function typoBudget(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  return 3;
}
