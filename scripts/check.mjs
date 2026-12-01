import { readdir, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
async function check(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) await check(p);
    else if (/\.(m?js)$/.test(p))
      execFileSync(process.execPath, ["--check", p], { stdio: "inherit" });
  }
}
await check("src");
await check("scripts");
const html = await readFile("index.html", "utf8");
if (!html.includes('lang="en"'))
  throw new Error("Missing English document language");
console.log("JavaScript syntax and document checks passed.");
