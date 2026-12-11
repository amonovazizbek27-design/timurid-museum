"use client";
import { create } from "zustand";

/** Becomes true once the persisted stores have been read from LocalStorage. */
export const useHydration = create<{ hydrated: boolean; setHydrated: () => void }>()((set) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
}));

export function useHydrated(): boolean {
  return useHydration((s) => s.hydrated);
}
