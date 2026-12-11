"use client";
import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { useHydration } from "@/hooks/use-hydrated";
import { LOCALE_LABELS } from "@/lib/i18n";
import { useGame } from "@/lib/store/game";
import { useProgress } from "@/lib/store/progress";
import { detectLocale, useSettings } from "@/lib/store/settings";
import { asset } from "@/lib/utils";

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useSettings((s) => s.theme);
  const motion = useSettings((s) => s.motion);
  const locale = useSettings((s) => s.locale);
  const setHydrated = useHydration((s) => s.setHydrated);

  // Read saved state from LocalStorage once, on the client.
  useEffect(() => {
    void Promise.all([useSettings.persist.rehydrate(), useProgress.persist.rehydrate(), useGame.persist.rehydrate()]).then(() => {
      const s = useSettings.getState();
      if (!s.localeChosen) s.set({ locale: detectLocale(navigator.languages ?? [navigator.language]) });
      setHydrated();
    });
  }, [setHydrated]);

  // Theme (light / dark / follow system)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0f172a" : "#f8fafc");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("motion-reduce", motion === "reduce");
    el.classList.toggle("motion-full", motion === "full");
  }, [motion]);

  useEffect(() => {
    document.documentElement.lang = LOCALE_LABELS[locale].htmlLang;
  }, [locale]);

  // Offline support (production builds only)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(asset("/sw.js"), { scope: asset("/") }).catch(() => {
      /* offline mode is optional */
    });
  }, []);

  return <MotionConfig reducedMotion={motion === "reduce" ? "always" : motion === "full" ? "never" : "user"}>{children}</MotionConfig>;
}
