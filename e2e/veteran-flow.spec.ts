import { expect, test } from "@playwright/test";

import {
  catchLinks,
  copyLink,
  expectCharacteristic,
  expectSheet,
  next,
  onAnotherDevice,
  openCharacter,
  pickTalent,
  raise,
  section,
  sheetSkills,
  type ExpectedSheet,
} from "./utils";

// The whole way of each of the keeper's veterans: from the first question to
// the sheet the Game Master opens. The steps' own details are in
// editing.spec.ts; here it is what comes out at the end that counts.

type Veteran = {
  slug: string;
  archetype: string;
  /** Only where the archetype leaves a choice. */
  core?: string;
  talents: { category: string; name: string; choice?: [string, RegExp] }[];
  /** Specializations to add first: the buttons to press, in turn. */
  add?: string[];
  points: Record<string, number>;
  /** The only skills that may differ from the old sheet, and their values. */
  raised: Record<string, number>;
  sheet: ExpectedSheet;
};

const VETERANS: Veteran[] = [
  {
    slug: "allan-cooper",
    archetype: "Odkrywca",
    core: "Moc",
    talents: [
      { category: "Fizyczne", name: "Twardziel" },
      { category: "Umysłowe", name: "Silna Wola" },
    ],
    add: ["Dodaj język", "grecki"],
    points: {
      Tropienie: 40,
      Nawigacja: 35,
      Archeologia: 20,
      "Język Obcy (grecki)": 5,
    },
    raised: {
      Tropienie: 90,
      Nawigacja: 55,
      Archeologia: 21,
      "Język Obcy (grecki)": 6,
    },
    sheet: {
      name: "Allan Cooper",
      calling: "Odkrywca / Odkrywca",
      characteristics: {
        S: 80,
        KON: 70,
        BC: 40,
        ZR: 60,
        WYG: 47,
        INT: 60,
        MOC: 90,
        WYK: 50,
      },
      hp: "22/22",
      sanity: "90/90",
      mp: "18/18",
      move: 8,
      damageBonus: "0",
      build: 0,
      dodge: 30,
      talents: ["Twardziel", "Silna Wola"],
      story: { "Ważne osoby": "Harvey Smith", Gotówka: "125$ + 155$" },
    },
  },
  {
    slug: "dave-fitch",
    archetype: "Pomagier",
    core: "Kondycja",
    talents: [
      {
        category: "Użytkowe",
        name: "Gadżet",
        choice: ["Wybierz gadżet", /^Trąbka Babel/],
      },
      { category: "Użytkowe", name: "Cień" },
    ],
    add: ["Dodaj: fotografia"],
    points: {
      Ukrywanie: 9,
      Wspinaczka: 41,
      "Sztuka/Rzemiosło (fotografia)": 50,
    },
    raised: {
      Ukrywanie: 80,
      Wspinaczka: 81,
      "Sztuka/Rzemiosło (fotografia)": 55,
    },
    sheet: {
      name: "Dave Fitch",
      calling: "Muzyk / Pomagier",
      characteristics: {
        S: 50,
        KON: 90,
        BC: 50,
        ZR: 80,
        WYG: 60,
        INT: 70,
        MOC: 35,
        WYK: 50,
      },
      hp: "28/28",
      sanity: "35/97",
      mp: "7/7",
      move: 8,
      damageBonus: "0",
      build: 0,
      dodge: 69,
      talents: ["Gadżet (Trąbka Babel)", "Cień"],
      story: { "Rzeczy osobiste": "trąbka, laleczka voodoo wypchana używkami" },
    },
  },
  {
    slug: "harvey-smith",
    archetype: "Uczony",
    talents: [
      { category: "Umysłowe", name: "Pojętny Uczeń" },
      { category: "Użytkowe", name: "Znajomość Mitów" },
    ],
    add: ["Dodaj naukę", "chemia"],
    points: { Okultyzm: 25, Historia: 50, "Nauka (chemia)": 25 },
    raised: {
      Okultyzm: 80,
      Historia: 55,
      "Nauka (chemia)": 26,
      // The talent's ten, which also lower the most Sanity there can be.
      "Mity Cthulhu": 23,
      // Its base is Wykształcenie, now 90.
      "Język Ojczysty": 90,
    },
    sheet: {
      name: "Harvey Smith",
      calling: "Bogaty hobbysta / Uczony",
      characteristics: {
        S: 40,
        KON: 50,
        BC: 50,
        ZR: 50,
        WYG: 70,
        INT: 60,
        MOC: 55,
        WYK: 90,
      },
      hp: "20/20",
      sanity: "55/76",
      mp: "11/11",
      move: 5,
      damageBonus: "0",
      build: 0,
      dodge: 55,
      talents: ["Pojętny Uczeń", "Znajomość Mitów"],
      story: { Gotówka: "184$" },
    },
  },
  {
    slug: "lawrence-oneal",
    archetype: "Zabijaka",
    core: "Siła",
    talents: [
      {
        category: "Bojowe",
        name: "Szybkie Przeładowanie",
        choice: ["Wybierz broń", /^Krótka/],
      },
      { category: "Bojowe", name: "Celne Oko" },
    ],
    points: {
      Rzucanie: 50,
      Mechanika: 25,
      "Walka Wręcz (Bijatyka)": 15,
      Zastraszanie: 10,
    },
    raised: {
      Rzucanie: 70,
      Mechanika: 35,
      "Walka Wręcz (Bijatyka)": 90,
      Zastraszanie: 90,
    },
    sheet: {
      name: "Lawrence O'Neal",
      calling: "Detektyw policyjny / Zabijaka",
      characteristics: {
        S: 90,
        KON: 50,
        BC: 70,
        ZR: 60,
        WYG: 40,
        INT: 60,
        MOC: 80,
        WYK: 50,
      },
      hp: "24/24",
      sanity: "80/92",
      mp: "16/16",
      // The new strength counts in all three.
      move: 7,
      damageBonus: "+1K4",
      build: 1,
      dodge: 30,
      talents: ["Szybkie Przeładowanie (Krótka)", "Celne Oko"],
      story: { "Znaczące miejsca": "Innsmouth" },
    },
  },
];

for (const veteran of VETERANS) {
  const { slug, sheet } = veteran;

  test(`${sheet.name}, from the 1920s to the Game Master's screen`, async ({
    page,
    browser,
  }) => {
    test.slow();
    await catchLinks(page);

    // From the first question to the old sheet.
    await page.goto("app");
    await page.getByRole("link", { name: /Powrót bohatera/ }).click();
    await page.getByRole("link", { name: new RegExp(sheet.name) }).click();
    const before = await sheetSkills(page);
    await page.getByRole("link", { name: "Czas na Pulp!" }).click();

    // The upgrade.
    await page
      .getByRole("button", {
        name: `Wybierz: ${veteran.archetype}`,
        exact: true,
      })
      .click();
    await next(page);
    if (veteran.core) {
      await expect(page.getByRole("button", { name: "Dalej" })).toBeDisabled();
      await page
        .getByRole("button", { name: new RegExp(`^${veteran.core}: `) })
        .click();
    }
    await next(page);
    for (const { category, name, choice } of veteran.talents) {
      await pickTalent(page, category, name);
      if (!choice) continue;
      await page.getByRole("button", { name: choice[0] }).click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: choice[1] })
        .click();
    }
    await next(page);
    for (const name of veteran.add ?? []) {
      await page.getByRole("button", { name, exact: true }).click();
    }
    for (const [skill, points] of Object.entries(veteran.points)) {
      await raise(page, skill, points);
    }
    await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
      "Pozostało0",
    );
    await next(page);
    await expect(page.getByText("Krok 9 z 9")).toBeVisible();

    // What the PDF is made of, and what the link carries, before saving.
    const link = await copyLink(page);
    await page.emulateMedia({ media: "print" });
    await expectSheet(page, sheet);
    await page.emulateMedia({ media: null });
    await page.getByRole("button", { name: "Zapisz", exact: true }).click();

    // The saved sheet: only what was raised has changed, also after a reload.
    await expect(page).toHaveURL(new RegExp(`/app/p/${slug}$`));
    await expectSheet(page, sheet);
    expect(await sheetSkills(page)).toEqual({ ...before, ...veteran.raised });
    await page.reload();
    await expectSheet(page, sheet);
    await expect(page.getByText(/statystyki z Zew\sCthulhu/)).toHaveCount(0);

    // The Game Master sees the same from the link, with nothing to change;
    // their own copy of the character stays the old one.
    await onAnotherDevice(browser, async (gm) => {
      await gm.goto(link);
      await expect(gm.getByText("Podgląd karty z linku")).toBeVisible();
      await expectSheet(gm, sheet);
      expect(await sheetSkills(gm)).toEqual({ ...before, ...veteran.raised });
      await expect(
        gm.getByRole("link", { name: "Edytuj", exact: true }),
      ).toHaveCount(0);
      await openCharacter(gm, slug);
      await expect(gm.getByText(/statystyki z Zew\sCthulhu/)).toBeVisible();
    });
  });
}

test("a veteran upgraded already can change their mind", async ({ page }) => {
  test.slow();
  await openCharacter(page, "allan-cooper");
  const before = await sheetSkills(page);
  await page.getByRole("link", { name: "Czas na Pulp!" }).click();
  await page.getByRole("button", { name: "Wybierz: Marzyciel" }).click();
  await next(page);
  await next(page);
  await pickTalent(page, "Umysłowe", "Silna Wola");
  await pickTalent(page, "Umysłowe", "Lingwista");
  await next(page);
  await raise(page, "Okultyzm", 50);
  await raise(page, "Historia", 50);
  await next(page);
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();
  await expectCharacteristic(page, "MOC", 90);

  // Another archetype: its points are given anew, and Moc is as it was.
  await page.getByRole("link", { name: "Edytuj", exact: true }).click();
  await page.getByRole("button", { name: "Wybierz: Osiłek" }).click();
  await next(page);
  await next(page);
  await next(page);
  await expect(page.getByRole("region", { name: "Pozostało" })).toContainText(
    "Pozostało100",
  );
  await raise(page, "Rzucanie", 60);
  await raise(page, "Wspinaczka", 40);
  await next(page);
  await page.getByRole("button", { name: "Zapisz", exact: true }).click();

  await expect(
    page.getByText("Odkrywca / Osiłek", { exact: true }),
  ).toBeVisible();
  await expectCharacteristic(page, "MOC", 45);
  await expectCharacteristic(page, "S", 90);
  // S 90 + BC 40 is past the threshold.
  await expect(section(page, "Walka")).toContainText("+1K4");
  expect(await sheetSkills(page)).toEqual({
    ...before,
    Rzucanie: 80,
    Wspinaczka: 60,
  });

  // The list says who they are today.
  await page.goto("app/badacze");
  await expect(page.getByRole("link", { name: /Allan Cooper/ })).toContainText(
    "osiłek",
  );
});
