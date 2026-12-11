"use client";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BOARD_H, BOARD_W, toBoardPoint } from "@/lib/game/reveal";
import type { Fragment } from "@/lib/types";
import { asset, cn } from "@/lib/utils";
import { FlagMask } from "./FlagMask";

export interface GameBoardProps {
  /** Flag image path (relative to the site root). */
  flag: string;
  fragments: readonly Fragment[];
  /** Show the whole flag (round finished or "full flag" hint). */
  revealAll: boolean;
  interactive: boolean;
  onReveal: (point: { x: number; y: number }) => "revealed" | "inside" | "ignored";
  label: string;
  emptyHint: string;
  insideHint: string;
  loadingText: string;
  /** Changes on every new round (resets keyboard cursor & feedback). */
  roundKey: string;
  className?: string;
}

/** Faint question marks drawn on the cover. */
const MARKS = [
  [60, 60], [180, 40], [310, 70], [110, 150], [250, 140], [360, 170], [50, 250], [190, 240], [320, 260],
] as const;

export function GameBoard(props: GameBoardProps) {
  const { flag, fragments, revealAll, interactive, onReveal, label, emptyHint, insideHint, loadingText, roundKey, className } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.5 });
  const [keyboard, setKeyboard] = useState(false);
  const [pulse, setPulse] = useState<{ x: number; y: number; id: number } | null>(null);
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  // Preload the flag so pieces appear instantly.
  useEffect(() => {
    setLoaded(false);
    const img = new Image();
    img.onload = () => setLoaded(true);
    img.onerror = () => setLoaded(true);
    img.src = asset(flag);
  }, [flag]);

  useEffect(() => {
    setCursor({ x: 0.5, y: 0.5 });
    setPulse(null);
  }, [roundKey]);

  const fire = useCallback(
    (p: { x: number; y: number }) => {
      if (!interactive) return;
      const res = onReveal(p);
      if (res === "inside") setPulse({ ...p, id: Date.now() });
    },
    [interactive, onReveal],
  );

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    setKeyboard(false);
    fire(toBoardPoint(e.clientX, e.clientY, ref.current.getBoundingClientRect()));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.12 : 0.04;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[e.key]) {
      e.preventDefault();
      setKeyboard(true);
      const [dx, dy] = moves[e.key];
      setCursor((c) => ({ x: Math.min(1, Math.max(0, c.x + dx)), y: Math.min(1, Math.max(0, c.y + dy)) }));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setKeyboard(true);
      fire(cursor);
    }
  };

  return (
    <div
      ref={ref}
      role="application"
      aria-roledescription="flag board"
      aria-label={label}
      tabIndex={interactive ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onBlur={() => setKeyboard(false)}
      data-testid="game-board"
      data-fragments={fragments.length}
      className={cn(
        "group relative mx-auto aspect-[4/3] w-full select-none overflow-hidden rounded-2xl bg-cover-pattern ring-1 ring-black/5 dark:ring-white/10",
        interactive ? "cursor-crosshair" : "cursor-default",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40",
        className,
      )}
      // Keep the board, status bar and answer field on one laptop screen.
      style={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent", maxWidth: "max(280px, calc((100svh - 300px) * 4 / 3))" }}
    >
      <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        {/* cover decoration */}
        <g fill="var(--cover-mark)" fontFamily="var(--font-display)" fontWeight="800" fontSize="44" textAnchor="middle">
          {MARKS.map(([x, y], i) => (
            <text key={i} x={x} y={y} dominantBaseline="middle" transform={`rotate(${i % 2 ? 8 : -8} ${x} ${y})`}>
              ?
            </text>
          ))}
        </g>
        <FlagMask id={`m${uid}`} href={asset(flag)} fragments={fragments} revealAll={revealAll} reduced={!!reduced} />
        {/* keyboard cursor */}
        {keyboard && interactive && (
          <g pointerEvents="none">
            <circle cx={cursor.x * BOARD_W} cy={cursor.y * BOARD_H} r={14} fill="none" stroke="var(--brand)" strokeWidth={2.5} />
            <circle cx={cursor.x * BOARD_W} cy={cursor.y * BOARD_H} r={2.5} fill="var(--brand)" />
          </g>
        )}
        {pulse && (
          <motion.circle
            key={pulse.id}
            cx={pulse.x * BOARD_W}
            cy={pulse.y * BOARD_H}
            fill="none"
            stroke="white"
            strokeWidth={2}
            initial={{ r: 6, opacity: 0.9 }}
            animate={{ r: 28, opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </svg>

      {interactive && fragments.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
          <span className="rounded-full bg-card/90 px-4 py-2 text-center text-sm font-semibold text-foreground shadow-sm backdrop-blur">
            {loaded ? emptyHint : loadingText}
          </span>
        </div>
      )}
      {pulse && (
        <div key={pulse.id} className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-4 animate-in fade-in-0">
          <span className="rounded-full bg-card/90 px-3 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm">{insideHint}</span>
        </div>
      )}
    </div>
  );
}
