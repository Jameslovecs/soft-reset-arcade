import { test, expect } from "@playwright/test";
import { waterHint, pour, sorted, waterPuzzles } from "../../src/mechanics.js";
const ids = [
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
];
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (err) => {
    throw err;
  });
});
test("home, filters, search, favorites, and persistence", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".game-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Slow focus", exact: true }).click();
  await expect(page.locator(".game-card")).toHaveCount(2);
  await page.getByRole("button", { name: "All games", exact: true }).click();
  await page.getByRole("searchbox").fill("pond");
  await expect(page.locator(".game-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Add Ripple Pond to favorites" })
    .click();
  await page.reload();
  await page.getByRole("button", { name: /My favorites/ }).click();
  await expect(page.locator(".game-card")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Play Ripple Pond", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Remove Ripple Pond from favorites" })
    .click();
  await expect(page.getByText("Keep a little calm close.")).toBeVisible();
});
for (const id of ids)
  test(`${id} opens, fits the screen, and leaves cleanly`, async ({ page }) => {
    await page.goto(`/#play/${id}`);
    await expect(page.locator(".game-stage,canvas")).toBeVisible();
    await expect(page.locator(".game-loading")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("link", { name: "Back to the playroom" }).click();
    await expect(page.locator(".game-card")).toHaveCount(10);
    await expect(page.locator("canvas")).toHaveCount(0);
  });
test("Bubble Pop completes a board and flips to fresh bubbles", async ({
  page,
}) => {
  await page.goto("/#play/bubble-pop");
  for (let i = 1; i <= 36; i++)
    await page
      .getByRole("button", { name: `Bubble ${i}`, exact: true })
      .click();
  await expect(page.locator(".game-stat")).toContainText("36 / 36");
  await page.getByRole("button", { name: "Flip board", exact: true }).click();
  await expect(page.locator(".bubble.popped")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Bubble 1", exact: true })
    .press("Space");
  await expect(page.locator(".game-stat")).toContainText("1 / 36");
});
test("Water Sort can be solved, undone, advanced, and resumed", async ({
  page,
}) => {
  await page.goto("/#play/water-sort");
  await page
    .getByRole("button", { name: "A little hint", exact: true })
    .click();
  await expect(page.locator(".game-stat")).toContainText("Try tube");
  let state = waterPuzzles[0].map((t) => [...t]);
  const first = waterHint(state);
  for (const i of first) await page.locator(".tube").nth(i).click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText("0 pours");
  while (!sorted(state)) {
    const move = waterHint(state);
    for (const i of move) await page.locator(".tube").nth(i).click();
    state = pour(state, ...move).tubes;
  }
  await expect(page.locator(".solved-banner")).toContainText("lovely feeling");
  await page.getByRole("button", { name: "Next level", exact: true }).click();
  await expect(page.locator(".level-label")).toHaveText("LEVEL 2");
  await page.reload();
  await expect(page.locator(".level-label")).toHaveText("LEVEL 2");
});
test("Sand Garden pours, undoes, and clears", async ({ page }) => {
  await page.goto("/#play/sand-garden");
  await page.locator("canvas").press("Space");
  await expect(page.locator(".game-stat")).toContainText("grains poured");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.locator(".game-stat")).toHaveText("One little step back.");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText("fresh canvas");
});
test("Jelly Squish reacts to a squish", async ({ page }) => {
  await page.goto("/#play/jelly-squish");
  await page
    .getByRole("button", { name: "Give it a squish", exact: true })
    .click();
  await expect(page.locator(".game-stat")).toContainText("1 squish");
  await page.getByRole("button", { name: "Color 3", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Color 3", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("Tile Garden moves, undoes exactly, and resumes", async ({ page }) => {
  await page.goto("/#play/tile-garden");
  const initial = await page.locator(".merge-cell").allTextContents();
  for (const d of ["Left", "Up", "Right", "Down"]) {
    await page
      .getByRole("button", { name: `Move ${d.toLowerCase()}`, exact: true })
      .click();
    if (
      await page.getByRole("button", { name: "Undo", exact: true }).isEnabled()
    )
      break;
  }
  await expect(
    page.getByRole("button", { name: "Undo", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await page.locator(".merge-cell").allTextContents()).toEqual(initial);
  await page.locator(".merge-board").press("ArrowLeft");
  const current = await page.locator(".merge-cell").allTextContents();
  await page.reload();
  await expect(page.locator(".merge-cell")).toHaveCount(16);
  expect(await page.locator(".merge-cell").allTextContents()).toEqual(current);
});
test("Fruit Slice records slices and resets", async ({ page }) => {
  await page.goto("/#play/fruit-slice");
  await page.getByRole("button", { name: "Slice", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText("fresh slices");
  await page.getByRole("button", { name: "Fresh basket", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText("fresh basket");
});
test("Clean Slate can finish a complete view", async ({ page }) => {
  await page.goto("/#play/clean-slate");
  const next = page.getByRole("button", { name: "Next view", exact: true });
  for (let i = 0; i < 100; i++) {
    await page
      .getByRole("button", { name: "Wipe a patch", exact: true })
      .click();
    if (await next.isEnabled()) break;
  }
  await expect(page.locator(".game-stat")).toContainText("100% clear");
  await next.click();
  await expect(page.locator(".game-stat")).toContainText("0% clear");
});
test("Domino Flow completes and resets", async ({ page }) => {
  await page.goto("/#play/domino-flow");
  await page.getByRole("button", { name: "Let it flow", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText("One lovely exhale", {
    timeout: 18000,
  });
  await page
    .getByRole("button", { name: "Stand them up", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Let it flow", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Draw your own", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Let it flow", exact: true }),
  ).toBeDisabled();
});
test("Ripple Pond responds and changes its environment", async ({ page }) => {
  await page.goto("/#play/ripple-pond");
  await page.locator("canvas").press("Space");
  await expect(page.locator(".game-stat")).toContainText("1 ripple");
  await page.getByRole("button", { name: "Feed the koi", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText(
    "leave a little something",
  );
  await page.getByRole("button", { name: "Dusk", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Daylight", exact: true }),
  ).toBeVisible();
});
test("Soft Spin spins and slows", async ({ page }) => {
  await page.goto("/#play/soft-spin");
  await page
    .getByRole("button", { name: "Give it a spin", exact: true })
    .click();
  await expect(page.locator(".game-stat")).toContainText("turn", {
    timeout: 5000,
  });
  await page.getByRole("button", { name: "Slow down", exact: true }).click();
  await expect(page.locator(".game-stat")).toContainText(
    /slower pace|Taking it slow/,
  );
});
test("sound preference persists and privacy dialog closes", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Turn sound on", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Turn sound off", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "About & privacy", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Back to the good stuff", exact: true })
    .click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("skip link preserves the current game", async ({ page }) => {
  await page.goto("/#play/bubble-pop");
  await page
    .getByRole("link", { name: "Skip to content", exact: true })
    .focus();
  await page
    .getByRole("link", { name: "Skip to content", exact: true })
    .press("Enter");
  await expect(page).toHaveURL(/#play\/bubble-pop$/);
  await expect(page.locator(".bubble")).toHaveCount(36);
});

test("touch controls pop, pour sand, and make ripples", async ({
  page,
  isMobile,
}) => {
  test.skip(
    !isMobile,
    "Touch-only path is covered by mobile browser profiles.",
  );
  await page.goto("/#play/bubble-pop");
  await page.getByRole("button", { name: "Bubble 1", exact: true }).tap();
  await expect(page.locator(".game-stat")).toContainText("1 / 36");
  await page.goto("/#play/sand-garden");
  await page.locator("canvas").tap();
  await expect(page.locator(".game-stat")).toContainText("grains poured");
  await page.goto("/#play/ripple-pond");
  await page.locator("canvas").tap();
  await expect(page.locator(".game-stat")).toContainText("1 ripple");
});
