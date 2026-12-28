import { expect, type Page, test } from "@playwright/test";

const next = (page: Page) =>
  page.getByRole("button", { name: /^(Dalej|Pomiń)$/ }).click();

test("a new hero, from the metric to the saved sheet", async ({ page }) => {
  await page.goto("app/nowa");

  // 1. Who they are.
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
  await page.getByLabel("Imię i nazwisko").fill("Ada Marlowe");
  await page.getByRole("button", { name: "Wybierz profesję" }).click();
  await page.getByRole("button", { name: "Archeolog", exact: true }).click();
  await page.getByLabel("Wiek").fill("29");
  await next(page);

  // 2. The pool, in order of importance.
  for (const name of [
    "Wykształcenie",
    "Inteligencja",
    "Zręczność",
    "Moc",
    "Siła",
    "Kondycja",
    "Wygląd",
    "Budowa Ciała",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await expect(
    page.getByRole("button", { name: "Wykształcenie: 80" }),
  ).toBeVisible();
  await next(page);

  // 3. 80×4 + 70×2 points, all to be spent. The choices survive a reload.
  const points = page.getByRole("region", { name: "Pozostało" });
  await expect(points).toContainText("Pozostało460");
  await page.getByRole("checkbox", { name: "Prawo: zawodowa" }).click();
  for (const skill of [
    "Prawo",
    "Historia",
    "Wycena",
    "Perswazja",
    "Okultyzm",
  ]) {
    for (let i = 0; i < (skill === "Okultyzm" ? 12 : 20); i++) {
      await page.getByRole("button", { name: `${skill}: dodaj 5` }).click();
    }
  }
  await expect(points).toContainText("Pozostało0");
  await page.reload();
  await expect(points).toContainText("Pozostało0");
  await next(page);

  // 4–6. All optional.
  await expect(page.getByRole("button", { name: "Pomiń" })).toBeVisible();
  await page.getByRole("button", { name: "Dodaj broń" }).click();
  await page.getByLabel("Broń", { exact: true }).fill("Rewolwer");
  await next(page);
  await page.getByLabel("Co robisz od 1921 roku?").fill("Skupuję książki.");
  await next(page);
  await next(page);

  // 7–10. The Pulp layer.
  await page
    .getByRole("button", { name: "Wybierz: Bojownik o sprawę" })
    .click();
  await next(page);
  await next(page);
  for (let i = 0; i < 20; i++) {
    await page.getByRole("button", { name: "Prawo: dodaj 5" }).click();
  }
  await next(page);
  await page.getByRole("button", { name: "Zapisz" }).click();

  await expect(page).toHaveURL(/\/app\/p\/nowa-/);
  await expect(
    page.getByRole("heading", { name: "Ada Marlowe" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Wróć do wersji od MG" }),
  ).toHaveCount(0);
});
