import { expect, test } from "@playwright/test";

import {
  expectCharacteristic,
  next,
  openCharacter,
  pickTalent,
  raise,
  section,
  stored,
} from "./utils";

test("an uploaded portrait shows on the sheet until removed", async ({
  page,
}) => {
  await openCharacter(page, "przyklad");
  const portrait = page.getByRole("img", { name: /^Portret:/ });
  await expect(portrait).toHaveCount(0);
  await page.getByLabel("Dodaj portret").setInputFiles("public/icon-192.png");
  await expect(portrait).toBeVisible();
  await page.reload();
  await expect(portrait).toBeVisible();
  await page.getByRole("button", { name: "Usuń portret" }).click();
  await expect(portrait).toHaveCount(0);
});

test("upgrading from Call of Cthulhu to Pulp", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Czas na Pulp!" }),
  ).toBeVisible();

  // The CoC sheet's values are the keeper's: no step to retype them.
  await expect(page.getByRole("button", { name: /Karta Zewu/ })).toHaveCount(0);

  // 1. Archetype.
  await page
    .getByRole("button", { name: "Wybierz: Bojownik o sprawę" })
    .click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Wstecz" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();

  // 2. Its core characteristic goes up to 90 by itself.
  await expect(
    page.getByRole("region", { name: "Twoja cecha główna" }),
  ).toContainText(/Kondycja.*90/);
  await page.getByRole("button", { name: "Dalej" }).click();

  // 3. Two talents, before the points: one may bring a skill to put them in.
  await page.getByRole("tab", { name: "Umysłowe" }).click();
  await page.getByRole("button", { name: "Talent Silna Wola" }).click();
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
  await page.getByRole("button", { name: "Talent Hart Ducha" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();

  // 4. The archetype's 100 points, the last step.
  const points = page.getByRole("region", { name: "Pozostało" });
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  await expect(points).toContainText("Pozostało90");
  // One skill's points can be taken back on their own.
  await page.getByRole("button", { name: "Historia: reset" }).click();
  await expect(points).toContainText("Pozostało100");
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  await page.getByRole("button", { name: "Historia: dodaj 5" }).click();
  // No going on until every point is spent.
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
  for (let i = 0; i < 18; i++) {
    await page.getByRole("button", { name: "Prawo: dodaj 5" }).click();
  }
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało0",
  );
  // Last, the sheet goes to the Game Master.
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByText("Krok 9 z 9")).toBeVisible();
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-printed", "");
  });
  await page.getByRole("button", { name: "Zapisz jako PDF" }).click();
  await expect(page.locator("body[data-printed]")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Skopiuj link do karty" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();

  await expect(page).toHaveURL(/\/p\/przyklad$/);
  await expect(page.getByText("Historia (05%)")).toBeVisible();
  const historia = page
    .getByRole("listitem")
    .filter({ hasText: "Historia (05%)" });
  await expect(historia).toContainText("50");
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(page.getByText("Silna Wola")).toBeVisible();

  // Editing again doesn't grant the points a second time.
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: /Punkty archetypu/ }).click();
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało0",
  );
  await page.goBack();

  // The player's copy can go back to the keeper's version.
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Wróć do wersji od MG" }).click();
  await expect(
    page.getByRole("button", { name: "Wróć do wersji od MG" }),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(page.getByText("Silna Wola")).toHaveCount(0);
});

test("a choice of two characteristics is made on its own step", async ({
  page,
}) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: "Wybierz: Awanturnik" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  const looks = page.getByRole("button", { name: /^Wygląd/ });
  await expect(looks).toHaveAttribute("aria-pressed", "false");
  await looks.click();
  await expect(looks).toHaveAttribute("aria-pressed", "true");
});

test("archetype details open from the poster on any screen", async ({
  page,
}) => {
  await openCharacter(page, "harvey-smith");
  await page.getByRole("link", { name: "Czas na Pulp!" }).click();
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByRole("button", { name: "Szczegóły: Uczony" }).click();
    const dialog = page.getByRole("dialog", { name: "Uczony" });
    await expect(dialog).toContainText("Sugerowane przymioty");
    await dialog.getByRole("button", { name: "Zamknij", exact: true }).click();
    await expect(dialog).toBeHidden();
  }
});

test("unsaved choices survive a reload", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: "Wybierz: Awanturnik" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  const looks = page.getByRole("button", { name: /^Wygląd/ });
  await looks.click();
  await expect(looks).toHaveAttribute("aria-pressed", "true");
  // Writing to the device takes a moment longer than showing the choice.
  await expect
    .poll(() => page.evaluate(stored, "editor-draft:przyklad"))
    .toContain('"coreCharacteristic":"WYG"');
  await page.reload();
  await expect(looks).toHaveAttribute("aria-pressed", "true");
});

test("the points, or the whole upgrade, can be started over", async ({
  page,
}) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  const clear = page.getByRole("button", { name: "Wyczyść ten krok" });
  const restart = page.getByRole("button", { name: "Zacznij od nowa" });
  const next = page.getByRole("button", { name: "Dalej" });

  // The first two choices take a tap to change: nothing to clear there.
  await expect(clear).toHaveCount(0);
  await expect(restart).toHaveCount(0);
  await page.getByRole("button", { name: "Wybierz: Awanturnik" }).click();
  await next.click();
  await page.getByRole("button", { name: /^Wygląd/ }).click();
  await expect(clear).toHaveCount(0);
  await next.click();
  await expect(clear).toBeDisabled();
  await page.getByRole("button", { name: "Talent Bystry Wzrok" }).click();
  await page.getByRole("button", { name: "Talent Czuły Słuch" }).click();
  await next.click();

  await expect(clear).toBeDisabled();
  const reset = page.getByRole("button", { name: "Resetuj punkty" });
  await expect(reset).toBeDisabled();
  await page
    .getByRole("button", { name: /: dodaj 5$/ })
    .first()
    .click();
  await reset.click();
  await expect(reset).toBeDisabled();
  await page
    .getByRole("button", { name: /: dodaj 5$/ })
    .first()
    .click();
  await clear.click();
  await expect(clear).toBeDisabled();

  // All over again: back to what the card says.
  await restart.click();
  await page.getByRole("button", { name: "Tak, od nowa" }).click();
  await expect(
    page.getByRole("button", { name: "5 Archetyp" }),
  ).toHaveAttribute("aria-current", "step");
  await expect(next).toBeEnabled();
});

test("a specialization is picked from a list", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: "Wybierz: Mistyk" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("tab", { name: "Umysłowe" }).click();
  await page.getByRole("button", { name: "Talent Moc Parapsychiczna" }).click();
  await page.getByRole("button", { name: "Talent Silna Wola" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();

  // The talent's own skill, one power of it.
  await page.getByRole("button", { name: "Dodaj moc" }).click();
  await page.getByRole("button", { name: "medium" }).click();
  await expect(page.getByRole("button", { name: "Dodaj moc" })).toHaveCount(0);

  await page.getByRole("button", { name: "Dodaj język" }).click();
  await page.getByRole("button", { name: "niemiecki" }).click();
  // What the investigator has already shows its value in the list.
  await page.getByRole("button", { name: "Dodaj język" }).click();
  await expect(page.getByRole("button", { name: "niemiecki 1" })).toBeVisible();
  await page.getByRole("button", { name: "Zamknij" }).click();
  await page
    .getByRole("button", { name: "Język Obcy (niemiecki): dodaj 5" })
    .click();
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało95",
  );
  // Typed in, the value counts from what the card says: 1.
  await page.getByLabel("Język Obcy (niemiecki): wartość").fill("31");
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało70",
  );

  // The book names the Mystic's science: one tap, and it can go again.
  await page.getByRole("button", { name: "Dodaj: astronomia" }).click();
  await page.getByRole("button", { name: "Nauka (astronomia): usuń" }).click();
  await expect(
    page.getByRole("button", { name: "Dodaj: astronomia" }),
  ).toBeVisible();
});

test("a gadget is picked along with its talent", async ({ page }) => {
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  const next = page.getByRole("button", { name: "Dalej" });
  await next.click();
  await next.click();
  await page.getByRole("tab", { name: "Użytkowe" }).click();
  // What mad science is can be read before choosing.
  await page.getByRole("button", { name: "Szalona nauka" }).first().click();
  await expect(page.getByRole("dialog")).toContainText("Plecak odrzutowy");
  await page.getByRole("button", { name: "Zamknij" }).click();
  await page.getByRole("button", { name: "Talent Gadżet" }).click();
  await page.getByRole("button", { name: "Talent Szczęściarz" }).click();
  // The talent comes with a gadget, so one is asked for.
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "Wybierz gadżet" }).click();
  await page.getByRole("button", { name: /^Plecak odrzutowy/ }).click();
  await expect(page.getByText("Gadżet: Plecak odrzutowy")).toBeVisible();
  await expect(next).toBeEnabled();
});

test("a computer asks in a window before starting over", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openCharacter(page, "przyklad");
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("tab", { name: "Użytkowe" }).click();
  await page.getByRole("button", { name: "Talent Szczęściarz" }).click();
  await page.getByRole("button", { name: "Zacznij od nowa" }).click();
  const dialog = page.getByRole("dialog", { name: "Cofnąć wszystkie zmiany?" });
  await dialog.getByRole("button", { name: "Tak, od nowa" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Krok 5 z 9")).toBeVisible();
});

test("a veteran changes only the optional things, and can take them back", async ({
  page,
}) => {
  await openCharacter(page, "allan-cooper");
  await page.getByRole("tab", { name: "Historia" }).click();

  // The pencil leads to the very card, though the upgrade hasn't started.
  await page.getByRole("link", { name: "Edytuj: Ekwipunek" }).click();
  await expect(page.getByText("Krok 4 z 9")).toBeVisible();
  const carried = page.getByLabel("Co masz przy sobie?");
  await expect(carried).toBeInViewport();
  const save = page.getByRole("button", { name: "Zapisz", exact: true });
  await expect(save).toHaveCount(0);
  await carried.fill("Lina");
  await page.getByRole("button", { name: "Dodaj broń" }).click();
  await page.getByLabel("Broń", { exact: true }).fill("Sztucer");
  await page
    .getByLabel("Umiejętność")
    .selectOption({ label: "Broń Palna (Karabin/Strzelba): 77" });

  // The old sheet's values are there to look at.
  await page.getByRole("button", { name: "Wstecz" }).click();
  await expect(section(page, "Umiejętności")).toContainText("Historia (05%)65");
  await expect(page.getByRole("button", { name: /dodaj/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Wstecz" }).click();
  await expectCharacteristic(page, "MOC", 45);
  await expect(section(page, "Cechy").getByRole("button")).toHaveCount(0);

  await save.click();
  await expect(page).toHaveURL(/\/p\/allan-cooper$/);
  await expect(section(page, "Uzbrojenie")).toContainText("Sztucer");
  await expect(section(page, "Uzbrojenie")).toContainText("77");
  // Still to be upgraded.
  await page.getByRole("link", { name: "Czas na Pulp!" }).click();
  await expect(page.getByText("Krok 5 z 9")).toBeVisible();

  // Out to the sheet and in again: what was chosen waits.
  await page.getByRole("link", { name: "Wróć do karty" }).click();
  await expect(page).toHaveURL(/\/p\/allan-cooper$/);
  await page.getByRole("link", { name: "Czas na Pulp!" }).click();

  // Back to what was copied from the old sheet.
  await page.getByRole("button", { name: "4 Opcjonalne" }).click();
  await expect(carried).toHaveValue("Lina");
  const restore = page.getByRole("button", {
    name: "Przywróć z karty Zew Cthulhu",
  });
  await restore.click();
  await page.getByRole("button", { name: "Tak, przywróć" }).click();
  await expect(carried).toHaveValue("");
  await expect(page.getByLabel("Broń", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Gotówka")).toHaveValue("125$ + 155$");
  await expect(restore).toBeDisabled();
});

test("an upgrade begun waits while the optional things are saved", async ({
  page,
}) => {
  await openCharacter(page, "harvey-smith");
  await page.getByRole("link", { name: "Czas na Pulp!" }).click();
  await page.getByRole("button", { name: "Wybierz: Uczony" }).click();
  await next(page);
  await next(page);
  await pickTalent(page, "Fizyczne", "Twardziel");
  await pickTalent(page, "Bojowe", "Celne Oko");
  await next(page);
  await raise(page, "Okultyzm", 25);

  await page.getByRole("button", { name: "4 Opcjonalne" }).click();
  await page.getByLabel("Gotówka").fill("7$");
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();
  await expect(page).toHaveURL(/\/p\/harvey-smith$/);
  // The sheet is the old one still, with the new cash.
  await expectCharacteristic(page, "WYK", 80);
  await page.getByRole("tab", { name: "Historia" }).click();
  await expect(section(page, "Gotówka i Dobytek")).toContainText("7$");

  await page.getByRole("link", { name: "Czas na Pulp!" }).click();
  await expect(page.getByText("Krok 8 z 9")).toBeVisible();
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało75",
  );
});

test("a veteran's pencils open the steps that change the sheet", async ({
  page,
}) => {
  await openCharacter(page, "przyklad");
  await expect(
    page.getByRole("link", { name: "Edytuj: Uzbrojenie" }),
  ).toBeVisible();
  // What was copied from the Call of Cthulhu sheet is not the player's.
  await expect(
    page.getByRole("link", {
      name: /^Edytuj: (Metryka|Cechy|Punkty|Walka|Umiejętności)$/,
    }),
  ).toHaveCount(0);
  for (const [title, step] of [
    ["Archetyp", "Archetyp"],
    ["Talenty", "Talenty"],
    ["Uzbrojenie", "Opcjonalne"],
    ["Historia Bohatera", "Opcjonalne"],
  ]) {
    if (["Talenty", "Historia Bohatera"].includes(title)) {
      await page.getByRole("tab", { name: "Historia" }).click();
    }
    await page
      .getByRole("link", { name: `Edytuj: ${title}`, exact: true })
      .click();
    // The sheet has a "Talenty" of its own, and stays up while the creator
    // loads, whatever the address says by then.
    await expect(page.getByText(/Krok \d z 9/)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: step, exact: true, level: 2 }).first(),
    ).toBeVisible();
    await page.goBack();
  }
});
