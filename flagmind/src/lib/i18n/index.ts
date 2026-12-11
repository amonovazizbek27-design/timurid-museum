import type { Locale } from "@/lib/types";
import en, { type Dictionary } from "./en";
import ru from "./ru";
import uz from "./uz";
import { latinToCyrillic } from "./translit";

export type { Dictionary };

/** Words that stay in Latin script in the Cyrillic interface (product names, keys, licences). */
const KEEP_LATIN = [
  "FlagMind",
  "Enter",
  "Tab",
  "ISO",
  "flag-icons",
  "Panayiotis Lipiridis",
  "Lucide",
  "ISC",
  "MIT",
  "SIL Open Font License",
  "Inter",
  "Manrope",
  "Geist",
  "Next.js",
  "React",
  "Tailwind CSS",
  "Radix UI",
  "Motion",
  "Zustand",
  "cookie",
];

/** Spelling fixes where Uzbek Latin "s" corresponds to Cyrillic "ц". */
const CYRILLIC_FIXES: [RegExp, string][] = [
  [/Франс(?=ия|уз)/g, "Франц"],
  [/франс(?=ия|уз)/g, "франц"],
  [/энсиклопедия/g, "энциклопедия"],
  [/Энсиклопедия/g, "Энциклопедия"],
];

const protectRe = new RegExp(
  `(\\{\\w+\\}|${KEEP_LATIN.map((w) => `\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).join("|")})`,
  "g",
);

export function uzToCyrillic(text: string): string {
  let out = text
    .split(protectRe)
    .map((part, i) => (i % 2 === 1 ? part : latinToCyrillic(part)))
    .join("");
  for (const [re, rep] of CYRILLIC_FIXES) out = out.replace(re, rep);
  return out;
}

function deepMap<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === "string") return fn(value) as T;
  if (Array.isArray(value)) return value.map((v) => deepMap(v, fn)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepMap(v, fn)])) as T;
  }
  return value;
}

let uzCyrl: Dictionary | null = null;

export function getDictionary(locale: Locale): Dictionary {
  switch (locale) {
    case "ru":
      return ru;
    case "uz":
      return uz;
    case "uz-Cyrl":
      if (!uzCyrl) uzCyrl = deepMap(uz, uzToCyrillic);
      return uzCyrl;
    default:
      return en;
  }
}

/** Replaces {placeholders} in a string. */
export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export const LOCALE_LABELS: Record<Locale, { label: string; short: string; htmlLang: string }> = {
  en: { label: "English", short: "EN", htmlLang: "en" },
  ru: { label: "Русский", short: "RU", htmlLang: "ru" },
  uz: { label: "Oʻzbekcha", short: "UZ", htmlLang: "uz-Latn" },
  "uz-Cyrl": { label: "Ўзбекча", short: "ЎЗ", htmlLang: "uz-Cyrl" },
};

/** Number formatting that respects the locale (thin spaces in ru/uz). */
export function formatNumber(n: number, locale: Locale): string {
  const tag = locale === "en" ? "en-US" : locale === "ru" ? "ru-RU" : "uz-UZ";
  try {
    return new Intl.NumberFormat(tag).format(n);
  } catch {
    return String(n);
  }
}
