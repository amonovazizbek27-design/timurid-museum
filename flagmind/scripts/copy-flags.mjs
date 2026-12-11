/**
 * Copies the 195 flag SVGs used by the game from the MIT-licensed `flag-icons` package
 * into public/flags and optimises them with SVGO. Run with `npm run flags:copy`.
 * The output is committed, so the site never depends on a third-party CDN.
 */
import fs from "node:fs";
import path from "node:path";
import { optimize } from "svgo";

const root = path.resolve(import.meta.dirname, "..");
const raw = fs.readFileSync(path.join(root, "src/data/countries.raw.ts"), "utf8");
const codes = [...raw.matchAll(/^ {2}\["([a-z]{2})", "[A-Z]{3}"/gm)].map((m) => m[1]);
const src = path.join(root, "node_modules/flag-icons/flags/4x3");
const dest = path.join(root, "public/flags");
fs.mkdirSync(dest, { recursive: true });

let before = 0;
let after = 0;
for (const code of codes) {
  const input = fs.readFileSync(path.join(src, `${code}.svg`), "utf8");
  const { data } = optimize(input, {
    multipass: true,
    plugins: [
      { name: "preset-default", params: { overrides: { cleanupIds: { minify: true } } } },
      { name: "prefixIds", params: { prefix: `f-${code}` } },
    ],
  });
  before += input.length;
  after += data.length;
  fs.writeFileSync(path.join(dest, `${code}.svg`), data);
}
fs.copyFileSync(path.join(root, "node_modules/flag-icons/LICENSE"), path.join(dest, "LICENSE.txt"));
console.log(`Copied ${codes.length} flags: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`);
