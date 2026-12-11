import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COUNTRIES, countriesInCategory, easyCountries, isAcceptedAnswer } from "@/lib/countries";
import { CATEGORIES, CONTINENTS, LOCALES } from "@/lib/types";

describe("country database", () => {
  it("contains 195 states: 193 UN members + Holy See + Palestine", () => {
    expect(COUNTRIES).toHaveLength(195);
    const ids = COUNTRIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(195);
    expect(ids).toContain("va");
    expect(ids).toContain("ps");
  });

  it("has unique ISO codes and complete localisations", () => {
    expect(new Set(COUNTRIES.map((c) => c.iso3)).size).toBe(195);
    for (const c of COUNTRIES) {
      expect(c.iso2).toMatch(/^[A-Z]{2}$/);
      expect(c.iso3).toMatch(/^[A-Z]{3}$/);
      expect(CONTINENTS).toContain(c.continent);
      for (const l of LOCALES) {
        expect(c.names[l], `${c.id} name ${l}`).toBeTruthy();
        expect(c.capital[l], `${c.id} capital ${l}`).toBeTruthy();
        expect(c.fact[l].length, `${c.id} fact ${l}`).toBeGreaterThan(20);
      }
      // Uzbek Cyrillic must not contain Latin letters left over by transliteration
      expect(c.names["uz-Cyrl"], c.id).not.toMatch(/[a-z]/i);
      expect(c.capital["uz-Cyrl"].replace(/\(.*\)/, ""), c.id).not.toMatch(/[a-z]/i);
    }
  });

  it("has a local SVG flag for every country", () => {
    for (const c of COUNTRIES) {
      const file = path.join(__dirname, "../../public", c.flag);
      expect(fs.existsSync(file), c.flag).toBe(true);
      const svg = fs.readFileSync(file, "utf8");
      expect(svg.startsWith("<svg"), c.flag).toBe(true);
      expect(svg).toContain("viewBox");
    }
  });

  it("splits the world into continents that add up to 195", () => {
    const sum = CONTINENTS.reduce((n, k) => n + countriesInCategory(k).length, 0);
    expect(sum).toBe(195);
    expect(countriesInCategory("europe")).toHaveLength(44);
    expect(countriesInCategory("asia")).toHaveLength(48);
    expect(countriesInCategory("africa")).toHaveLength(54);
    expect(countriesInCategory("central-asia").map((c) => c.id).sort()).toEqual(["kg", "kz", "tj", "tm", "uz"]);
    expect(countriesInCategory("cis").length).toBeGreaterThanOrEqual(9);
    for (const cat of CATEGORIES) expect(countriesInCategory(cat).length).toBeGreaterThan(4);
  });

  it("has enough easy flags for Kids mode", () => {
    expect(easyCountries().length).toBeGreaterThanOrEqual(30);
  });

  it("accepts identical flags as correct answers", () => {
    expect(isAcceptedAnswer("td", "ro")).toBe(true);
    expect(isAcceptedAnswer("mc", "id")).toBe(true);
    expect(isAcceptedAnswer("pl", "id")).toBe(false);
  });
});
