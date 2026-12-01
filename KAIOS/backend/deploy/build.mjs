import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, cp, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "../../.."),
  out = resolve(import.meta.dirname, "../.candidate");
await mkdir(out, { recursive: true });
await build({
  entryPoints: [resolve(import.meta.dirname, "worker.mjs")],
  outfile: out + "/worker.mjs",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
});
await cp(
  resolve(root, "KAIOS/backend/web"),
  out + "/public/KAIOS/backend/web",
  { recursive: true },
);
const runtime = out + "/public/K線西遊記/temples/11520/runtime";
await mkdir(runtime, { recursive: true });
for (const f of ["player-life-runtime.mjs", "player-cloud-sync.mjs"])
  await cp(
    resolve(root, "K線西遊記/temples/11520/runtime", f),
    runtime + "/" + f,
  );
const temple = "K線西遊記/temples/20888";
for (const file of [
  temple + "/index.html",
  "K線西遊記/modules/kgen-game-core.css",
  "K線西遊記/modules/kgen-game-core.js",
  "K線西遊記/modules/universe-runtime/organ-economy.js",
  "K線西遊記/modules/universe-runtime/temple-hub.js",
]) {
  await cp(resolve(root, file), resolve(out, "public", file));
}
const html = (
  await readFile(resolve(out, "public", temple, "index.html"), "utf8")
).replace(/\r\n?/g, "\n");
// Hash the inline code as HTML parsers see it, including whitespace, on every build.
function contentHashes(tags) {
  return Array.from(
    html.matchAll(tags),
    ([, body]) =>
      "'sha256-" + createHash("sha256").update(body).digest("base64") + "'",
  ).join(" ");
}
const scripts = contentHashes(
  /<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi,
);
const styles = contentHashes(/<style\b[^>]*>([\s\S]*?)<\/style>/gi);
const restrictions =
  "connect-src 'self'; object-src 'none'; frame-ancestors 'none'";
const defaultPolicy =
  "default-src 'self'; script-src 'self'; style-src 'self'; " + restrictions;
// Only this legacy temple sets individual HUD colors and positions with style attributes.
const templePolicy = `default-src 'self'; script-src 'self' ${scripts}; style-src 'self' ${styles}; style-src-attr 'unsafe-inline'; ${restrictions}`;
await writeFile(
  out + "/public/_redirects",
  "/ /KAIOS/backend/web/index.html 302\n/recovery /KAIOS/backend/web/index.html 302\n",
);
await writeFile(
  out + "/public/_headers",
  `/*\n  Content-Security-Policy: ${defaultPolicy}\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n\n/${encodeURI(temple)}/*\n  ! Content-Security-Policy\n  Content-Security-Policy: ${templePolicy}\n`,
);
console.log("Deployment candidate built locally. No deployment performed.");
