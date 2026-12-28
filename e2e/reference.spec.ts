import { expect, test } from "@playwright/test";

test("the front page lists archetypes and talents", async ({ page }) => {
  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Archetypy i talenty" }),
  ).toBeVisible();
  await expect(page.getByText("Autsajder", { exact: true })).toBeVisible();

  // Filtering by core characteristic.
  await page.getByRole("button", { name: "Moc", exact: true }).click();
  await expect(page.getByText("Marzyciel", { exact: true })).toBeVisible();
  await expect(page.getByText("Osiłek", { exact: true })).toHaveCount(0);

  // An archetype opens to its skills.
  await page.getByText("Marzyciel", { exact: true }).click();
  await expect(page.getByText("Korzystanie z Bibliotek")).toBeVisible();

  await page.getByRole("tab", { name: /Talenty/ }).click();
  await expect(
    page.getByRole("heading", { name: "Talenty bojowe" }),
  ).toBeVisible();
  await expect(page.getByText("Rewolwerowiec")).toBeVisible();
});

test("the front page stays the reference and the app lives under /app", async ({
  page,
}) => {
  await page.goto("app");
  await expect(
    page.getByRole("heading", { name: "Kim jesteś?" }),
  ).toBeVisible();
  // The title leads back to the area you are in.
  await page.getByRole("link", { name: "Pulp Cthulhu" }).click();
  await expect(page).toHaveURL(/\/app$/);

  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Archetypy i talenty" }),
  ).toBeVisible();
  await page.goto("nic-tu-nie-ma");
  await expect(
    page.getByRole("heading", { name: "Archetypy i talenty" }),
  ).toBeVisible();
});
