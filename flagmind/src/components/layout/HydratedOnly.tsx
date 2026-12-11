"use client";
import { useHydrated } from "@/hooks/use-hydrated";

/** Renders children only after saved progress has been loaded (avoids flashing empty stats). */
export function HydratedOnly({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-64 animate-pulse rounded-2xl bg-muted" aria-busy="true" />;
  return <>{children}</>;
}
