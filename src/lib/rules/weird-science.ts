// Mad science as the two talents that bring it need it (rulebook, chapter 6):
// our own short summary, as this repo is public. Gadgets are in talent-choices.

/** The talents whose rows offer the summary. */
export const WEIRD_SCIENCE_TALENTS = ["gadzet", "szalona-nauka"];

export const WEIRD_SCIENCE: { title: string; lines: string[] }[] = [
  {
    title: "Kto może",
    lines: [
      "Mózgowiec, Złota rączka oraz postać z talentem Szalona Nauka albo Gadżet, jeśli Mistrz Gry na to pozwoli.",
    ],
  },
  {
    title: "Budowa",
    lines: [
      "Potrzebne są części, surowce, maszyny i narzędzia, a to kosztuje.",
      "Po pracy testujesz umiejętności, np. Elektrykę, Mechanikę, Korzystanie z Komputerów, a przy dziwnych przedmiotach Okultyzm lub Mity Cthulhu.",
      "Po porażce trzeba poświęcić tyle samo czasu, żeby spróbować znowu. Nieudane forsowanie może skończyć się wybuchem.",
    ],
  },
  {
    title: "Jak mocny jest gadżet",
    lines: [
      "Normalny: jedna prosta, niegroźna funkcja; 40% szansy w zastępstwie umiejętności.",
      "Trudny: funkcja złożona lub niszcząca; 60% szansy albo kość premiowa (1K4 użycia).",
      "Ekstremalny: coś naprawdę dziwnego lub związanego z mitami; 90% szansy albo kość premiowa (1K10 użyć).",
    ],
  },
];
