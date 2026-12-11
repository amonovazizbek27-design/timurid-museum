"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { FragmentSize, Locale, Theme } from "@/lib/types";

export type MotionPref = "system" | "reduce" | "full";
export type BreakMinutes = 0 | 15 | 30 | 60;

export interface SettingsState {
  locale: Locale;
  localeChosen: boolean;
  theme: Theme;
  sound: boolean;
  motion: MotionPref;
  breakMinutes: BreakMinutes;
  autoNext: boolean;
  fragmentSize: FragmentSize;
  seenHowTo: boolean;
}

interface SettingsActions {
  set: (patch: Partial<SettingsState>) => void;
  setLocale: (locale: Locale) => void;
}

export const DEFAULT_SETTINGS: SettingsState = {
  locale: "en",
  localeChosen: false,
  theme: "system",
  sound: true,
  motion: "system",
  breakMinutes: 30,
  autoNext: true,
  fragmentSize: "medium",
  seenHowTo: false,
};

export const useSettings = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (patch) => set(patch),
      setLocale: (locale) => set({ locale, localeChosen: true }),
    }),
    {
      name: "flagmind-settings",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ set: _s, setLocale: _l, ...rest }) => rest,
    },
  ),
);

/** Picks a starting language from the browser when the player has not chosen one. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const raw of languages) {
    const l = raw.toLowerCase();
    if (l.startsWith("uz")) return l.includes("cyrl") ? "uz-Cyrl" : "uz";
    if (l.startsWith("ru") || l.startsWith("kk") || l.startsWith("ky") || l.startsWith("tg") || l.startsWith("be")) return "ru";
    if (l.startsWith("en")) return "en";
  }
  return "en";
}
