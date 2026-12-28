import { describe, expect, it } from "vitest";

import type { Characteristics } from "@/lib/character";
import {
  findOccupation,
  occupationPoints,
  OCCUPATIONS,
  openSkill,
  pointsFormula,
  slotOptions,
  slotPrompt,
} from "@/lib/rules/occupations";
import { findSkill } from "@/lib/rules/skills";

const C: Characteristics = {
  S: 60,
  ZR: 70,
  MOC: 50,
  KON: 50,
  WYG: 40,
  WYK: 80,
  BC: 50,
  INT: 50,
};
const points = (name: string) => occupationPoints(findOccupation(name), C);
const prompts = (name: string) => findOccupation(name).slots.map(slotPrompt);

describe("occupations", () => {
  it("are the book's 68, each with skills the sheet knows", () => {
    expect(OCCUPATIONS).toHaveLength(68);
    expect(new Set(OCCUPATIONS.map((o) => o.name)).size).toBe(68);
    for (const { name, slots } of OCCUPATIONS) {
      // The book gives these two one more than anybody else.
      const nine = ["Jogin", "Oficer wojskowy"].includes(name);
      expect(slots, name).toHaveLength(nine ? 9 : 8);
      for (const option of slots.flatMap((s) => slotOptions(s, []))) {
        expect(findSkill(option.id), `${name}: ${option.id}`).toBeDefined();
      }
    }
  });

  it("give their points by their own formula, the best way there is", () => {
    expect(points("Archeolog")).toEqual({ points: 320, formula: "WYK×4" });
    expect(points("Atleta")).toEqual({ points: 300, formula: "WYK×2 + ZR×2" });
    expect(points("Muzyk")).toEqual({ points: 300, formula: "WYK×2 + ZR×2" });
    expect(points("Fanatyk").formula).toBe("WYK×2 + MOC×2");
    expect(
      ["Archeolog", "Szofer", "Tramp"].map((name) =>
        pointsFormula(findOccupation(name)),
      ),
    ).toEqual(["WYK×4", "WYK×2 + ZR×2", "WYK×2 + (WYG×2 lub ZR×2 lub S×2)"]);
  });

  it("leave one off the list open: eight skills of any kind", () => {
    const own = findOccupation("Pilotka pocztowa");
    expect(own.credit).toBeUndefined();
    expect(own.slots).toEqual(Array(8).fill("any"));
    expect(points("Pilotka pocztowa").points).toBe(320);
  });
});

describe("an open slot", () => {
  it("says what it asks for", () => {
    expect(prompts("Łowca nagród").slice(0, 2)).toEqual([
      "Broń Palna lub Walka Wręcz (Bijatyka)",
      "Elektryka lub Mechanika",
    ]);
    expect(prompts("Bogaty hobbysta")).toEqual([
      "Broń Palna",
      "Jeździectwo",
      "Język Obcy",
      "Sztuka/Rzemiosło",
      "Umiejętność interpersonalna",
      "Dowolna umiejętność",
      "Dowolna umiejętność",
      "Dowolna umiejętność",
    ]);
  });

  it("offers any skill but the Mythos, with the hero's own ones", () => {
    const own = { id: "nauka-alchemia", label: "Nauka (alchemia)" };
    const ids = slotOptions("any", [own]).map((o) => o.id);
    expect(ids).toEqual(
      expect.arrayContaining([own.id, "prawo", "sztuka-przetrwania"]),
    );
    for (const id of ["mity-cthulhu", "majetnosc", "nauka"]) {
      expect(ids).not.toContain(id);
    }
  });

  it("takes a typed-in name only for any specialization of one skill", () => {
    const { slots } = findOccupation("Oszust");
    expect(openSkill(slots[0])).toBeNull();
    expect(openSkill("any")).toBeNull();
    expect(openSkill(findOccupation("Archeolog").slots[2])).toBe("jezyk-obcy");
  });
});
