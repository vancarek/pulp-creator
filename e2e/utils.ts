// Reusable Playwright test helpers — plain functions specs call directly,
// not test.extend() fixtures (hence "utils.ts", not "fixtures.ts" — see
// maat-core/STRUCTURE.md's Testing section).
import { type Browser, expect, type Page } from "@playwright/test";

export async function goHome(page: Page) {
  await page.goto("app/badacze");
}

export async function openCharacter(page: Page, slug: string) {
  await page.goto(`app/p/${slug}`);
}

/**
 * What the device holds under a key, as text. Run it in the page: writing
 * takes a moment longer than showing, so a reload has to wait for it.
 */
export function stored(key: string) {
  return new Promise<string>((resolve) => {
    const open = indexedDB.open("pulp-creator");
    open.onsuccess = () => {
      const get = open.result.transaction("kv").objectStore("kv").get(key);
      get.onsuccess = () => {
        open.result.close();
        resolve(JSON.stringify(get.result ?? null));
      };
    };
  });
}

/** What a sheet must say, worked out by hand from the rulebook. */
export type ExpectedSheet = {
  name: string;
  /** The line under the name: occupation / archetype. */
  calling: string;
  characteristics: Record<string, number>;
  /** Current and most: "22/22". */
  hp: string;
  sanity: string;
  mp: string;
  move: number;
  damageBonus: string;
  build: number;
  dodge: number;
  /** As the sheet names them, with what was picked along: "Gadżet (…)". */
  talents: string[];
  /** Other lines of the second page, by label. */
  story?: Record<string, string>;
};

/** One of the sheet's framed sections, by its title. */
export function section(page: Page, title: string) {
  return page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

/** A label's value on the sheet. */
function field(page: Page, label: string) {
  return page
    .locator("dt")
    .filter({ hasText: new RegExp(`^${escaped(label)}$`) })
    .locator("xpath=following-sibling::dd");
}

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** A characteristic's value in "Cechy". */
export async function expectCharacteristic(
  page: Page,
  key: string,
  value: number,
) {
  await expect(
    section(page, "Cechy").getByText(key, { exact: true }).locator("../.."),
    // The full name in between shows on a computer only.
  ).toHaveText(new RegExp(`^${key}\\D*${value}$`));
}

/** Both pages of a sheet, on the screen or as printed. */
export async function expectSheet(page: Page, sheet: ExpectedSheet) {
  await expect(page.getByRole("heading", { name: sheet.name })).toBeVisible();
  await expect(page.getByText(sheet.calling, { exact: true })).toBeVisible();
  for (const [key, value] of Object.entries(sheet.characteristics)) {
    await expectCharacteristic(page, key, value);
  }
  await expect(section(page, "Cechy")).toContainText(`Ruch${sheet.move}`);
  const points = section(page, "Punkty");
  await expect(points).toContainText(`Punkty Wytrzymałości${sheet.hp}`);
  await expect(points).toContainText(`Punkty Poczytalności${sheet.sanity}`);
  await expect(points).toContainText(`Punkty Magii${sheet.mp}`);
  await expect(section(page, "Walka")).toHaveText(
    `WalkaModyfikator Obrażeń${sheet.damageBonus}Krzepa${sheet.build}Unik${sheet.dodge}`,
  );

  // On paper both pages show at once, without tabs.
  const tab = page.getByRole("tab", { name: "Historia" });
  const tabs = await tab.isVisible();
  if (tabs) await tab.click();
  await expect(section(page, "Talenty").locator("dt")).toHaveText(
    sheet.talents,
  );
  for (const [label, value] of Object.entries(sheet.story ?? {})) {
    await expect(field(page, label)).toHaveText(value);
  }
  if (tabs) await page.getByRole("tab", { name: "Bohater" }).click();
}

/** Every skill on the sheet with its value, without the printed base. */
export async function sheetSkills(page: Page) {
  const items = section(page, "Umiejętności").getByRole("listitem");
  // Reading them doesn't wait for the sheet to open.
  await expect(items.first()).toBeVisible();
  const rows = await items.allTextContents();
  return Object.fromEntries(
    rows.map((row) => {
      const [, name, value] = /^(.*) \([^()]*\)(\d+)$/.exec(row)!;
      return [name, Number(value)];
    }),
  );
}

/** Puts points in a skill the way a player does: fives, then ones. */
export async function raise(page: Page, skill: string, points: number) {
  for (const by of [5, 1]) {
    const button = page.getByRole("button", {
      name: `${skill}: dodaj ${by}`,
      exact: true,
    });
    const taps = by === 5 ? Math.floor(points / 5) : points % 5;
    for (let i = 0; i < taps; i++) await button.click();
  }
}

export async function pickTalent(page: Page, category: string, name: string) {
  await page.getByRole("tab", { name: category }).click();
  await page.getByRole("button", { name: `Talent ${name}` }).click();
}

export const next = (page: Page) =>
  page.getByRole("button", { name: /^(Dalej|Pomiń)$/ }).click();

/** Before the page opens: the clipboard can't be read in every browser. */
export async function catchLinks(page: Page) {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = (text) => {
      document.body.dataset.copied = text;
      return Promise.resolve();
    };
  });
}

/** Copies the sheet's link; needs `catchLinks` first. */
export async function copyLink(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Skopiuj link do karty" }).click();
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-copied", /#karta=/);
  return (await body.getAttribute("data-copied"))!;
}

/** Someone else's device: nothing of the player's is stored there. */
export async function onAnotherDevice(
  browser: Browser,
  visit: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext();
  await visit(await context.newPage());
  await context.close();
}
