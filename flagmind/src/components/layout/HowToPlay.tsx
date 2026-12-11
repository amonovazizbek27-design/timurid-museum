"use client";
import { create } from "zustand";
import { CircleHelp, Keyboard, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useI18n } from "@/hooks/use-i18n";
import { useSettings } from "@/lib/store/settings";

export const useHowTo = create<{ open: boolean; setOpen: (v: boolean) => void }>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function HowToPlayButton() {
  const { d } = useI18n();
  const setOpen = useHowTo((s) => s.setOpen);
  return (
    <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label={d.nav.howToPlay} title={d.nav.howToPlay}>
      <CircleHelp />
    </Button>
  );
}

export function HowToPlayDialog() {
  const { d } = useI18n();
  const { open, setOpen } = useHowTo();
  const hydrated = useHydrated();
  const seen = useSettings((s) => s.seenHowTo);
  const setSettings = useSettings((s) => s.set);
  // Show the rules once, on the very first visit.
  useEffect(() => {
    if (hydrated && !seen) setOpen(true);
  }, [hydrated, seen, setOpen]);
  const onOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v && !seen) setSettings({ seenHowTo: true });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={d.common.close}>
        <DialogHeader>
          <DialogTitle>{d.howto.title}</DialogTitle>
          <DialogDescription>{d.app.tagline}</DialogDescription>
        </DialogHeader>
        <ol className="grid gap-3">
          {d.howto.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <div className="flex gap-3 rounded-xl bg-muted p-3 text-sm leading-relaxed">
          <Trophy className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>{d.howto.scoring}</p>
        </div>
        <div className="flex gap-3 rounded-xl bg-muted p-3 text-sm leading-relaxed">
          <Keyboard className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>{d.howto.keyboard}</p>
        </div>
        <Button onClick={() => onOpenChange(false)} className="justify-self-end" data-testid="howto-ok">
          {d.howto.gotIt}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
