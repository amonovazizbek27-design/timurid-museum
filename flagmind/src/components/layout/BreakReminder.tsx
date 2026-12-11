"use client";
import { Coffee } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/hooks/use-i18n";
import { useSettings } from "@/lib/store/settings";

/**
 * Optional, gentle break reminder. Counts only time while the page is visible and
 * can be switched off or set to 15/30/60 minutes in Settings.
 */
export function BreakReminder() {
  const { d, f } = useI18n();
  const minutes = useSettings((s) => s.breakMinutes);
  const [open, setOpen] = useState(false);
  const active = useRef(0);

  useEffect(() => {
    active.current = Number(sessionStorage.getItem("flagmind-active-ms") ?? 0);
  }, []);

  useEffect(() => {
    if (!minutes) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible" || open) return;
      active.current += 5000;
      sessionStorage.setItem("flagmind-active-ms", String(active.current));
      if (active.current >= minutes * 60_000) setOpen(true);
    }, 5000);
    return () => window.clearInterval(id);
  }, [minutes, open]);

  const close = () => {
    active.current = 0;
    sessionStorage.setItem("flagmind-active-ms", "0");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
      <DialogContent closeLabel={d.common.close} className="max-w-sm text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal/15 text-cyan-700 dark:text-cyan-300">
          <Coffee className="size-7" />
        </div>
        <DialogHeader className="items-center pr-0">
          <DialogTitle>{d.breakReminder.title}</DialogTitle>
          <DialogDescription>{f(d.breakReminder.body, { n: minutes })}</DialogDescription>
        </DialogHeader>
        <Button onClick={close}>{d.breakReminder.ok}</Button>
      </DialogContent>
    </Dialog>
  );
}
