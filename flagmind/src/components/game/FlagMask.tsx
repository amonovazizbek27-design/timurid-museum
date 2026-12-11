"use client";
import { motion } from "motion/react";
import { BOARD_H, BOARD_W } from "@/lib/game/reveal";
import type { Fragment } from "@/lib/types";
import { RevealFragment, RevealRing } from "./RevealFragment";

/**
 * Renders the real flag through an SVG <mask>. Only the circles listed in `fragments`
 * (in board-relative coordinates) are white in the mask, so exactly those areas of the
 * actual flag image become visible. Because coordinates are relative, the open pieces
 * stay in place when the board is resized.
 */
export function FlagMask({
  id,
  href,
  fragments,
  revealAll,
  reduced,
}: {
  id: string;
  href: string;
  fragments: readonly Fragment[];
  revealAll: boolean;
  reduced: boolean;
}) {
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={BOARD_W} height={BOARD_H}>
          <rect width={BOARD_W} height={BOARD_H} fill="black" />
          {fragments.map((f, i) => (
            <RevealFragment key={i} fragment={f} reduced={reduced} />
          ))}
          <motion.rect
            width={BOARD_W}
            height={BOARD_H}
            fill="white"
            initial={false}
            animate={{ opacity: revealAll ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.7, ease: "easeOut" }}
          />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        {/* backdrop for flags with transparent areas (e.g. Nepal) */}
        <rect width={BOARD_W} height={BOARD_H} fill="var(--card)" />
        <image href={href} width={BOARD_W} height={BOARD_H} preserveAspectRatio="xMidYMid meet" data-testid="flag-image" />
      </g>
      {!revealAll && fragments.map((f, i) => <RevealRing key={i} fragment={f} reduced={reduced} />)}
    </>
  );
}
