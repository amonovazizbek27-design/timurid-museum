import { describe, expect, it } from "vitest";
import { latinToCyrillic } from "@/lib/i18n/translit";
import { getDictionary, uzToCyrillic, format } from "@/lib/i18n";
import en from "@/lib/i18n/en";

describe("Uzbek Latin → Cyrillic", () => {
  it.each([
    ["Oʻzbekiston", "Ўзбекистон"],
    ["Toshkent", "Тошкент"],
    ["Qozogʻiston", "Қозоғистон"],
    ["Yevropa", "Европа"],
    ["Shvetsiya", "Швеция"],
    ["yoʻq", "йўқ"],
    ["Qitʼa", "Қитъа"],
    ["AQSH", "АҚШ"],
    ["MDH davlatlari", "МДҲ давлатлари"],
    ["Ekvador", "Эквадор"],
    ["Buenos-Ayres", "Буэнос-Айрес"],
    ["Choʻl", "Чўл"],
    ["Yaponiya", "Япония"],
    ["Internetsiz", "Интернетсиз"],
  ])("%s → %s", (lat, cyr) => {
    expect(latinToCyrillic(lat)).toBe(cyr);
  });

  it("keeps placeholders and product names", () => {
    expect(uzToCyrillic("{n}-daraja FlagMind Enter")).toBe("{n}-даража FlagMind Enter");
  });
});

describe("dictionaries", () => {
  const keysOf = (o: unknown, prefix = ""): string[] =>
    o && typeof o === "object" && !Array.isArray(o)
      ? Object.entries(o).flatMap(([k, v]) => keysOf(v, prefix ? `${prefix}.${k}` : k))
      : [prefix];

  it("have the same keys in every language", () => {
    const base = keysOf(en).sort();
    for (const l of ["ru", "uz", "uz-Cyrl"] as const) {
      expect(keysOf(getDictionary(l)).sort()).toEqual(base);
    }
  });

  it("Cyrillic dictionary contains no stray Latin words", () => {
    const d = getDictionary("uz-Cyrl");
    const allowed = /FlagMind|Enter|Tab|ISO|flag-icons|Panayiotis|Lipiridis|Lucide|ISC|MIT|SIL|Open|Font|License|Inter|Manrope|Geist|Next|js|React|Tailwind|CSS|Radix|UI|Motion|Zustand|cookie/g;
    const text = JSON.stringify(d).replace(/"[a-zA-Z0-9-]+":/g, "").replace(/\{\w+\}/g, "").replace(allowed, "");
    expect(text).not.toMatch(/[a-zA-Z]{2,}/);
  });

  it("formats placeholders", () => {
    expect(format("Level {n} of {m}", { n: 3, m: 9 })).toBe("Level 3 of 9");
    expect(format("{x}", {})).toBe("{x}");
  });
});
