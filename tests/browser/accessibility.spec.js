import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const route of [
  "",
  "bubble-pop",
  "water-sort",
  "tile-garden",
  "ripple-pond",
])
  test(`accessible structure and contrast: ${route || "home"}`, async ({
    page,
  }) => {
    await page.goto(route ? `/#play/${route}` : "/");
    if (route) await page.locator(".game-stage,canvas").waitFor();
    else await page.locator(".game-card").first().waitFor();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  });
