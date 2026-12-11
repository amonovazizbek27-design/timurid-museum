import { expect, type Page } from "@playwright/test";
import { COUNTRY_BY_ID } from "../../src/lib/countries";
import type { RoundState } from "../../src/lib/game/engine";

/** Skips the first-visit dialog and pins the language, before any page script runs. */
export async function prepare(page: Page, opts: { locale?: string; howto?: boolean } = {}) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text());
  });
  await page.addInitScript(
    ({ locale, howto }) => {
      if (sessionStorage.getItem("e2e-init")) return;
      sessionStorage.setItem("e2e-init", "1");
      localStorage.setItem(
        "flagmind-settings",
        JSON.stringify({ state: { locale, localeChosen: true, seenHowTo: !howto, sound: false, breakMinutes: 0 }, version: 1 }),
      );
    },
    { locale: opts.locale ?? "en", howto: opts.howto ?? false },
  );
  return errors;
}

export async function round(page: Page): Promise<RoundState> {
  const r = await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("flagmind-game") || "{}");
    const s = raw.state;
    return s?.sessions?.[s.mode]?.round ?? null;
  });
  expect(r).not.toBeNull();
  return r as RoundState;
}

export function nameOf(id: string, locale: "en" | "ru" | "uz" = "en") {
  return COUNTRY_BY_ID[id].names[locale];
}

/** Clicks the board at fractional coordinates (0..1). */
export async function clickBoard(page: Page, x: number, y: number) {
  const board = page.getByTestId("game-board");
  await board.scrollIntoViewIfNeeded();
  const box = await board.boundingBox();
  if (!box) throw new Error("board not visible");
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
}

export async function guess(page: Page, text: string) {
  const input = page.getByTestId("country-input");
  await input.fill(text);
  await input.press("Enter");
}

export async function waitForGame(page: Page) {
  await expect(page.getByTestId("game-board")).toBeVisible();
}

export async function pickMode(page: Page, mode: string) {
  await page.goto("/modes/");
  await page.getByTestId(`mode-${mode}`).getByRole("button").click();
  await page.waitForURL("**/play/");
}
