export type Locale = "en" | "ru" | "uz" | "uz-Cyrl";

export const LOCALES: Locale[] = ["en", "ru", "uz", "uz-Cyrl"];

export type ContinentId =
  | "europe"
  | "asia"
  | "africa"
  | "north-america"
  | "south-america"
  | "oceania";

export const CONTINENTS: ContinentId[] = [
  "europe",
  "asia",
  "africa",
  "north-america",
  "south-america",
  "oceania",
];

export type RegionId =
  | "northern-europe"
  | "western-europe"
  | "eastern-europe"
  | "southern-europe"
  | "central-asia"
  | "eastern-asia"
  | "south-eastern-asia"
  | "southern-asia"
  | "western-asia"
  | "northern-africa"
  | "western-africa"
  | "middle-africa"
  | "eastern-africa"
  | "southern-africa"
  | "caribbean"
  | "central-america"
  | "northern-america"
  | "south-america"
  | "australia-nz"
  | "melanesia"
  | "micronesia"
  | "polynesia";

export type CategoryId = "world" | ContinentId | "central-asia" | "cis";

export const CATEGORIES: CategoryId[] = [
  "world",
  "europe",
  "asia",
  "africa",
  "north-america",
  "south-america",
  "oceania",
  "central-asia",
  "cis",
];

export type Difficulty = 1 | 2 | 3;

export type Localized = Record<Locale, string>;

export interface Country {
  /** Lower-case ISO 3166-1 alpha-2 code, also used as the unique id. */
  id: string;
  iso2: string;
  iso3: string;
  names: Localized;
  capital: Localized;
  continent: ContinentId;
  region: RegionId;
  /** Path of the SVG flag relative to the site root (without base path). */
  flag: string;
  difficulty: Difficulty;
  aliases: string[];
  fact: Localized;
}

export type ModeId = "unlimited" | "classic" | "kids" | "expert" | "speed" | "continents";

export const MODES: ModeId[] = ["unlimited", "classic", "kids", "expert", "speed", "continents"];

export type FragmentSize = "large" | "medium" | "small";

export type HintId =
  | "fragment"
  | "enlarge"
  | "continent"
  | "firstLetter"
  | "capital"
  | "eliminate"
  | "fullFlag";

export const HINTS: HintId[] = [
  "fragment",
  "enlarge",
  "continent",
  "firstLetter",
  "capital",
  "eliminate",
  "fullFlag",
];

/** A revealed circle. x/y are fractions of the board width/height, r is a fraction of the board width. */
export interface Fragment {
  x: number;
  y: number;
  r: number;
}

export type RoundStatus = "playing" | "won" | "lost" | "skipped";

export type Theme = "light" | "dark" | "system";
