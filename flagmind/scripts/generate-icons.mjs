// Renders the PNG icons, favicon and Open Graph image from public/icon.svg.
// Run once after changing the logo: `node scripts/generate-icons.mjs` (needs Playwright + Chromium).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const root = join(import.meta.dirname, "..");
const pub = join(root, "public");
const svg = readFileSync(join(pub, "icon.svg"), "utf8");
const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
mkdirSync(join(pub, "icons"), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

async function shot(html, w, h, file) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<!doctype html><html><body style="margin:0">${html}</body></html>`);
  await page.waitForLoadState("networkidle");
  const buf = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
  writeFileSync(file, buf);
  return buf;
}

const plain = (s) => `<img src="${dataUrl}" width="${s}" height="${s}" style="display:block">`;
// Maskable: full-bleed navy background, logo inside the 80% safe zone.
const maskable = (s) =>
  `<div style="width:${s}px;height:${s}px;background:#172554;display:flex;align-items:center;justify-content:center"><img src="${dataUrl}" width="${Math.round(s * 0.72)}" height="${Math.round(s * 0.72)}"></div>`;

await shot(plain(192), 192, 192, join(pub, "icons/icon-192.png"));
await shot(plain(512), 512, 512, join(pub, "icons/icon-512.png"));
await shot(maskable(512), 512, 512, join(pub, "icons/maskable-512.png"));
await shot(maskable(180), 180, 180, join(pub, "apple-touch-icon.png"));

// favicon.ico: an ICO container holding 32×32 and 16×16 PNGs.
const ico = [await shot(plain(32), 32, 32, "/dev/null"), await shot(plain(16), 16, 16, "/dev/null")];
const sizes = [32, 16];
const header = Buffer.alloc(6 + 16 * ico.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(ico.length, 4);
let offset = header.length;
ico.forEach((png, i) => {
  const o = 6 + i * 16;
  header.writeUInt8(sizes[i], o);
  header.writeUInt8(sizes[i], o + 1);
  header.writeUInt16LE(1, o + 4);
  header.writeUInt16LE(32, o + 6);
  header.writeUInt32LE(png.length, o + 8);
  header.writeUInt32LE(offset, o + 12);
  offset += png.length;
});
writeFileSync(join(pub, "favicon.ico"), Buffer.concat([header, ...ico]));

// Open Graph image (1200×630) with a few real flags peeking through round fragments.
const flagImg = (c) => `data:image/svg+xml;base64,${readFileSync(join(pub, "flags", `${c}.svg`)).toString("base64")}`;
const og = `
<div style="width:1200px;height:630px;background:linear-gradient(135deg,#0F172A,#172554 60%,#1e3a8a);font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;padding:0 80px;box-sizing:border-box;gap:60px">
  <div style="flex:1">
    <div style="display:flex;align-items:center;gap:20px"><img src="${dataUrl}" width="88" height="88"><span style="font-size:64px;font-weight:800;letter-spacing:-1px">Flag<span style="color:#60a5fa">Mind</span></span></div>
    <p style="font-size:34px;line-height:1.3;margin:36px 0 0;color:#cbd5e1;max-width:560px">Open fragments of a hidden flag and guess the country. 195 flags · 4 languages · offline.</p>
  </div>
  <div style="position:relative;width:440px;height:330px;border-radius:28px;overflow:hidden;background:repeating-linear-gradient(135deg,#e7e2d6 0 14px,#dcd6c8 14px 16px)">
    <svg width="440" height="330" viewBox="0 0 440 330" style="position:absolute;inset:0"><defs><mask id="m"><circle cx="120" cy="110" r="70" fill="#fff"/><circle cx="300" cy="200" r="90" fill="#fff"/><circle cx="210" cy="280" r="40" fill="#fff"/></mask></defs><image href="${flagImg("uz")}" width="440" height="330" preserveAspectRatio="none" mask="url(#m)"/></svg>
  </div>
</div>`;
await shot(og, 1200, 630, join(pub, "og.png"));

await browser.close();
console.log("icons written");
