import type { Metadata } from "next";
import { Game } from "@/components/game/Game";

export const metadata: Metadata = {
  title: "Play",
  description: "Guess the flag from small revealed fragments. Unlimited rounds, free hints, no ads.",
  alternates: { canonical: "/play/" },
};

export default function PlayPage() {
  return <Game />;
}
