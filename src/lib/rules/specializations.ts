import type { ArchetypeDef } from "./archetypes";
import { SKILLS } from "./skills";

// What the specialization skills offer to pick from. A draft, to verify against
// the book; anything else can be typed in.

/** Everyone has it unspecialized too, on top of any specialization. */
export const PLAIN_FOR_ALL = "sztuka-przetrwania";

export const SPECIALIZATIONS: Record<string, { add: string; names: string[] }> =
  {
    "jezyk-obcy": {
      add: "Dodaj język",
      names: [
        "arabski",
        "chiński",
        "francuski",
        "grecki",
        "hiszpański",
        "łacina",
        "niemiecki",
        "rosyjski",
        "włoski",
      ],
    },
    nauka: {
      add: "Dodaj naukę",
      names: [
        "astronomia",
        "biologia",
        "botanika",
        "chemia",
        "farmacja",
        "fizyka",
        "geologia",
        "matematyka",
        "meteorologia",
        "zoologia",
      ],
    },
    "moc-parapsychiczna": {
      add: "Dodaj moc",
      names: [
        "czytanie aury",
        "jasnowidzenie",
        "medium",
        "telekineza",
        "wróżbiarstwo",
      ],
    },
    "wiedza-tajemna": {
      add: "Dodaj wiedzę tajemną",
      names: ["o snach", "o wampirach"],
    },
    pilotowanie: {
      add: "Dodaj pilotowanie",
      names: ["balon", "łódź", "samolot", "sterowiec"],
    },
    "sztuka-przetrwania": {
      add: "Dodaj sztukę przetrwania",
      names: ["arktyka", "dżungla", "góry", "las", "morze", "pustynia"],
    },
    "sztuka-rzemioslo": {
      add: "Dodaj sztukę/rzemiosło",
      names: [
        "aktorstwo",
        "fałszerstwo",
        "fotografia",
        "kucharstwo",
        "literatura",
        "malarstwo",
        "muzyka",
        "rzeźba",
        "stolarstwo",
        "śpiew",
      ],
    },
  };

/**
 * What an archetype says about each specialization skill it lists: any one may
 * be chosen, or only the ones the book names.
 */
export function specializationChoices(
  archetype: ArchetypeDef,
): { baseId: string; any: boolean; fixed: string[] }[] {
  return SKILLS.filter((s) => s.specialization).flatMap((skill) => {
    const named = archetype.skillLabels
      .filter((label) => label.startsWith(`${skill.name} (`))
      .map((label) => label.slice(skill.name.length + 2, -1));
    if (!named.length) return [];
    const any = named.some((name) => /^dowoln/i.test(name));
    const fixed = any ? [] : named.map((name) => name.toLocaleLowerCase("pl"));
    return [{ baseId: skill.id, any, fixed }];
  });
}
