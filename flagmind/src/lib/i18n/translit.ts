/**
 * Uzbek Latin → Uzbek Cyrillic transliteration.
 *
 * Covers the official 1995 Latin alphabet (with ʻ for oʻ/gʻ and ʼ for the tutuq belgisi).
 * Rules applied:
 *  - digraphs: sh→ш, ch→ч, oʻ→ў, gʻ→ғ, yo→ё, yu→ю, ya→я, ye→е, ts→ц
 *  - e → э at the beginning of a word and after a vowel, otherwise е
 *  - ʼ (tutuq belgisi) → ъ
 *  - case is preserved (an all-caps word stays all-caps)
 * Anything that is not an Uzbek Latin letter (digits, punctuation, Cyrillic) is passed through.
 */

const OKINA = /[ʻ‘`']/; // variants people type for oʻ / gʻ

const SINGLE: Record<string, string> = {
  a: "а",
  b: "б",
  d: "д",
  e: "е",
  f: "ф",
  g: "г",
  h: "ҳ",
  i: "и",
  j: "ж",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  q: "қ",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  v: "в",
  x: "х",
  y: "й",
  z: "з",
  c: "ц",
  w: "в",
};

const DIGRAPHS: Record<string, string> = {
  sh: "ш",
  ch: "ч",
  yo: "ё",
  yu: "ю",
  ya: "я",
  ye: "е",
  ts: "ц",
};

const LATIN_VOWELS = new Set(["a", "e", "i", "o", "u"]);

function isLetter(ch: string | undefined): boolean {
  return !!ch && /\p{L}/u.test(ch);
}

function applyCase(src: string, out: string, wordIsUpper: boolean): string {
  if (src === src.toLowerCase()) return out;
  if (wordIsUpper || src.length === 1) return out.toUpperCase();
  // Title-cased digraph such as "Sh" → "Ш"
  return out.charAt(0).toUpperCase() + out.slice(1);
}

export function latinToCyrillic(input: string): string {
  let result = "";
  let i = 0;
  const s = input;
  let prevLatinLower = ""; // previous source letter (lower case), "" at a word boundary

  // Precompute whether the current word is fully upper-case (e.g. "MDH", "AQSH").
  const wordUpperAt = (pos: number): boolean => {
    let start = pos;
    while (start > 0 && isLetter(s[start - 1])) start--;
    let end = pos;
    while (end < s.length && (isLetter(s[end]) || OKINA.test(s[end]))) end++;
    const word = s.slice(start, end).replace(/[ʻ‘`']/g, "");
    return word.length > 1 && word === word.toUpperCase() && word !== word.toLowerCase();
  };

  while (i < s.length) {
    const ch = s[i];
    const lower = ch.toLowerCase();
    const next = s[i + 1];

    // oʻ / gʻ
    if ((lower === "o" || lower === "g") && next && OKINA.test(next)) {
      const out = lower === "o" ? "ў" : "ғ";
      result += applyCase(ch, out, wordUpperAt(i));
      prevLatinLower = lower === "o" ? "o" : "g";
      i += 2;
      continue;
    }

    // tutuq belgisi
    if (ch === "ʼ") {
      result += "ъ";
      i += 1;
      continue;
    }

    if (next) {
      const pair = (ch + next).toLowerCase();
      // "yoʻ" is й + ў (e.g. yoʻq → йўқ), not ё + ʻ
      // "-siz" after t is a suffix (internetsiz → интернетсиз), not ц
      const blocked =
        (pair === "yo" && OKINA.test(s[i + 2] ?? "")) ||
        (pair === "ts" && s.slice(i + 2, i + 4).toLowerCase() === "iz");
      if (DIGRAPHS[pair] && !blocked) {
        // "ye" at a word start or anywhere maps to "е"; "ts" only when both are Latin letters
        const out = DIGRAPHS[pair];
        result += applyCase(ch + next, out, wordUpperAt(i));
        prevLatinLower = pair[1];
        i += 2;
        continue;
      }
    }

    if (lower === "e") {
      const atWordStart = !isLetter(s[i - 1]) && !OKINA.test(s[i - 1] ?? "");
      const afterVowel = LATIN_VOWELS.has(prevLatinLower);
      const out = atWordStart || afterVowel ? "э" : "е";
      result += applyCase(ch, out, wordUpperAt(i));
      prevLatinLower = "e";
      i += 1;
      continue;
    }

    if (SINGLE[lower]) {
      result += applyCase(ch, SINGLE[lower], wordUpperAt(i));
      prevLatinLower = lower;
      i += 1;
      continue;
    }

    result += ch;
    prevLatinLower = isLetter(ch) ? lower : "";
    i += 1;
  }
  return result;
}
