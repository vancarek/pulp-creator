import type { CharacteristicKey, Characteristics } from "../character";
import { specializationId, specializationLabel } from "../conversion";
import { findSkill, SKILLS } from "./skills";
import { PLAIN_FOR_ALL, SPECIALIZATIONS } from "./specializations";

// Occupations from the Polish rulebook (chapter 2, "Krok czwarty: określ
// zawód"): the points' formula, the range of Majętność and the skills.

/**
 * A skill an occupation names: an id, one specialization ("Nauka (Chemia)"),
 * or, without a name, any specialization ("Język Obcy (Dowolny)").
 */
type Named = string | { of: string; name?: string };
/** One of the occupation's skills: any of the named ones, or any at all. */
export type Slot = Named[] | "any";

export type OccupationDef = {
  name: string;
  /**
   * What stands beside WYK×2, doubled: the highest of these counts. With none
   * it is WYK×4.
   */
  points: CharacteristicKey[];
  /**
   * From and to, for Majętność, which the Game Master gives; none for an
   * occupation off the list.
   */
  credit?: [number, number];
  slots: Slot[];
};

const TALK = ["gadanina", "perswazja", "urok-osobisty", "zastraszanie"];
const GUN = ["bron-dluga", "bron-krotka", "bron-pm"];
const LANGUAGE = { of: "jezyk-obcy" };
const ART = { of: "sztuka-rzemioslo" };
const SCIENCE = { of: "nauka" };
const SURVIVAL = { of: "sztuka-przetrwania" };
const art = (name: string) => ({ ...ART, name });
const science = (name: string) => ({ ...SCIENCE, name });
/** "Walka Wręcz (Dowolna)" too: the sheet has only the one line. */
const FIST = "walka-wrecz";
const LIBRARY = "korzystanie-z-bibliotek";
const DRIVING = "prowadzenie-samochodu";
const COMPUTERS = "korzystanie-z-komputerow";

/** A bare skill is a slot of its own; an array is a choice. */
function job(
  name: string,
  points: CharacteristicKey[],
  credit: [number, number],
  ...skills: (Named | Slot)[]
): OccupationDef {
  const slots = skills.map((s): Slot =>
    s === "any" || Array.isArray(s) ? s : [s],
  );
  return { name, points, credit, slots };
}

export const OCCUPATIONS: OccupationDef[] = [
  // prettier-ignore
  ...[
    job("Agent federalny", [], [20, 40], GUN, "perswazja", "prawo", DRIVING, "spostrzegawczosc", "ukrywanie", FIST, "any"),
    job("Aktor (filmowy)", ["WYG"], [20, 90], "charakteryzacja", DRIVING, "psychologia", art("aktorstwo"), TALK, TALK, "any", "any"),
    job("Aktor (sceniczny lub radiowy)", ["WYG"], [9, 40], "charakteryzacja", "historia", "psychologia", art("aktorstwo"), FIST, TALK, TALK, "any"),
    job("Archeolog", [], [10, 40], "archeologia", "historia", LANGUAGE, LIBRARY, "mechanika", [SCIENCE, "nawigacja"], "spostrzegawczosc", "wycena"),
    job("Artysta", ["ZR", "MOC"], [9, 50], ["historia", "wiedza-o-naturze"], LANGUAGE, "psychologia", "spostrzegawczosc", ART, TALK, "any", "any"),
    job("Artysta estradowy", ["WYG"], [9, 70], "charakteryzacja", "nasluchiwanie", "psychologia", ART, TALK, TALK, "any", "any"),
    job("Atleta", ["ZR", "S"], [9, 70], "jezdziectwo", "plywanie", "rzucanie", "skakanie", FIST, "wspinaczka", TALK, "any"),
    job("Barman/Kelnerka", ["WYG"], [8, 25], "ksiegowosc", "nasluchiwanie", "psychologia", "spostrzegawczosc", FIST, TALK, TALK, "any"),
    job("Bibliotekarz", [], [9, 35], LANGUAGE, "jezyk-ojczysty", LIBRARY, "ksiegowosc", "any", "any", "any", "any"),
    job("Bogaty hobbysta", ["WYG"], [50, 99], GUN, "jezdziectwo", LANGUAGE, ART, TALK, "any", "any", "any"),
    job("Bokser/Zapaśnik", ["S"], [9, 60], "psychologia", "skakanie", "spostrzegawczosc", "unik", FIST, "zastraszanie", "any", "any"),
    job("Chuligan", ["ZR", "S"], [3, 10], GUN, "rzucanie", "skakanie", "ukrywanie", FIST, "wspinaczka", "zreczne-palce", TALK),
    job("Człowiek plemienny", ["ZR", "S"], [0, 15], "nasluchiwanie", "okultyzm", "plywanie", ["rzucanie", FIST], "spostrzegawczosc", SURVIVAL, "wiedza-o-naturze", "wspinaczka"),
    job("Detektyw agencji", ["S", "ZR"], [20, 45], GUN, LIBRARY, "prawo", "psychologia", "tropienie", "ukrywanie", FIST, TALK),
    job("Detektyw policyjny", ["ZR", "S"], [20, 50], GUN, ["charakteryzacja", art("aktorstwo")], "nasluchiwanie", "prawo", "psychologia", "spostrzegawczosc", TALK, "any"),
    job("Duchowny", [], [9, 60], "historia", LANGUAGE, LIBRARY, "ksiegowosc", "nasluchiwanie", "psychologia", TALK, "any"),
    job("Działacz związkowy", [], [5, 30], "ksiegowosc", "nasluchiwanie", "ciezki-sprzet", "prawo", "psychologia", FIST, TALK, TALK),
    job("Dziennikarz śledczy", [], [9, 30], "historia", "jezyk-ojczysty", LIBRARY, "psychologia", [art("sztuki piękne"), art("fotografia")], TALK, "any", "any"),
    job("Dziewczyna gangstera", ["WYG"], [10, 80], ["bron-krotka", FIST], "nasluchiwanie", DRIVING, ART, "ukrywanie", TALK, TALK, "any"),
    job("Dżentelmen/Dama", ["WYG"], [40, 90], "bron-dluga", "historia", "jezdziectwo", LANGUAGE, "nawigacja", ART, TALK, TALK),
    job("Egzorcysta", [], [25, 55], "antropologia", "historia", LANGUAGE, LIBRARY, "nasluchiwanie", "okultyzm", "psychologia", "any"),
    job("Fanatyk", ["WYG", "MOC"], [0, 30], "historia", "psychologia", "ukrywanie", TALK, TALK, "any", "any", "any"),
    job("Fotograf", [], [9, 30], science("chemia"), "psychologia", "spostrzegawczosc", art("fotografia"), "ukrywanie", TALK, "any", "any"),
    job("Funkcjonariusz publiczny", ["WYG"], [50, 90], "gadanina", "historia", "jezyk-ojczysty", "nasluchiwanie", "perswazja", "psychologia", "urok-osobisty", "zastraszanie"),
    job("Gangster, Podwładny", ["ZR", "S"], [9, 20], GUN, DRIVING, "psychologia", FIST, TALK, TALK, "any", "any"),
    job("Gangster, Przywódca gangu", ["WYG"], [60, 95], GUN, "nasluchiwanie", "prawo", "psychologia", "spostrzegawczosc", FIST, TALK, TALK),
    job("Gliniarz", ["ZR", "S"], [9, 30], GUN, "pierwsza-pomoc", "prawo", "psychologia", "spostrzegawczosc", FIST, TALK, ["jezdziectwo", DRIVING]),
    job("Hazardzista", ["WYG", "ZR"], [8, 50], "ksiegowosc", "nasluchiwanie", "psychologia", "spostrzegawczosc", art("aktorstwo"), "zreczne-palce", TALK, TALK),
    job("Inżynier", [], [30, 60], "elektryka", LIBRARY, "mechanika", science("chemia"), science("fizyka"), "ciezki-sprzet", art("rysunek techniczny"), "any"),
    job("Jogin", [], [6, 60], "historia", LANGUAGE, "okultyzm", "pierwsza-pomoc", "wiedza-o-naturze", TALK, TALK, "any", "any"),
    job("Kamerdyner/Lokaj/Pokojówka", [], [9, 40], ["ksiegowosc", "wycena"], "nasluchiwanie", "pierwsza-pomoc", "psychologia", "spostrzegawczosc", ART, "any", "any"),
    job("Kasiarz", ["S", "ZR"], [5, 75], GUN, ["elektryka", "mechanika"], "ciezki-sprzet", DRIVING, "slusarstwo", FIST, "zastraszanie", "any"),
    job("Kierowca ucieczkowy", ["ZR", "S"], [9, 20], "ksiegowosc", "mechanika", "nasluchiwanie", "nawigacja", DRIVING, "psychologia", TALK, "any"),
    job("Lekarz", [], [30, 80], { ...LANGUAGE, name: "łacina" }, "medycyna", science("biologia"), science("farmacja"), "pierwsza-pomoc", "psychologia", "any", "any"),
    job("Lotnik", ["ZR"], [30, 60], "elektryka", "ksiegowosc", "mechanika", "nasluchiwanie", "nawigacja", { of: "pilotowanie", name: "samolot" }, "spostrzegawczosc", "any"),
    job("Łowca grubego zwierza", ["ZR", "S"], [20, 50], GUN, [LANGUAGE, SURVIVAL], ["nasluchiwanie", "spostrzegawczosc"], [science("biologia"), science("botanika")], "nawigacja", "tropienie", "ukrywanie", "wiedza-o-naturze"),
    job("Łowca nagród", ["ZR", "S"], [9, 30], [...GUN, FIST], ["elektryka", "mechanika"], "prawo", DRIVING, "psychologia", "tropienie", "ukrywanie", TALK),
    job("Marynarz", ["ZR", "S"], [9, 30], GUN, ["elektryka", "mechanika"], "nawigacja", "pierwsza-pomoc", { of: "pilotowanie", name: "statek" }, "plywanie", { ...SURVIVAL, name: "morze" }, FIST),
    job("Mechanik", [], [9, 40], "elektryka", "mechanika", "ciezki-sprzet", DRIVING, ART, "wspinaczka", "any", "any"),
    job("Misjonarz", ["WYG"], [0, 30], "mechanika", "medycyna", "pierwsza-pomoc", ART, "wiedza-o-naturze", TALK, "any", "any"),
    job("Muzyk", ["WYG", "ZR"], [9, 30], "nasluchiwanie", "psychologia", art("gra na instrumencie"), TALK, "any", "any", "any", "any"),
    job("Naukowiec", [], [9, 50], LANGUAGE, "jezyk-ojczysty", [LIBRARY, COMPUTERS], "spostrzegawczosc", SCIENCE, SCIENCE, SCIENCE, TALK),
    job("Odkrywca", ["WYG", "ZR", "S"], [55, 80], GUN, "historia", LANGUAGE, "nawigacja", ["plywanie", "wspinaczka"], "skakanie", SURVIVAL, "wiedza-o-naturze"),
    job("Oficer wojskowy", ["ZR", "S"], [20, 70], TALK, TALK, GUN, "ksiegowosc", "nawigacja", "pierwsza-pomoc", "psychologia", "any", "any"),
    job("Okultysta", [], [10, 80], "antropologia", "historia", LANGUAGE, LIBRARY, science("astronomia"), "okultyzm", TALK, "any"),
    job("Oszust", ["WYG"], [10, 65], [LANGUAGE, "prawo"], "nasluchiwanie", "psychologia", art("aktorstwo"), "wycena", "zreczne-palce", TALK, TALK),
    job("Parapsycholog", [], [9, 30], "antropologia", "historia", LANGUAGE, LIBRARY, "okultyzm", "psychologia", art("fotografia"), "any"),
    job("Pielęgniarz/Pielęgniarka", [], [9, 30], "medycyna", "nasluchiwanie", science("biologia"), science("chemia"), "pierwsza-pomoc", "psychologia", "spostrzegawczosc", TALK),
    job("Pisarz", [], [9, 30], "historia", LANGUAGE, "jezyk-ojczysty", LIBRARY, ["okultyzm", "wiedza-o-naturze"], "psychologia", art("literatura"), "any"),
    job("Płatny zbir", ["S"], [5, 30], GUN, DRIVING, "psychologia", "spostrzegawczosc", "ukrywanie", FIST, TALK, TALK),
    job("Pracownik tymczasowy", ["ZR", "S"], [0, 10], "mechanika", "nawigacja", ART, "wiedza-o-naturze", "wspinaczka", "zreczne-palce", "any", "any"),
    job("Profesor", [], [20, 70], LANGUAGE, "jezyk-ojczysty", LIBRARY, "psychologia", "any", "any", "any", "any"),
    job("Prostytutka", ["WYG"], [5, 50], "psychologia", ART, "ukrywanie", "unik", "zreczne-palce", TALK, TALK, "any"),
    job("Prywatny detektyw", ["ZR", "S"], [9, 30], "charakteryzacja", LIBRARY, "prawo", "psychologia", "spostrzegawczosc", art("fotografia"), TALK, "any"),
    job("Przestępca", ["ZR", "WYG"], [5, 65], [...GUN, FIST], ["charakteryzacja", ART], ["mechanika", "slusarstwo"], "psychologia", "spostrzegawczosc", "ukrywanie", "wycena", TALK),
    job("Przywódca kultu", ["WYG"], [30, 60], "ksiegowosc", "okultyzm", "psychologia", "spostrzegawczosc", TALK, TALK, "any", "any"),
    job("Reporter", [], [9, 30], "historia", "jezyk-ojczysty", "nasluchiwanie", "psychologia", "spostrzegawczosc", art("aktorstwo"), "ukrywanie", TALK),
    // Printed as "ZR×2 + S×2", read as the "lub" every other formula has.
    job("Robotnik", ["ZR", "S"], [5, 20], "elektryka", "mechanika", "ciezki-sprzet", "pierwsza-pomoc", DRIVING, "rzucanie", FIST, "any"),
    job("Sekretarz/Sekretarka", ["ZR", "WYG"], [9, 30], "jezyk-ojczysty", [LIBRARY, COMPUTERS], "ksiegowosc", "psychologia", [art("pisanie na maszynie"), art("stenografia")], TALK, TALK, "any"),
    job("Strażnik leśny", ["ZR", "S"], [5, 20], GUN, "nasluchiwanie", "nawigacja", "pierwsza-pomoc", "spostrzegawczosc", SURVIVAL, "tropienie", "wiedza-o-naturze"),
    job("Student/Stażysta", [], [5, 10], ["jezyk-ojczysty", LANGUAGE], LIBRARY, "nasluchiwanie", SCIENCE, SCIENCE, SCIENCE, "any", "any"),
    job("Szofer", ["ZR"], [10, 40], "mechanika", "nasluchiwanie", "nawigacja", DRIVING, "spostrzegawczosc", TALK, TALK, "any"),
    job("Szpieg", ["WYG", "ZR"], [20, 60], GUN, ["charakteryzacja", art("aktorstwo")], LANGUAGE, "nasluchiwanie", "psychologia", "ukrywanie", "zreczne-palce", TALK),
    job("Tramp", ["WYG", "ZR", "S"], [0, 5], "nasluchiwanie", "nawigacja", "skakanie", "ukrywanie", "wspinaczka", TALK, "any", "any"),
    job("Włamywacz", ["ZR"], [5, 40], ["elektryka", "mechanika"], "nasluchiwanie", "spostrzegawczosc", "slusarstwo", "ukrywanie", "wspinaczka", "wycena", "zreczne-palce"),
    job("Włóczęga", ["WYG", "ZR"], [0, 5], "nasluchiwanie", "nawigacja", "skakanie", ART, ["slusarstwo", "zreczne-palce"], "ukrywanie", "wspinaczka", "any"),
    job("Zabójca", ["ZR", "S"], [30, 60], GUN, "charakteryzacja", "elektryka", "mechanika", "psychologia", "slusarstwo", "ukrywanie", FIST),
    job("Żołnierz", ["ZR", "S"], [9, 30], GUN, ["plywanie", "wspinaczka"], SURVIVAL, "ukrywanie", "unik", FIST, [LANGUAGE, "mechanika", "pierwsza-pomoc"], [LANGUAGE, "mechanika", "pierwsza-pomoc"]),
  ],
];

/** One typed in: WYK×4 on eight skills, agreed with the Game Master. */
export function findOccupation(name: string): OccupationDef {
  return (
    OCCUPATIONS.find((o) => o.name === name) ?? {
      name,
      points: [],
      slots: Array<Slot>(8).fill("any"),
    }
  );
}

/** The occupation's points and how they come about, the best way there is. */
export function occupationPoints(
  occupation: OccupationDef,
  c: Characteristics,
): { points: number; formula: string } {
  const [best] = [...occupation.points].sort((a, b) => c[b] - c[a]);
  return best
    ? { points: c.WYK * 2 + c[best] * 2, formula: `WYK×2 + ${best}×2` }
    : { points: c.WYK * 4, formula: "WYK×4" };
}

/** The points' formula with every characteristic it allows. */
export function pointsFormula({ points }: OccupationDef): string {
  if (!points.length) return "WYK×4";
  const rest = points.map((key) => `${key}×2`).join(" lub ");
  return `WYK×2 + ${points.length > 1 ? `(${rest})` : rest}`;
}

export type SkillOption = { id: string; label: string };

const special = (of: string, name: string): SkillOption => ({
  id: specializationId(of, name),
  label: specializationLabel(of, name),
});

const plain = (id: string): SkillOption => ({
  id,
  label: findSkill(id)?.name ?? id,
});

/** Every specialization on offer, and those the hero has of their own. */
function specializations(of: string, own: SkillOption[]): SkillOption[] {
  const usual = SPECIALIZATIONS[of].names.map((name) => special(of, name));
  return [
    ...(of === PLAIN_FOR_ALL ? [plain(of)] : []),
    ...usual,
    ...own.filter(
      (s) => findSkill(s.id)?.id === of && !usual.some((u) => u.id === s.id),
    ),
  ];
}

/** What a slot can be filled with; a single option is no choice at all. */
export function slotOptions(slot: Slot, own: SkillOption[]): SkillOption[] {
  const named: Named[] =
    slot === "any"
      ? // Neither is bought: they are given in play.
        SKILLS.filter(
          (s) => !s.talent && !["mity-cthulhu", "majetnosc"].includes(s.id),
        ).map((s) => (s.specialization ? { of: s.id } : s.id))
      : slot;
  return named
    .flatMap((n) => {
      if (typeof n === "string") return [plain(n)];
      return n.name ? [special(n.of, n.name)] : specializations(n.of, own);
    })
    .sort((a, b) => a.label.localeCompare(b.label, "pl"));
}

/** The skill whose any specialization the slot asks for, and nothing else. */
export function openSkill(slot: Slot): string | null {
  const only = slot !== "any" && slot.length === 1 ? slot[0] : null;
  return only && typeof only !== "string" && !only.name ? only.of : null;
}

/** What a slot's name alone doesn't say. */
export function slotHint(slot: Slot): string | undefined {
  if (slot !== TALK) return undefined;
  return TALK.map((id) => plain(id).label).join(", ");
}

/** What an open slot asks for, in the book's words. */
export function slotPrompt(slot: Slot): string {
  if (slot === "any") return "Dowolna umiejętność";
  if (slot === TALK) return "Umiejętność interpersonalna";
  const names = slot
    // The three kinds of firearms are one entry in the book.
    .filter((n) => !GUN.includes(n as string) || slot.length < GUN.length)
    .map((n) => {
      if (typeof n === "string") return plain(n).label;
      return n.name ? special(n.of, n.name).label : plain(n.of).label;
    });
  if (names.length < slot.length) names.unshift("Broń Palna");
  return names.join(" lub ");
}
