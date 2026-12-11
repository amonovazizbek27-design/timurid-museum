"use client";
import { Segmented } from "@/components/ui/segmented";
import { useI18n } from "@/hooks/use-i18n";
import { MODE_CONFIG } from "@/lib/game/modes";
import { useSettings } from "@/lib/store/settings";
import type { FragmentSize, ModeId } from "@/lib/types";

/** Chooses the size of revealed fragments (fixed in Classic, Kids and Expert). */
export function DifficultySelector({ mode, onChange }: { mode: ModeId; onChange?: () => void }) {
  const { d } = useI18n();
  const size = useSettings((s) => s.fragmentSize);
  const set = useSettings((s) => s.set);
  const fixed = MODE_CONFIG[mode].fragmentSize !== null;
  return (
    <div className="grid gap-1.5">
      <span className="text-xs font-semibold text-muted-foreground">{d.fragment.label}</span>
      {fixed ? (
        <span className="text-sm text-muted-foreground">{d.fragment.fixed}</span>
      ) : (
        <Segmented<FragmentSize>
          label={d.fragment.label}
          value={size}
          size="sm"
          onChange={(v) => {
            set({ fragmentSize: v });
            onChange?.();
          }}
          options={(["large", "medium", "small"] as const).map((v) => ({ value: v, label: d.fragment[v] }))}
        />
      )}
    </div>
  );
}
