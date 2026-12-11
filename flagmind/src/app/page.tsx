import { Game } from "@/components/game/Game";
import { HomeIntro, HomeFeatures } from "@/components/home/Home";

export default function HomePage() {
  return (
    <>
      <HomeIntro />
      <Game />
      <HomeFeatures />
    </>
  );
}
