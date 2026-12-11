import { expect, test } from "@playwright/test";
import { prepare, waitForGame } from "./helpers";

const ROUTES = ["/", "/play/", "/modes/", "/learn/", "/flags/", "/statistics/", "/achievements/", "/settings/", "/about/", "/privacy/"];

for (const width of [320, 375, 768]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await prepare(page);
    for (const r of ROUTES) {
      await page.goto(r);
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, r).toBeLessThanOrEqual(0);
    }
  });
}

test("touch: tapping the board opens a fragment", async ({ browser }) => {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await prepare(page);
  await page.goto("/play/");
  await waitForGame(page);
  const box = (await page.getByTestId("game-board").boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "1");
  await ctx.close();
});
