// What a talent asks to pick along with it. Names as the book prints them;
// descriptions are our own short paraphrases: this repo is public.

export type TalentChoice = {
  /** The button's words, and the list's title. */
  add: string;
  title: string;
  options: { name: string; hint?: string }[];
};

export const TALENT_CHOICES: Record<string, TalentChoice> = {
  gadzet: {
    add: "Wybierz gadżet",
    title: "Gadżet",
    options: [
      {
        name: "Wytrych automatyczny",
        hint: "40% na otwarcie zamka dla laika.",
      },
      { name: "Głosozmieniacz", hint: "Zmienia głos w słuchawce telefonu." },
      { name: "Wykrywacz duchów", hint: "60% na wykrycie ducha w pobliżu." },
      {
        name: "Promień śmierci",
        hint: "Laser: 1K10+5 obrażeń, omija zwykły pancerz.",
      },
      { name: "Trąbka Babel", hint: "Rozumiesz każdy ziemski język." },
      { name: "Przenośny telefon", hint: "Para aparatów o zasięgu 1,5 km." },
      { name: "Myślowzmacniacz", hint: "Czytanie zajmuje połowę czasu." },
      { name: "Plecak odrzutowy", hint: "Cztery skoki po 60 m w górę." },
      {
        name: "Pociski ze Znakiem Starszych Bogów",
        hint: "+1K10+1 obrażeń niektórym istotom z mitów.",
      },
    ],
  },
  "szybkie-przeladowanie": {
    add: "Wybierz broń",
    title: "Broń Palna",
    options: [
      { name: "Karabin/Strzelba" },
      { name: "Krótka" },
      { name: "Pistolet Maszynowy" },
    ],
  },
};
