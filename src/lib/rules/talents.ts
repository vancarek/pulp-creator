// The 40 Pulp talents from the Polish rulebook (chapter 2, tables 3–6). Names
// as printed; summaries are our own short paraphrases: the rulebook's text is
// Chaosium's copyright and this repo is public. Full wording: the book.

export type TalentCategory = "fizyczne" | "umysłowe" | "bojowe" | "użytkowe";

export type TalentDef = {
  id: string;
  name: string;
  category: TalentCategory;
  /** The 1K10 roll that picks it from its table. */
  roll: number;
  summary: string;
};

export const TALENT_CATEGORIES: {
  id: TalentCategory;
  label: string;
  table: number;
}[] = [
  { id: "fizyczne", label: "Fizyczne", table: 3 },
  { id: "umysłowe", label: "Umysłowe", table: 4 },
  { id: "bojowe", label: "Bojowe", table: 5 },
  { id: "użytkowe", label: "Użytkowe", table: 6 },
];

const t = (
  category: TalentCategory,
  roll: number,
  name: string,
  summary: string,
  /** The die goes to a skill, not to a characteristic's test. */
  { skillDie = false } = {},
): TalentDef => ({
  id: name
    .toLowerCase()
    .normalize("NFD")
    .replace(/ł/g, "l")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-"),
  name,
  category,
  roll,
  // The group's reading of the rule, said wherever a bonus die is given.
  summary: skillDie
    ? `${summary} Kość premiowa z tego talentu nie blokuje rozwoju umiejętności na sesji.`
    : summary,
});

export const TALENTS: TalentDef[] = [
  t(
    "fizyczne",
    1,
    "Bystry Wzrok",
    "Kość premiowa do rzutów na Spostrzegawczość.",
    {
      skillDie: true,
    },
  ),
  t(
    "fizyczne",
    2,
    "Szybka Regeneracja",
    "Naturalne leczenie daje do +3 Punktów Wytrzymałości dziennie.",
  ),
  t(
    "fizyczne",
    3,
    "Widzenie w Ciemności",
    "Mrok mniej utrudnia Spostrzegawczość, a strzelanie po ciemku nie daje kostki karnej.",
  ),
  t(
    "fizyczne",
    4,
    "Żelazna Kondycja",
    "Kość premiowa do rzutów na KONDYCJĘ, także do Ruchu w pościgu.",
  ),
  t(
    "fizyczne",
    5,
    "Ciężarowiec",
    "Kość premiowa do rzutów na SIŁĘ przy podnoszeniu rzeczy i ludzi.",
  ),
  t(
    "fizyczne",
    6,
    "Mocna Głowa",
    "Za 5 Szczęścia unikasz skutków upicia się w sztok. W Pulp Cthulhu picie alkoholu chroni Poczytalność i ten talent nie odbiera tego efektu.",
  ),
  t(
    "fizyczne",
    7,
    "Zahartowany",
    "Za 10 Szczęścia zmniejszasz o połowę obrażenia i efekty trucizny lub choroby.",
  ),
  t(
    "fizyczne",
    8,
    "Twardziel",
    "Za 5 Szczęścia ignorujesz do 5 punktów obrażeń z jednej rundy walki.",
  ),
  t("fizyczne", 9, "Czuły Słuch", "Kość premiowa do rzutów na Nasłuchiwanie.", {
    skillDie: true,
  }),
  t("fizyczne", 10, "Bajerant", "Kość premiowa do rzutów na Urok Osobisty.", {
    skillDie: true,
  }),

  t(
    "umysłowe",
    1,
    "Hart Ducha",
    "Nie tracisz Punktów Poczytalności za atakowanie ludzi, widok ran ani trupa.",
  ),
  t(
    "umysłowe",
    2,
    "Nerwy ze Stali",
    "Szczęście zastępuje utratę Punktów Poczytalności: jeden punkt Szczęścia za jeden Punkt Poczytalności.",
  ),
  t("umysłowe", 3, "Silna Wola", "Kość premiowa do rzutów na MOC."),
  t(
    "umysłowe",
    4,
    "Pojętny Uczeń",
    "Czytanie ksiąg mitów i innych zajmuje połowę czasu.",
  ),
  t(
    "umysłowe",
    5,
    "Lingwista",
    "Rozpoznajesz język mowy i pisma; kość premiowa do rzutów na Język.",
    { skillDie: true },
  ),
  t(
    "umysłowe",
    6,
    "Magiczna Intuicja",
    "Nauka czarów trwa o połowę krócej; kość premiowa do rzutów na czarowanie.",
  ),
  t(
    "umysłowe",
    7,
    "Fotograficzna Pamięć",
    "Zapamiętujesz mnóstwo szczegółów; kość premiowa do rzutów na Wiedzę.",
  ),
  t(
    "umysłowe",
    8,
    "Wiedza Tajemna",
    "Jedna specjalizacja Wiedzy Tajemnej (np. o Snach, Wampirach); wymaga punktów umiejętności. Daje nową umiejętność: punkty rozdasz na nią w następnym kroku.",
  ),
  t(
    "umysłowe",
    9,
    "Moc Parapsychiczna",
    "Jedna moc parapsychiczna: wróżbiarstwo, medium, czytanie aury, jasnowidzenie lub telekineza. Daje nową umiejętność: punkty rozdasz na nią w następnym kroku.",
  ),
  t(
    "umysłowe",
    10,
    "Bystry Umysł",
    "Szybko kojarzysz fakty; kość premiowa do rzutów na Inteligencję (nie Pomysłowości).",
  ),

  t("bojowe", 1, "Czujność", "Nie da się Ciebie zaskoczyć w walce."),
  t(
    "bojowe",
    2,
    "Ciężka Ręka",
    "Za 10 Szczęścia dodatkowa kostka obrażeń w walce wręcz.",
  ),
  t(
    "bojowe",
    3,
    "Szybkie Przeładowanie",
    "Dla wybranej Broni Palnej: bez kostki karnej za przeładowanie i strzał w jednej rundzie.",
  ),
  t(
    "bojowe",
    4,
    "Niezwykła Zwinność",
    "Szukanie osłony pod ostrzałem nie kosztuje akcji.",
  ),
  t(
    "bojowe",
    5,
    "Celne Oko",
    "Bez kostki karnej za mały cel ani za strzał do kogoś walczącego w zwarciu.",
  ),
  t(
    "bojowe",
    6,
    "Pewna Postawa",
    "W walce twoja Krzepa liczy się o 1 wyżej przy porównaniu z przeciwnikiem.",
  ),
  t(
    "bojowe",
    7,
    "Szybki Atak",
    "Za 10 Szczęścia dodatkowy atak w zwarciu w tej samej rundzie.",
  ),
  t(
    "bojowe",
    8,
    "Szybkonogi",
    "Za 10 Szczęścia na jedno starcie znosisz przewagę liczebną wroga.",
  ),
  t(
    "bojowe",
    9,
    "Szybkie Dobywanie",
    "Do inicjatywy dodajesz 50 do ZRĘCZNOŚCI, nawet gdy broń nie jest gotowa.",
  ),
  t(
    "bojowe",
    10,
    "Rewolwerowiec",
    "Bez kostki karnej za kolejne strzały z broni krótkiej.",
  ),

  t("użytkowe", 1, "Zakapior", "Kość premiowa do rzutów na Zastraszanie.", {
    skillDie: true,
  }),
  t(
    "użytkowe",
    2,
    "Gadżet",
    "Zaczynasz z jednym gadżetem szalonej nauki (Szalona nauka, str. 91). Wymaga zgody Mistrza Gry.",
  ),
  t(
    "użytkowe",
    3,
    "Szczęściarz",
    "Po odzyskaniu Szczęścia dostajesz dodatkowe +1K10.",
  ),
  t(
    "użytkowe",
    4,
    "Znajomość Mitów",
    "Dodatkowe 10 punktów Mitów Cthulhu. Uwaga: może to obniżyć Poczytalność, bo Mity Cthulhu i Punkty Poczytalności mogą razem wynosić najwyżej 99.",
  ),
  t(
    "użytkowe",
    5,
    "Szalona Nauka",
    "Potrafisz budować i naprawiać urządzenia szalonej nauki (str. 91).",
  ),
  t(
    "użytkowe",
    6,
    "Cień",
    "Kość premiowa do rzutów na Ukrywanie; z ukrycia możesz zaatakować dwa razy z zaskoczenia.",
    { skillDie: true },
  ),
  t(
    "użytkowe",
    7,
    "Majsterkowicz",
    "Kość premiowa do rzutów na Elektrykę, Mechanikę i Obsługę Ciężkiego Sprzętu.",
    { skillDie: true },
  ),
  t(
    "użytkowe",
    8,
    "Zwierzęcy Towarzysz",
    "Zaczynasz z wiernym zwierzakiem; kość premiowa do rzutów na Tresurę Zwierząt.",
    { skillDie: true },
  ),
  t(
    "użytkowe",
    9,
    "Mistrz Kamuflażu",
    "Za 10 Szczęścia kość premiowa do rzutów na Charakteryzację i Aktorstwo (w tym brzuchomówstwo); przejrzenie przebrania staje się Trudne.",
    { skillDie: true },
  ),
  t(
    "użytkowe",
    10,
    "Zaradność",
    "Za 10 Szczęścia znajdujesz pod ręką coś przydatnego (latarkę, linę, broń).",
  ),
];

export const findTalent = (id: string) => TALENTS.find((t) => t.id === id);
