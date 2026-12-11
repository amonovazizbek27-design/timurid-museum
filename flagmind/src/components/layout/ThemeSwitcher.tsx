"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useSettings } from "@/lib/store/settings";
import type { Theme } from "@/lib/types";

const ORDER: Theme[] = ["light", "dark", "system"];

/** Cycles light → dark → system. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { d } = useI18n();
  const theme = useSettings((s) => s.theme);
  const set = useSettings((s) => s.set);
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={() => set({ theme: next })}
      aria-label={`${d.header.toggleTheme} (${d.header[theme]})`}
      title={`${d.header.theme}: ${d.header[theme]}`}
    >
      <Icon />
    </Button>
  );
}
