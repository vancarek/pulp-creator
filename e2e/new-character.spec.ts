import { expect, type Page, test } from "@playwright/test";

import { raise, stored } from "./utils";

const next = (page: Page) =>
  page.getByRole("button", { name: /^(Dalej|Pomiń)$/ }).click();

test("a new hero, from the metric to the saved sheet", async ({ page }) => {
  // Over a hundred taps through ten steps: too long for the usual limit on
  // the slowest browser.
  test.slow();
  await page.goto("app/nowa");

  // 1. Who they are.
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
  await page.getByLabel("Imię i nazwisko").fill("Ada Marlowe");
  await page.getByRole("button", { name: "Wybierz profesję" }).click();
  const accept = page.getByRole("button", { name: "Zatwierdź" });
  await expect(accept).toBeDisabled();
  await page.getByRole("button", { name: "Archeolog", exact: true }).click();
  // What the occupation can do shows before it is taken.
  const can = page.getByRole("region", { name: "Umiejętności profesji" });
  await expect(can).toContainText("WYK×4");
  await expect(can.getByRole("listitem")).toHaveCount(8);
  await expect(can).toContainText("Wycena");
  await expect(can).not.toContainText("Majętność");
  await accept.click();
  // Whole years: the half is dropped, not read as 295.
  const age = page.getByLabel("Wiek");
  await age.pressSequentially("29.5");
  await age.blur();
  await expect(age).toHaveValue("29");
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

  // 3. The occupation's 80×4 points: on its own skills only, one of them picked.
  const points = page.getByRole("region", { name: "Pozostało" });
  await expect(points).toContainText("Pozostało320");
  await expect(
    page.getByRole("button", { name: "Prawo: dodaj 5" }),
  ).toHaveCount(0);
  await page
    .getByRole("listitem")
    .filter({ hasText: "Język Obcy" })
    .getByRole("button", { name: "Wybierz" })
    .click();
  await page.getByRole("button", { name: "Język Obcy (grecki)" }).click();
  // Majętność is given at the table, so the creator doesn't show it.
  await expect(page.getByText("Majętność")).toHaveCount(0);
  await raise(page, "Archeologia", 20);
  await raise(page, "Język Obcy (grecki)", 100);
  await raise(page, "Historia", 100);
  await raise(page, "Wycena", 100);
  await expect(points).toContainText("Pozostało0");
  await next(page);

  // 4. The hobby's 70×2, on anything. The choices survive a reload.
  await expect(points).toContainText("Pozostało140");
  await expect(page.getByText("Majętność")).toHaveCount(0);
  await raise(page, "Prawo", 80);
  await raise(page, "Okultyzm", 60);
  await expect(points).toContainText("Pozostało0");
  // Twelve fives on the last skill: the write of the last one.
  await expect
    .poll(() => page.evaluate(stored, "new-character-draft"))
    .toContain('"okultyzm":60');
  await page.reload();
  await expect(points).toContainText("Pozostało0");
  await next(page);

  // 5. All optional.
  await expect(page.getByRole("button", { name: "Pomiń" })).toBeVisible();
  await page.getByRole("button", { name: "Dodaj broń" }).click();
  await page.getByLabel("Broń", { exact: true }).fill("Rewolwer");
  await page.getByLabel("Co robisz od 1921 roku?").fill("Skupuję książki.");
  await next(page);

  // 6–9. The Pulp layer.
  await page
    .getByRole("button", { name: "Wybierz: Bojownik o sprawę" })
    .click();
  await next(page);
  await next(page);
  await page.getByRole("tab", { name: "Umysłowe" }).click();
  await page.getByRole("button", { name: "Talent Silna Wola" }).click();
  await page.getByRole("button", { name: "Talent Hart Ducha" }).click();
  await next(page);
  for (let i = 0; i < 20; i++) {
    await page.getByRole("button", { name: "Prawo: dodaj 5" }).click();
  }
  await next(page);

  // 10. Off to the Game Master.
  await expect(page.getByText("Krok 10 z 10")).toBeVisible();
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-printed", "");
  });
  await page.getByRole("button", { name: "Zapisz jako PDF" }).click();
  await expect(page.locator("body[data-printed]")).toHaveCount(1);
  // The link is the sheet's, though the creator's address is another.
  await page.evaluate(() => {
    navigator.clipboard.writeText = async (text) => {
      document.body.dataset.copied = text;
    };
  });
  await page.getByRole("button", { name: "Skopiuj link do karty" }).click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied",
    /\/app\/p\/nowa-\w+#karta=/,
  );
  await page.screenshot({ path: test.info().outputPath("send.png") });
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();

  await expect(page).toHaveURL(/\/app\/p\/nowa-/);
  await expect(
    page.getByRole("heading", { name: "Ada Marlowe" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Wróć do wersji od MG" }),
  ).toHaveCount(0);

  // Corrected in the same creator, filled in as it was left.
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("Ada Marlowe");
  await expect(
    page.getByRole("button", { name: "Zacznij od nowa" }),
  ).toHaveCount(0);
  await page.getByLabel("Imię i nazwisko").fill("Ada Vale");
  await expect
    .poll(async () => {
      const slug = page.url().split("/p/")[1].split("/")[0];
      return page.evaluate(stored, `hero-correction:${slug}`);
    })
    .toContain("Ada Vale");
  await page.reload();
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("Ada Vale");
  await page.getByRole("button", { name: "10 Wyślij kartę" }).click();
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Ada Vale" })).toBeVisible();

  // One thing changed through its pencil, and saved without going to the end.
  await page.getByRole("link", { name: "Edytuj: Uzbrojenie" }).click();
  await expect(page.getByText("Krok 5 z 10")).toBeVisible();
  await page.getByLabel("Broń", { exact: true }).fill("Derringer");
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();
  await expect(page.getByText("Derringer").first()).toBeAttached();
  await page.getByRole("link", { name: "Edytuj: Umiejętności" }).click();
  await expect(page.getByText("Krok 3 z 10")).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Edytuj: Archetyp" }).click();
  await expect(page.getByText("Krok 6 z 10")).toBeVisible();
  await page.goBack();

  // Saved as a PDF from the sheet itself, then deleted for good.
  await page.evaluate(() => {
    document.body.removeAttribute("data-printed");
    window.print = () => document.body.setAttribute("data-printed", "");
  });
  await page.getByRole("button", { name: "Zapisz jako PDF" }).click();
  await expect(page.locator("body[data-printed]")).toHaveCount(1);
  const slug = page.url().split("/p/")[1];
  await page.getByRole("button", { name: "Usuń" }).click();
  await page.getByRole("button", { name: "Nie" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Ada Vale" })).toBeVisible();
  await page.getByRole("button", { name: "Usuń" }).click();
  await page.getByRole("button", { name: "Tak, usuń" }).click();
  await expect(
    page.getByRole("heading", { name: "Bohaterowie" }),
  ).toBeVisible();
  await expect(page.getByText("Ada Vale")).toHaveCount(0);
  await page.goto(`app/p/${slug}`);
  await expect(page.getByText(`Nie ma postaci „${slug}”.`)).toBeVisible();
});
