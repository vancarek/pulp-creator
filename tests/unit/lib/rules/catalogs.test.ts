import { describe, expect, it } from "vitest";

import {
  ARCHETYPES,
  archetypesWith,
  findArchetype,
  skillIdsFor,
} from "@/lib/rules/archetypes";
import { CHARACTERISTICS } from "@/lib/rules/characteristics";
import { SKILLS } from "@/lib/rules/skills";
import { findTalent, TALENTS } from "@/lib/rules/talents";

describe("catalogs", () => {
  it("finds an archetype by id, or nothing for null", () => {
    expect(findArchetype("seeker")?.coreOptions).toEqual(["INT"]);
    expect(findArchetype(null)).toBeUndefined();
    expect(new Set(ARCHETYPES.map((a) => a.id)).size).toBe(ARCHETYPES.length);
  });
  it("lists the 22 archetypes of the book", () => {
    expect(ARCHETYPES).toHaveLength(22);
    for (const a of ARCHETYPES) {
      expect(a.coreOptions.length).toBeGreaterThan(0);
      expect(a.skillLabels.length).toBeGreaterThan(0);
    }
  });
  it("narrows the archetypes to a core characteristic", () => {
    expect(archetypesWith(null)).toBe(ARCHETYPES);
    expect(archetypesWith("BC").map((a) => a.id)).toEqual([
      "bon-vivant",
      "two-fisted",
    ]);
  });
  it("maps printed skill labels to sheet skills", () => {
    const ids = new Set(SKILLS.map((s) => s.id));
    expect(skillIdsFor("Broń Palna (Dowolna)")).toHaveLength(3);
    expect(skillIdsFor("Broń Palna (Krótka)")).toEqual(["bron-krotka"]);
    expect(skillIdsFor("Walka Wręcz (Dowolna)")).toEqual(["walka-wrecz"]);
    expect(skillIdsFor("Nauka (Astronomia)")).toEqual(["nauka"]);
    expect(skillIdsFor("Sztuka/Rzemiosło (Aktorstwo)")).toEqual([
      "sztuka-rzemioslo",
    ]);
    expect(skillIdsFor("Kryptografia")).toEqual([]);
    for (const a of ARCHETYPES) {
      for (const id of a.skills) expect(ids.has(id)).toBe(true);
    }
  });
  it("lists 40 talents, ten per table, with unique ids", () => {
    expect(TALENTS).toHaveLength(40);
    expect(new Set(TALENTS.map((t) => t.id)).size).toBe(40);
    for (const category of ["fizyczne", "umysłowe", "bojowe", "użytkowe"]) {
      const rolls = TALENTS.filter((t) => t.category === category).map(
        (t) => t.roll,
      );
      expect(rolls).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    expect(findTalent("zelazna-kondycja")?.name).toBe("Żelazna Kondycja");
  });
  it("finds no talent that isn't listed", () => {
    expect(findTalent("missing")).toBeUndefined();
  });
});

describe("characteristics", () => {
  it("lists all eight in the sheet's order", () => {
    expect(CHARACTERISTICS.map((c) => c.key)).toEqual([
      "S",
      "ZR",
      "MOC",
      "KON",
      "WYG",
      "WYK",
      "BC",
      "INT",
    ]);
  });
});
