import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:4174");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
  });
  await context.setOffline(true);
  await page.reload();
  await page.locator(".game-card").first().waitFor();
  assert.equal(await page.locator(".game-card").count(), 10);
  for (const id of [
    "bubble-pop",
    "water-sort",
    "sand-garden",
    "jelly-squish",
    "tile-garden",
    "fruit-slice",
    "clean-slate",
    "domino-flow",
    "ripple-pond",
    "soft-spin",
  ]) {
    await page.goto(`http://127.0.0.1:4174/#play/${id}`);
    await page.locator(".game-stage,canvas").waitFor();
    assert.equal(await page.locator(".game-loading").count(), 0);
  }
  await page.goto("http://127.0.0.1:4174/#play/water-sort");
  await page
    .getByRole("button", { name: "A little hint", exact: true })
    .click();
  await page.getByText("Try tube 1 into tube 3.", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS: all ten games and the hint worker load and run with the network offline after caching.",
  );
} finally {
  await browser.close();
}
