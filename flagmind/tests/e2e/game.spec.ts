import { expect, test } from "@playwright/test";
import { clickBoard, guess, nameOf, pickMode, prepare, round, waitForGame } from "./helpers";

test.describe("core game (Unlimited)", () => {
  test("reveals real flag fragments, re-clicking is free, correct answer wins", async ({ page }) => {
    const errors = await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    const board = page.getByTestId("game-board");
    await expect(board).toHaveAttribute("data-fragments", "0");
    await expect(page.getByTestId("points")).toHaveText("1,000");

    await clickBoard(page, 0.3, 0.4);
    await expect(board).toHaveAttribute("data-fragments", "1");
    await expect(page.getByTestId("points")).toHaveText("1,000"); // first fragment is free
    // The fragment shows the real flag image through an SVG mask.
    const r = await round(page);
    await expect(page.getByTestId("flag-image")).toHaveAttribute("href", new RegExp(`/flags/${r.countryId}\\.svg$`));
    await expect(page.getByTestId("fragment")).toHaveCount(1);

    await clickBoard(page, 0.7, 0.6);
    await expect(board).toHaveAttribute("data-fragments", "2");
    await expect(page.getByTestId("points")).toHaveText("900");

    // Clicking inside an open piece changes nothing.
    await clickBoard(page, 0.7, 0.6);
    await clickBoard(page, 0.71, 0.61);
    await expect(board).toHaveAttribute("data-fragments", "2");
    await expect(page.getByTestId("points")).toHaveText("900");

    // Stored coordinates are fractions of the board.
    const stored = await round(page);
    expect(stored.fragments[0].x).toBeCloseTo(0.3, 1);
    expect(stored.fragments[0].y).toBeCloseTo(0.4, 1);

    await guess(page, nameOf(r.countryId));
    const result = page.getByTestId("game-result");
    await expect(result).toBeVisible();
    await expect(result).toHaveAttribute("data-status", "won");
    await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId));
    await expect(page.getByTestId("result-points")).toContainText("900");
    await page.getByTestId("next-flag").click();
    await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "0");
    expect((await round(page)).countryId).not.toBe(r.countryId);
    expect(errors).toEqual([]);
  });

  test("wrong answers cost 20% once; Unlimited never ends the round", async ({ page }) => {
    await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    const r = await round(page);
    const wrong = ["fr", "jp", "br", "ca", "kz", "it", "de"].filter((id) => id !== r.countryId && !(r.countryId === "td" && id === "ro"));
    await guess(page, nameOf(wrong[0]));
    await expect(page.getByTestId("points")).toHaveText("800");
    await expect(page.getByTestId("attempts")).toHaveText("1");
    // Same answer again is not charged.
    await guess(page, nameOf(wrong[0]));
    await expect(page.getByTestId("points")).toHaveText("800");
    await expect(page.getByTestId("feedback")).toContainText(/already/i);
    for (const id of wrong.slice(1)) await guess(page, nameOf(id));
    await expect(page.getByTestId("attempts")).toHaveText(String(wrong.length));
    await expect(page.getByTestId("game-result")).toHaveCount(0);
  });

  test("search: typo tolerance, keyboard navigation and no flags in suggestions", async ({ page }) => {
    await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    const input = page.getByTestId("country-input");
    await input.fill("Germny");
    const list = page.getByRole("listbox");
    await expect(list.getByRole("option").first()).toContainText("Germany");
    await expect(list.locator("img, svg image")).toHaveCount(0);
    await input.fill("uzb");
    await expect(list.getByRole("option").first()).toContainText("Uzbekistan");
    await input.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-activedescendant", /.+/);
  });

  test("progress survives a page reload", async ({ page }) => {
    await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    await clickBoard(page, 0.2, 0.2);
    await clickBoard(page, 0.8, 0.8);
    await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "2");
    const before = await round(page);
    await page.reload();
    await waitForGame(page);
    await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "2");
    const after = await round(page);
    expect(after.id).toBe(before.id);
    expect(after.countryId).toBe(before.countryId);
  });

  test("skip shows the answer; hints work and are free", async ({ page }) => {
    await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    const r = await round(page);
    await page.getByTestId("hint-fragment").click();
    await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "1");
    await page.getByTestId("hint-continent").click();
    await page.getByTestId("hint-firstLetter").click();
    await expect(page.getByTestId("hint-chips")).toContainText(nameOf(r.countryId)[0]);
    await expect(page.getByTestId("points")).toHaveText("1,000");
    await page.getByTestId("skip").click();
    await expect(page.getByTestId("game-result")).toHaveAttribute("data-status", "skipped");
    await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId));
  });

  test("plays 40 rounds in a row without repeats or errors", async ({ page }) => {
    test.setTimeout(120_000);
    const errors = await prepare(page);
    await page.goto("/play/");
    await waitForGame(page);
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const r = await round(page);
      expect(seen.has(r.countryId)).toBe(false);
      seen.add(r.countryId);
      if (i % 2) {
        await clickBoard(page, 0.5, 0.5);
        await guess(page, nameOf(r.countryId));
      } else {
        await page.getByTestId("skip").click();
      }
      await page.getByTestId("next-flag").click();
      await expect(page.getByTestId("level")).toHaveText(String(i + 2));
    }
    await page.goto("/statistics/");
    await expect(page.getByTestId("stats-rounds")).toContainText("40");
    expect(errors).toEqual([]);
  });
});

test.describe("modes", () => {
  test("Classic: wrong answers end the round after 5", async ({ page }) => {
    await prepare(page);
    await pickMode(page, "classic");
    await waitForGame(page);
    const r = await round(page);
    expect(r.mode).toBe("classic");
    const wrong = ["fr", "jp", "br", "ca", "kz", "it"].filter((id) => id !== r.countryId).slice(0, 5);
    for (const id of wrong) await guess(page, nameOf(id));
    await expect(page.getByTestId("game-result")).toHaveAttribute("data-status", "lost");
    await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId));
  });

  test("Kids: four big answer choices", async ({ page }) => {
    await prepare(page);
    await pickMode(page, "kids");
    await waitForGame(page);
    const r = await round(page);
    await expect(page.locator('[data-testid^="choice-"]')).toHaveCount(4);
    await page.getByTestId(`choice-${r.countryId}`).click();
    await expect(page.getByTestId("game-result")).toHaveAttribute("data-status", "won");
  });

  test("Expert: free text and tiny fragments", async ({ page }) => {
    await prepare(page);
    await pickMode(page, "expert");
    await waitForGame(page);
    const r = await round(page);
    expect(r.radius).toBeLessThan(0.05);
    await expect(page.getByTestId("points")).toHaveText("3,000"); // 2000 × 1.5 efficiency bonus while unused
    await clickBoard(page, 0.5, 0.5);
    await guess(page, nameOf(r.countryId));
    await expect(page.getByTestId("game-result")).toHaveAttribute("data-status", "won");
  });

  test("Speed: 30 seconds run with a timer", async ({ page }) => {
    await prepare(page);
    await pickMode(page, "speed");
    await expect(page.getByTestId("speed-setup")).toBeVisible();
    await page.getByRole("radio", { name: /30/ }).click();
    await page.getByTestId("speed-start").click();
    await expect(page.getByTestId("speed-timer")).toBeVisible();
    const r = await round(page);
    await clickBoard(page, 0.5, 0.5);
    await guess(page, nameOf(r.countryId));
    await expect(page.getByTestId("speed-solved")).toHaveText("1");
    await expect(page.getByTestId("speed-result")).toBeVisible({ timeout: 40_000 });
  });

  test("Continents: category limits the pool", async ({ page }) => {
    await prepare(page);
    await pickMode(page, "continents");
    await waitForGame(page);
    await page.getByTestId("category-select").click();
    await page.getByTestId("category-central-asia").click();
    await expect.poll(async () => (await round(page)).category).toBe("central-asia");
    for (let i = 0; i < 6; i++) {
      const r = await round(page);
      expect(["kz", "kg", "tj", "tm", "uz"]).toContain(r.countryId);
      await page.getByTestId("skip").click();
      await page.getByTestId("next-flag").click();
    }
  });
});
