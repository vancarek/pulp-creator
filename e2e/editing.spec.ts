import { expect, test } from "@playwright/test";

import { openCharacter } from "./utils";

test("picking a portrait shows it on the sheet", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Portret" }).click();
  await expect(page.getByRole("heading", { name: "Portret" })).toBeVisible();
  await page.getByRole("button", { name: /Portret 3/ }).click();
  await expect(page.getByRole("button", { name: /Portret 3/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Zapisz portret" }).click();
  await expect(page).toHaveURL(/\/p\/przyklad$/);
  await expect(page.getByRole("img", { name: "Portret 3" })).toBeVisible();
});

test("upgrading from Call of Cthulhu to Pulp", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj" }).click();
  await expect(
    page.getByRole("heading", { name: "Z Zewu do Pulp" }),
  ).toBeVisible();

  // The CoC sheet's values are the keeper's: no step to retype them.
  await expect(page.getByRole("button", { name: /Karta Zewu/ })).toHaveCount(0);

  // 1. Archetype: its core characteristic goes up to 90 by itself.
  await page
    .getByRole("button", { name: "Wybierz: Bojownik o sprawę" })
    .click();
  await expect(page.getByText("KON w Pulp: 90")).toBeVisible();
  await page.getByRole("button", { name: "Dalej" }).click();

  // 2. The archetype's 100 points.
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  await expect(page.getByText("90/100")).toBeVisible();
  // No saving until every point is spent.
  await expect(page.getByRole("button", { name: "Zapisz" })).toBeDisabled();
  for (let i = 0; i < 18; i++) {
    await page.getByRole("button", { name: "Prawo: dodaj 5" }).click();
  }
  await expect(page.getByText("0/100", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Dalej" }).click();

  // 3. Talents, the last step: no luck roll, no story.
  await page.getByRole("button", { name: "Talent Silna Wola" }).click();
  await expect(page.getByRole("button", { name: "Dalej" })).toHaveCount(0);
  await page.getByRole("button", { name: "Zapisz" }).click();

  await expect(page).toHaveURL(/\/p\/przyklad$/);
  await expect(page.getByText("Historia (05%)")).toBeVisible();
  const historia = page
    .getByRole("listitem")
    .filter({ hasText: "Historia (05%)" });
  await expect(historia).toContainText("50");
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(page.getByText("Silna Wola")).toBeVisible();

  // Editing again doesn't grant the points a second time.
  await page.getByRole("link", { name: "Edytuj" }).click();
  await page.getByRole("button", { name: /Punkty archetypu/ }).click();
  await expect(page.getByText("0/100", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Wróć do karty" }).click();

  // The player's copy can go back to the keeper's version.
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Wróć do wersji od MG" }).click();
  await expect(
    page.getByRole("button", { name: "Wróć do wersji od MG" }),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(page.getByText("Silna Wola")).toHaveCount(0);
});
