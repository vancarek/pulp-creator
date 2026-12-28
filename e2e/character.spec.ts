import { expect, test } from "@playwright/test";

import { goHome, openCharacter } from "./utils";

test("the app starts by asking who you are", async ({ page }) => {
  await page.goto("app");
  await page.getByRole("link", { name: /Świeża krew/ }).click();
  await expect(page).toHaveURL(/\/app\/nowa$/);
  await page.goBack();
  await page.getByRole("link", { name: /Weteran lat 20/ }).click();
  await expect(page).toHaveURL(/\/app\/badacze$/);
});

test("home lists the characters and opens one", async ({ page }) => {
  await goHome(page);
  await expect(page.getByRole("heading", { name: "Badacze" })).toBeVisible();
  await page.getByRole("link", { name: /Harvey Smith/ }).click();
  await expect(page).toHaveURL(/\/p\/harvey-smith$/);
  await expect(
    page.getByRole("heading", { name: "Harvey Smith" }),
  ).toBeVisible();
});

test("a character's link works as a deep link", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await expect(page.getByRole("heading", { name: "Cechy" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Umiejętności" }),
  ).toBeVisible();
});

test("the second page of the sheet is a tab", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(
    page.getByRole("heading", { name: "Historia Bohatera" }),
  ).toBeVisible();
  await expect(page.getByText("Aparat Kodak po ojcu.")).toBeVisible();
});

test("printing includes both pages of the sheet", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Cechy" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Historia Bohatera" }),
  ).toBeVisible();
});

test("a veteran's missing Pulp fields lead to their steps", async ({
  page,
}) => {
  await openCharacter(page, "harvey-smith");
  await expect(page.getByText("1937", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /stare statystyki/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Wybierz archetyp" }).click();
  await expect(
    page.getByRole("button", { name: "1 Archetyp" }),
  ).toHaveAttribute("aria-current", "step");
  await page.goBack();
  await page.getByRole("tab", { name: "Historia" }).click();
  await page.getByRole("link", { name: "Wybierz talenty" }).click();
  // No skipping ahead: without an archetype that is as far as it goes.
  await expect(
    page.getByRole("button", { name: "1 Archetyp" }),
  ).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("button", { name: "4 Talenty" })).toBeDisabled();
});

test("a changed sheet travels in its link", async ({ page }) => {
  // The clipboard itself can't be read in every browser.
  await page.addInitScript(() => {
    navigator.clipboard.writeText = (text) => {
      document.body.dataset.copied = text;
      return Promise.resolve();
    };
  });
  await openCharacter(page, "przyklad");
  await page.getByLabel("Dodaj portret").setInputFiles("public/icon-192.png");
  await expect(page.getByRole("img", { name: /^Portret:/ })).toBeVisible();
  await page.getByRole("button", { name: "Skopiuj link do karty" }).click();
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-copied", /#karta=/);
  const url = (await body.getAttribute("data-copied"))!;
  await page.goto(url);
  await expect(page.getByText("Podgląd karty z linku")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Eleanor Whitmore" }),
  ).toBeVisible();
});

test("an unknown character says so", async ({ page }) => {
  await openCharacter(page, "nikt");
  await expect(page.getByText("Nie ma postaci „nikt”.")).toBeVisible();
});
