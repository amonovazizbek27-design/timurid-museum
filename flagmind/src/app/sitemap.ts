import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://flagmind.vercel.app";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "play", "modes", "learn", "flags", "statistics", "achievements", "settings", "about", "privacy"];
  return routes.map((r) => ({
    url: `${SITE_URL}${base}/${r ? `${r}/` : ""}`,
    changeFrequency: "monthly",
    priority: r === "" || r === "play" ? 1 : 0.6,
  }));
}
