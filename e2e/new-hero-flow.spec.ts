import { expect, test } from "@playwright/test";

import {
  catchLinks,
  copyLink,
  type ExpectedSheet,
  expectSheet,
  next,
  onAnotherDevice,
  pickTalent,
  raise,
  section,
  sheetSkills,
  stored,
} from "./utils";

// A new hero's whole way with every field filled in, to the sheet the Game
// Master opens. Saving, correcting and the PDF button are in
// new-character.spec.ts.

const STORY = {
  "Co robisz od 1921 roku?": "Latam z pocztą.",
  "Opis postaci": "Wysoka, w skórzanej kurtce.",
  "Ideologia/Przekonania": "Niebo jest dla wszystkich.",
  "Ważne osoby": "Brat Jan",
  "Znaczące miejsca": "Lotnisko w Arkham",
  "Rzeczy osobiste": "Gogle po ojcu",
  Przymioty: "Uparta",
  "Urazy/Blizny": "Blizna na dłoni",
  "Fobie/Manie": "Strach przed wodą",
  "Tajemne księgi, zaklęcia i artefakty": "Strona z Necronomiconu",
  "Spotkania z dziwnymi istotami": "Coś w chmurach",
};
const BELONGINGS = {
  "Poziom wydatków": "10$",
  Gotówka: "120$",
  Dobytek: "Stary dwupłatowiec",
};

const { "Co robisz od 1921 roku?": past, ...story } = STORY;

// ZR 80 from the pool, 90 from the archetype: Unik's base follows it to 45.
const SHEET: ExpectedSheet = {
  name: "Zofia Nowak",
  calling: "Pilotka pocztowa / Awanturnik",
  characteristics: {
    ZR: 90,
    INT: 70,
    MOC: 60,
    KON: 60,
    WYK: 50,
    WYG: 50,
    S: 50,
    BC: 40,
  },
  hp: "20/20",
  sanity: "60/99",
  mp: "12/12",
  move: 8,
  damageBonus: "0",
  build: 0,
  dodge: 85,
  talents: ["Szybkie Przeładowanie (Krótka)", "Szczęściarz"],
  story: {
    Profesja: "Pilotka pocztowa",
    Wiek: "42",
    Płeć: "Kobieta",
    Archetyp: "Awanturnik",
    "Miejsce zamieszkania": "Arkham",
    "Miejsce urodzenia": "Kraków",
    // Asked as a question, printed as the years.
    "Lata 1921–1937": past,
    ...story,
    ...BELONGINGS,
  },
};

test("a new hero with every field filled in reaches the Game Master", async ({
  page,
  browser,
}) => {
  test.slow();
  await catchLinks(page);
  await page.goto("app");
  await page.getByRole("link", { name: /Nowy bohater/ }).click();

  // 1. Particulars, with an occupation that is not on the list.
  await page.getByLabel("Dodaj portret").setInputFiles("public/icon-192.png");
  await page.getByLabel("Imię i nazwisko").fill(SHEET.name);
  await page.getByRole("button", { name: "Wybierz profesję" }).click();
  await page.getByLabel("Inna profesja").fill("Pilotka pocztowa");
  await page.getByRole("button", { name: "Zatwierdź" }).click();
  await page.getByLabel("Wiek").fill("42");
  await page.getByLabel("Płeć").click();
  await page.getByRole("option", { name: "Kobieta" }).click();
  await page.getByLabel("Miejsce zamieszkania").fill("Arkham");
  await page.getByLabel("Miejsce urodzenia").fill("Kraków");
  await next(page);

  // 2. The pool: 80, 70, 60, 60, 50, 50, 50, 40.
  for (const name of [
    "Zręczność",
    "Inteligencja",
    "Moc",
    "Kondycja",
    "Wykształcenie",
    "Wygląd",
    "Siła",
    "Budowa Ciała",
  ]) {
    await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
    await page.getByRole("button", { name, exact: true }).click();
  }
  await next(page);

  // 3. The occupation's 50×4 points, on skills picked with the Game Master.
  const points = page.getByRole("region", { name: "Pozostało" });
  await expect(points).toContainText("Pozostało200");
  for (const skill of [
    "Broń Palna (Krótka)",
    "Język Obcy (niemiecki)",
    "Nasłuchiwanie",
    "Prawo",
    "Unik",
  ]) {
    await page
      .getByRole("button", { name: "Wybierz", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: skill, exact: true }).click();
  }
  for (const [skill, by] of Object.entries({
    "Broń Palna (Krótka)": 50,
    "Język Obcy (niemiecki)": 49,
    Nasłuchiwanie: 31,
    Prawo: 30,
  })) {
    await raise(page, skill, by);
  }
  await expect(points).toContainText("Pozostało40");
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
  await raise(page, "Unik", 40);
  await expect(points).toContainText("Pozostało0");
  await next(page);

  // 4. The hobby's 70×2, one skill already the occupation's.
  await expect(points).toContainText("Pozostało140");
  await raise(page, "Nasłuchiwanie", 29);
  await raise(page, "Prowadzenie Samochodu", 60);
  await raise(page, "Ukrywanie", 51);
  await expect(points).toContainText("Pozostało0");
  // Back at the occupation's, its value is without them: 20 + 31.
  await page.getByRole("button", { name: "Wstecz" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Nasłuchiwanie" }),
  ).toContainText("51");
  await next(page);
  await next(page);

  // 5. The optional things: a weapon, and one given up again.
  await page.getByRole("button", { name: "Dodaj broń" }).click();
  await page.getByRole("button", { name: "Dodaj broń" }).click();
  await page
    .getByRole("group", { name: "Broń 2" })
    .getByRole("button", { name: "Usuń" })
    .click();
  for (const [label, value] of Object.entries({
    Broń: "Colt",
    Obrażenia: "1K10+2",
    Zasięg: "15 m",
    Ataki: "1 (3)",
    Amunicja: "7",
    Zawodność: "100",
  })) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page
    .getByLabel("Umiejętność")
    .selectOption({ label: "Broń Palna (Krótka): 70" });
  // The story and the belongings.
  for (const [label, value] of Object.entries(STORY)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  for (const [label, value] of Object.entries(BELONGINGS)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByLabel("Co masz przy sobie?").fill("Mapa\nLatarka");
  await next(page);

  // 6–9. The Pulp layer.
  await page.getByRole("button", { name: "Wybierz: Awanturnik" }).click();
  await next(page);
  await page.getByRole("button", { name: "Zręczność: 80" }).click();
  await next(page);
  await pickTalent(page, "Bojowe", "Szybkie Przeładowanie");
  await page.getByRole("button", { name: "Wybierz broń" }).click();
  await page.getByRole("button", { name: "Krótka", exact: true }).click();
  await pickTalent(page, "Użytkowe", "Szczęściarz");
  await next(page);
  await page.getByRole("button", { name: "Dodaj pilotowanie" }).click();
  await page.getByRole("button", { name: "samolot" }).click();
  await raise(page, "Pilotowanie (samolot)", 45);
  await raise(page, "Pływanie", 40);
  await raise(page, "Broń Palna (Krótka)", 15);
  await expect(points).toContainText("Pozostało0");
  await next(page);

  // 10. What the PDF is made of, the weapon's table included.
  const link = await copyLink(page);
  const colt = page.getByRole("row", { name: /^Colt/ });
  await page.emulateMedia({ media: "print" });
  await expectSheet(page, SHEET);
  // The archetype's points count for the weapon too: 70 + 15.
  await expect(colt.getByRole("cell")).toHaveText([
    "85",
    "42",
    "17",
    "1K10+2",
    "15 m",
    "1 (3)",
    "7",
    "100",
  ]);
  await page.emulateMedia({ media: null });
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();

  // The saved sheet.
  await expect(page).toHaveURL(/\/app\/p\/nowa-\w+$/);
  await expectSheet(page, SHEET);
  await expect(page.getByRole("img", { name: /^Portret:/ })).toBeVisible();
  const skills = {
    "Broń Palna (Krótka)": 85,
    "Język Obcy (niemiecki)": 50,
    "Język Ojczysty": 50,
    Majętność: 0,
    Prawo: 35,
    "Mity Cthulhu": 0,
    Nasłuchiwanie: 80,
    "Pilotowanie (samolot)": 46,
    Pływanie: 60,
    "Prowadzenie Samochodu": 80,
    Ukrywanie: 71,
    Unik: 85,
    // Left alone: as printed.
    Okultyzm: 5,
    Spostrzegawczość: 25,
  };
  expect(await sheetSkills(page)).toMatchObject(skills);

  // On the list beside the veterans, and the creator is free for another one.
  await page.goto("app/badacze");
  await expect(page.getByRole("link", { name: /Harvey Smith/ })).toBeVisible();
  await page.getByRole("link", { name: /Zofia Nowak/ }).click();
  await expectSheet(page, SHEET);
  await page.goto("app/nowa");
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("");

  // The Game Master's device knows her only from the link; no portrait there.
  await onAnotherDevice(browser, async (gm) => {
    await gm.goto(link);
    await expectSheet(gm, SHEET);
    expect(await sheetSkills(gm)).toMatchObject(skills);
    await gm.getByRole("tab", { name: "Historia" }).click();
    await expect(section(gm, "Ekwipunek")).toContainText("Mapa\nLatarka");
    await expect(gm.getByRole("img", { name: /^Portret:/ })).toHaveCount(0);
    await gm.goto(link.split("#")[0]);
    await expect(gm.getByText(/Nie ma postaci/)).toBeVisible();
  });
});

test("a hero left half way waits, until started over", async ({ page }) => {
  await page.goto("app/nowa");
  await page.getByLabel("Imię i nazwisko").fill("Jan Kos");
  await page.getByRole("button", { name: "Wybierz profesję" }).click();
  await page.getByRole("button", { name: "Lotnik", exact: true }).click();
  await page.getByRole("button", { name: "Zatwierdź" }).click();
  await page.getByLabel("Wiek").fill("30");
  await next(page);
  await page.getByRole("button", { name: "Siła", exact: true }).click();
  // No skipping ahead to the skills with the pool not handed out.
  await expect(
    page.getByRole("button", { name: "3 Umiejętności zawodowe" }),
  ).toBeDisabled();
  await expect
    .poll(() => page.evaluate(stored, "new-character-draft"))
    .toContain('"S":80');

  // Off to look at a veteran, and back.
  await page.goto("app/p/harvey-smith");
  await expect(
    page.getByRole("heading", { name: "Harvey Smith" }),
  ).toBeVisible();
  await page.goto("app");
  await page.getByRole("link", { name: /Nowy bohater/ }).click();
  await expect(page.getByRole("button", { name: "Siła: 80" })).toBeVisible();

  // Asked first, and "no" changes nothing.
  await page.getByRole("button", { name: "Zacznij od nowa" }).click();
  await page.getByRole("button", { name: "Nie", exact: true }).click();
  await expect(page.getByRole("button", { name: "Siła: 80" })).toBeVisible();
  await page.getByRole("button", { name: "Zacznij od nowa" }).click();
  await page.getByRole("button", { name: "Tak, od nowa" }).click();
  await expect(page.getByText("Krok 1 z 10")).toBeVisible();
  await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
});
