import { expect, test } from "@playwright/test";
import { clickBoard, nameOf, prepare, round, waitForGame } from "./helpers";

const ROUTES = ["/", "/play/", "/modes/", "/learn/", "/flags/", "/statistics/", "/achievements/", "/settings/", "/about/", "/privacy/"];

test("every page renders without errors", async ({ page }) => {
  const errors = await prepare(page);
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("first visit shows how to play once", async ({ page }) => {
  await prepare(page, { howto: true });
  await page.goto("/play/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("howto-ok").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await waitForGame(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("language switch updates UI and country names without reload", async ({ page }) => {
  await prepare(page);
  await page.goto("/play/");
  await waitForGame(page);
  const r = await round(page);
  await page.getByTestId("skip").click();
  await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId, "en"));
  await page.getByRole("button", { name: /Language/ }).click();
  await page.getByRole("menuitemradio", { name: "Русский" }).click();
  await expect(page.getByRole("heading", { name: "Угадай флаг" })).toBeVisible();
  await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId, "ru"));
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await page.getByRole("button", { name: /Язык/ }).click();
  await page.getByRole("menuitemradio", { name: "Ўзбекча" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "uz-Cyrl");
  await expect(page.locator("h1").first()).toHaveText(/[А-Яа-яЎўҚқҒғҲҳ]/);
  await page.getByRole("button", { name: /Тил|Til/ }).click();
  await page.getByRole("menuitemradio", { name: "O‘zbekcha" }).or(page.getByRole("menuitemradio", { name: "Oʻzbekcha" })).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "uz-Latn");
  await expect(page.getByTestId("result-country")).toHaveText(nameOf(r.countryId, "uz"));
});

test("flag encyclopedia lists 195 flags and filters", async ({ page }) => {
  await prepare(page);
  await page.goto("/flags/");
  await expect(page.locator('[data-testid^="flag-"]').filter({ has: page.locator("img") })).toHaveCount(195);
  await page.getByTestId("flags-search").fill("tashkent");
  await expect(page.locator('[data-testid="flags-grid"] > li')).toHaveCount(1);
  await page.getByTestId("flag-uz").click();
  await expect(page.getByTestId("country-card")).toContainText("Uzbekistan");
});

test("all 195 flag files load", async ({ request }) => {
  const { COUNTRIES } = await import("../../src/lib/countries");
  expect(COUNTRIES).toHaveLength(195);
  for (const c of COUNTRIES) {
    const res = await request.get(c.flag);
    expect(res.status(), c.id).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/svg+xml");
    expect((await res.text()).startsWith("<svg")).toBe(true);
  }
});

test("learning: flashcards and review of mistakes", async ({ page }) => {
  await prepare(page);
  await page.goto("/learn/");
  await page.getByTestId("show-answer").click();
  await expect(page.getByTestId("card-answer")).toBeVisible();
  await page.getByTestId("again").click();
  await page.getByTestId("show-answer").click();
  await page.getByTestId("knew").click();
  await page.getByTestId("tab-review").click();
  await expect(page.getByTestId("flashcards")).toBeVisible();
  await page.getByTestId("tab-browse").click();
  await expect(page.getByTestId("browse")).toBeVisible();
});

test("settings: export, reset and import progress", async ({ page }) => {
  await prepare(page);
  await page.goto("/play/");
  await waitForGame(page);
  await clickBoard(page, 0.5, 0.5);
  await page.getByTestId("skip").click();
  await page.goto("/settings/");
  const download = page.waitForEvent("download");
  await page.getByTestId("export").click();
  const file = await (await download).path();
  await page.getByTestId("reset").click();
  await page.getByTestId("reset-confirm").click();
  await page.goto("/statistics/");
  await expect(page.getByTestId("stats-rounds")).toContainText("0");
  await page.goto("/settings/");
  await page.getByTestId("import-file").setInputFiles(file!);
  await page.goto("/statistics/");
  await expect(page.getByTestId("stats-rounds")).toContainText("1");
});

test("keyboard: open fragments and answer without a mouse", async ({ page }) => {
  await prepare(page);
  await page.goto("/play/");
  await waitForGame(page);
  await page.getByTestId("game-board").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+ArrowRight");
  await page.keyboard.press("Space");
  await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", "2");
  const r = await round(page);
  await page.getByTestId("country-input").focus();
  await page.keyboard.type(nameOf(r.countryId));
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("game-result")).toHaveAttribute("data-status", "won");
});

test("works offline after the first visit", async ({ page, context }) => {
  await prepare(page);
  await page.goto("/play/");
  await waitForGame(page);
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active?.state;
  });
  // Wait until the precache is complete.
  await expect
    .poll(async () => page.evaluate(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0])).keys()).length), { timeout: 30_000 })
    .toBeGreaterThan(250);
  await context.setOffline(true);
  await page.goto("/flags/");
  await expect(page.locator("h1")).toBeVisible();
  await page.goto("/play/");
  await waitForGame(page);
  await clickBoard(page, 0.5, 0.5);
  await expect(page.getByTestId("game-board")).toHaveAttribute("data-fragments", /[1-9]/);
  await context.setOffline(false);
});
