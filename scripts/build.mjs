import { mkdir, rm, cp, copyFile } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("src", "dist/src", { recursive: true });
await cp("public", "dist", { recursive: true });
await copyFile("index.html", "dist/index.html");
console.log("Built dependency-free static site in dist/");
// Versioned offline cache. Everything needed to play is served from this origin.
const { readdir, writeFile, readFile } = await import("node:fs/promises");
const { createHash } = await import("node:crypto");
async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...(await files(p)));
    else out.push(p);
  }
  return out;
}
const assets = (await files("dist")).filter((p) => !p.endsWith("sw.js"));
const hash = createHash("sha256");
for (const path of assets.sort()) hash.update(await readFile(path));
const cacheName = `soft-reset-${hash.digest("hex").slice(0, 12)}`;
await writeFile(
  "dist/sw.js",
  `const CACHE=${JSON.stringify(cacheName)};\nconst ASSETS=${JSON.stringify(["./", ...assets.map((p) => "./" + p.slice(5))])};\nself.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});\nself.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('soft-reset-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});\nself.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});\n`,
);
console.log(`Offline cache ${cacheName}: ${assets.length} assets`);
