import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${base}/`,
    name: "FlagMind — Guess the Flag",
    short_name: "FlagMind",
    description: "Free, ad-free flag guessing game. Unlimited rounds, 195 countries, works offline.",
    start_url: `${base}/play/`,
    scope: `${base}/`,
    display: "standalone",
    orientation: "any",
    background_color: "#f8fafc",
    theme_color: "#172554",
    lang: "en",
    categories: ["education", "games", "kids"],
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${base}/icons/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: `${base}/icon.svg`, sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Play", url: `${base}/play/` },
      { name: "Learn", url: `${base}/learn/` },
      { name: "Flags", url: `${base}/flags/` },
    ],
  };
}
