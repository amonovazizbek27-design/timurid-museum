import type { NextConfig } from "next";

/**
 * Static export: the whole game runs in the browser, so the site can be hosted on
 * Vercel, Netlify, GitHub Pages, Cloudflare Pages or any static web server.
 * Set NEXT_PUBLIC_BASE_PATH (e.g. "/flagmind") when serving from a sub-folder.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
