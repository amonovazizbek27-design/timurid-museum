"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { checkAchievements, emptyProgress, type ProgressState } from "@/lib/game/progress";

interface ProgressActions {
  /** Applies a pure update and checks achievements. Returns newly unlocked achievement ids. */
  apply: (fn: (p: ProgressState) => ProgressState) => string[];
  replace: (p: ProgressState) => void;
  reset: () => void;
}

export const useProgress = create<ProgressState & ProgressActions>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),
      apply: (fn) => {
        const { apply: _a, replace: _r, reset: _x, ...current } = get();
        const updated = fn(current);
        const { progress, unlocked } = checkAchievements(updated);
        set(progress);
        if (unlocked.length) {
          for (const id of unlocked) useAchievementToasts.getState().push(id);
        }
        return unlocked;
      },
      replace: (p) => set({ ...emptyProgress(), ...p }),
      reset: () => set(emptyProgress()),
    }),
    {
      name: "flagmind-progress",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ apply: _a, replace: _r, reset: _x, ...rest }) => rest,
      merge: (persisted, current) => ({ ...current, ...emptyProgress(), ...(persisted as Partial<ProgressState>) }),
    },
  ),
);

export function progressSnapshot(): ProgressState {
  const { apply: _a, replace: _r, reset: _x, ...p } = useProgress.getState();
  return p;
}

/** Queue of freshly unlocked achievements, shown as toasts (not persisted). */
export const useAchievementToasts = create<{ queue: string[]; push: (id: string) => void; shift: () => void }>()((set) => ({
  queue: [],
  push: (id) => set((s) => ({ queue: [...s.queue, id] })),
  shift: () => set((s) => ({ queue: s.queue.slice(1) })),
}));
