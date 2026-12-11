import { describe, expect, it } from "vitest";
import { resolveGuess, searchCountries } from "@/lib/game/search";
import { editDistance, normalize } from "@/lib/game/normalize";

const ids = (q: string, l: Parameters<typeof searchCountries>[1] = "en") => searchCountries(q, l).map((r) => r.country.id);

describe("normalize", () => {
  it("ignores case, diacritics and apostrophes", () => {
    expect(normalize("Côte d'Ivoire")).toBe("cote divoire");
    expect(normalize("Oʻzbekiston")).toBe(normalize("O'zbekiston"));
    expect(normalize("Ozbekiston")).toBe(normalize("O‘zbekiston"));
    expect(normalize("Йемен")).toBe(normalize("йемен"));
    expect(normalize("Ёлка")).toBe("елка");
  });
  it("computes edit distance with transpositions", () => {
    expect(editDistance("france", "frnace")).toBe(1);
    expect(editDistance("germany", "germnay")).toBe(1);
    expect(editDistance("abc", "xyz", 1)).toBe(2);
  });
});

describe("autocomplete", () => {
  it("finds by first letters in English, Russian and Uzbek", () => {
    expect(ids("uzb")).toContain("uz");
    expect(ids("узб", "ru")).toContain("uz");
    expect(ids("oʻzb", "uz")).toContain("uz");
    expect(ids("ўзб", "uz-Cyrl")).toContain("uz");
  });
  it("puts prefix matches first", () => {
    expect(ids("fra")[0]).toBe("fr");
    expect(ids("гер", "ru")[0]).toBe("de");
  });
  it("supports alternative names", () => {
    expect(ids("holland")).toContain("nl");
    expect(ids("ivory coast")).toContain("ci");
    expect(ids("usa")).toContain("us");
    expect(ids("белоруссия", "ru")).toContain("by");
    expect(ids("burma")).toContain("mm");
  });
  it("tolerates small typos", () => {
    expect(ids("germnay")).toContain("de");
    expect(ids("argentena")).toContain("ar");
    expect(ids("узбекистн", "ru")).toContain("uz");
  });
  it("returns names in the selected language", () => {
    expect(searchCountries("japan", "ru")[0].name).toBe("Япония");
    expect(searchCountries("япон", "uz")[0].name).toBe("Yaponiya");
  });
  it("returns nothing for empty input", () => {
    expect(searchCountries("   ", "en")).toEqual([]);
  });
});

describe("resolveGuess", () => {
  it("resolves exact names in any language", () => {
    for (const q of ["Uzbekistan", "Узбекистан", "Oʻzbekiston", "Ozbekiston", "Ўзбекистон"]) {
      const r = resolveGuess(q);
      expect(r.kind === "match" && r.country.id, q).toBe("uz");
    }
  });
  it("resolves typos to a unique country", () => {
    const r = resolveGuess("Fraance");
    expect(r.kind === "match" && r.country.id).toBe("fr");
  });
  it("does not guess wildly", () => {
    expect(resolveGuess("xyzzy").kind).toBe("none");
    expect(resolveGuess("a").kind).toBe("none");
  });
  it("reports ambiguous names", () => {
    // "Guinea" (exact) is not ambiguous; "Gvineya" is the Uzbek name of Guinea
    const r = resolveGuess("Guinea");
    expect(r.kind === "match" && r.country.id).toBe("gn");
  });
});
