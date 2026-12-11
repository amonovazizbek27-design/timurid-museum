// Minimal static file server for the exported site in out/ (no dependencies).
// Usage: npm run build && npm start   →  http://localhost:3000
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "out");
const port = Number(process.env.PORT) || 3000;
const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
};

if (!existsSync(root)) {
  console.error("out/ not found — run `npm run build` first.");
  process.exit(1);
}

createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url || "/", "http://x").pathname);
  if (base && path.startsWith(base)) path = path.slice(base.length) || "/";
  let file = normalize(join(root, path));
  if (!file.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  let status = 200;
  if (!existsSync(file)) {
    // Directory URL without a trailing slash → redirect, otherwise 404 page.
    if (existsSync(join(root, path, "index.html"))) {
      res.writeHead(308, { Location: `${base}${path}/` }).end();
      return;
    }
    file = join(root, "404.html");
    status = 404;
  }
  const headers = { "Content-Type": TYPES[extname(file)] || "application/octet-stream" };
  if (file.includes(`${join("_next", "static")}`)) headers["Cache-Control"] = "public, max-age=31536000, immutable";
  else headers["Cache-Control"] = "no-cache";
  res.writeHead(status, headers);
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`FlagMind: http://localhost:${port}${base}/`));
