import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({ value, max = 100, className, indicatorClassName, label }: { value: number; max?: number; className?: string; indicatorClassName?: string; label?: string }) {
  const pct = max === 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div className={cn("h-full rounded-full bg-primary transition-[width] duration-500", indicatorClassName)} style={{ width: `${pct}%` }} />
    </div>
  );
}
