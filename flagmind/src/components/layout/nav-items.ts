import { Award, BarChart3, BookOpen, Flag, Gamepad2, Home, LayoutGrid, Settings } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

export const NAV_ITEMS = [
  { href: "/", key: "home", icon: Home },
  { href: "/play/", key: "play", icon: Gamepad2 },
  { href: "/modes/", key: "modes", icon: LayoutGrid },
  { href: "/learn/", key: "learn", icon: BookOpen },
  { href: "/flags/", key: "flags", icon: Flag },
  { href: "/statistics/", key: "statistics", icon: BarChart3 },
  { href: "/achievements/", key: "achievements", icon: Award },
  { href: "/settings/", key: "settings", icon: Settings },
] as const satisfies readonly { href: string; key: keyof Dictionary["nav"]; icon: unknown }[];
