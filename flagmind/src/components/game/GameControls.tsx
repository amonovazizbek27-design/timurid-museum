"use client";
import { ArrowRight, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

export function GameControls({ playing, onSkip, onNext }: { playing: boolean; onSkip: () => void; onNext: () => void }) {
  const { d } = useI18n();
  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={onSkip} disabled={!playing} className="flex-1 sm:flex-none" data-testid="skip">
        <SkipForward /> {d.controls.skip}
      </Button>
      <Button variant={playing ? "secondary" : "default"} onClick={onNext} disabled={playing} className="flex-1 sm:flex-none" data-testid="next">
        {d.controls.next} <ArrowRight />
      </Button>
    </div>
  );
}
