"use client";
import { motion } from "motion/react";
import { BOARD_H, BOARD_W } from "@/lib/game/reveal";
import type { Fragment } from "@/lib/types";

const spring = { type: "spring", stiffness: 260, damping: 24 } as const;

/** One white circle inside the mask — the part of the flag it covers becomes visible. */
export function RevealFragment({ fragment, reduced }: { fragment: Fragment; reduced: boolean }) {
  const r = fragment.r * BOARD_W;
  return (
    <motion.circle
      cx={fragment.x * BOARD_W}
      cy={fragment.y * BOARD_H}
      fill="white"
      initial={reduced ? false : { r: 0 }}
      animate={{ r }}
      transition={reduced ? { duration: 0 } : spring}
      data-testid="fragment"
    />
  );
}

/** Thin outline that makes open fragments easy to see on light flags. */
export function RevealRing({ fragment, reduced }: { fragment: Fragment; reduced: boolean }) {
  const r = fragment.r * BOARD_W;
  return (
    <motion.circle
      cx={fragment.x * BOARD_W}
      cy={fragment.y * BOARD_H}
      fill="none"
      stroke="rgb(15 23 42 / 0.18)"
      strokeWidth={1}
      pointerEvents="none"
      initial={reduced ? false : { r: 0 }}
      animate={{ r }}
      transition={reduced ? { duration: 0 } : spring}
    />
  );
}
