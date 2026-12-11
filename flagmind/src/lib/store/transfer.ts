"use client";
import { emptyProgress, type ProgressState } from "@/lib/game/progress";
import { gameSnapshot, initialGameData, useGame, type GameData } from "./game";
import { progressSnapshot, useProgress } from "./progress";
import { DEFAULT_SETTINGS, useSettings, type SettingsState } from "./settings";

export interface ExportFile {
  app: "FlagMind";
  format: 1;
  exportedAt: string;
  settings: SettingsState;
  game: GameData;
  progress: ProgressState;
}

export function buildExport(): ExportFile {
  const { set: _s, setLocale: _l, ...settings } = useSettings.getState();
  return {
    app: "FlagMind",
    format: 1,
    exportedAt: new Date().toISOString(),
    settings,
    game: gameSnapshot(),
    progress: progressSnapshot(),
  };
}

export function downloadExport(): void {
  const data = JSON.stringify(buildExport(), null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `flagmind-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** Validates and applies an export file. Throws on invalid input. */
export function applyImport(text: string): void {
  const data = JSON.parse(text) as unknown;
  if (!isObject(data) || data.app !== "FlagMind" || !isObject(data.progress)) {
    throw new Error("Not a FlagMind export");
  }
  const progress = { ...emptyProgress(), ...(data.progress as Partial<ProgressState>) };
  if (typeof progress.roundsPlayed !== "number" || !isObject(progress.countries)) throw new Error("Invalid progress");
  useProgress.getState().replace(progress);
  if (isObject(data.game)) useGame.getState().replace(data.game as Partial<GameData>);
  if (isObject(data.settings)) useSettings.getState().set({ ...DEFAULT_SETTINGS, ...(data.settings as Partial<SettingsState>) });
}

export function resetProgress(): void {
  useProgress.getState().reset();
  useGame.getState().replace(initialGameData());
}
