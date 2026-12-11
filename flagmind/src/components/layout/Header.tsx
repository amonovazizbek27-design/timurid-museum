"use client";
import Link from "next/link";
import { BarChart3, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeButton } from "@/components/game/ModeSelector";
import { useI18n } from "@/hooks/use-i18n";
import { HowToPlayButton } from "./HowToPlay";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { MobileNavigation, Navigation } from "./Navigation";
import { ThemeSwitcher } from "./ThemeSwitcher";

export function Header() {
  const { d } = useI18n();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:px-4">
        <Link href="/" className="mr-1 rounded-lg" aria-label={`FlagMind — ${d.nav.home}`}>
          <Logo />
        </Link>
        <Navigation className="ml-3 hidden lg:flex" />
        <div className="ml-auto flex items-center gap-0.5">
          <ModeButton />
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/statistics/" aria-label={d.nav.statistics} title={d.nav.statistics}>
              <BarChart3 />
            </Link>
          </Button>
          <LanguageSwitcher />
          <ThemeSwitcher className="hidden sm:inline-flex" />
          <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex">
            <Link href="/settings/" aria-label={d.nav.settings} title={d.nav.settings}>
              <Settings />
            </Link>
          </Button>
          <HowToPlayButton />
          <MobileNavigation />
        </div>
      </div>
    </header>
  );
}
