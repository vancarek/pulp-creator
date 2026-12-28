// Reusable Playwright test helpers — plain functions specs call directly,
// not test.extend() fixtures (hence "utils.ts", not "fixtures.ts" — see
// maat-core/STRUCTURE.md's Testing section).
import type { Page } from "@playwright/test";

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
