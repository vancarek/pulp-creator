import { describe, expect, it } from "vitest";

import {
  editorReducer,
  finishEditing,
  oldSheet,
  pointsLeft,
  sheetValue,
  startEditing,
  type EditorAction,
} from "@/lib/character-editor";

import type { Character } from "@/lib/character";
import { skillValue } from "@/lib/sheet-skills";

import { character } from "../fixtures";

function edit(...actions: EditorAction[]) {
  return actions.reduce(
    editorReducer,
    startEditing(
      character({
        skills: [
          { id: "unik", value: 40, ticked: true },
          { id: "nauka-chemia", label: "Nauka (Chemia)", value: 30 },
        ],
        talentIds: [],
      }),
    ),
  );
}

describe("startEditing", () => {
  it("splits the skills and remembers the CoC characteristics", () => {
    const state = edit();
    expect(state.values).toEqual({ unik: 40 });
    expect(state.extra.map((s) => s.id)).toEqual(["nauka-chemia"]);
    expect([...state.ticked]).toEqual(["unik"]);
    expect(state.original.INT).toBe(70);
  });
});

describe("editorReducer", () => {
  it("patches fields", () => {
    const state = edit({ type: "field", patch: { name: "Nowe Imię" } });
    expect(state.character.name).toBe("Nowe Imię");
  });

  it("edits printed skills and specializations", () => {
    const state = edit(
      { type: "skill", id: "historia", value: 35 },
      { type: "skill", id: "nauka-chemia", value: 45 },
    );
    expect(sheetValue(state, "historia")).toBe(35);
    expect(sheetValue(state, "nauka-chemia")).toBe(45);
    expect(sheetValue(state, "wspinaczka")).toBe(20);
    expect(sheetValue(state, "nieznana")).toBe(0);
  });

  it("derives untouched bases from the current characteristics", () => {
    const state = edit({
      type: "field",
      patch: { coreCharacteristic: "WYK" },
    });
    expect(sheetValue(state, "jezyk-ojczysty")).toBe(90);
  });

  it("adds a specialization once, and removes it with its bonus", () => {
    let state = edit(
      {
        type: "addSpecialization",
        baseId: "jezyk-obcy",
        name: "Francuski",
        value: 21,
      },
      {
        type: "addSpecialization",
        baseId: "jezyk-obcy",
        name: "francuski",
        value: 50,
      },
      { type: "addSpecialization", baseId: "nauka", name: "  ", value: 10 },
    );
    expect(state.extra.map((s) => [s.id, s.label, s.value])).toEqual([
      ["nauka-chemia", "Nauka (Chemia)", 30],
      ["jezyk-obcy-francuski", "Język Obcy (Francuski)", 21],
    ]);
    state = editorReducer(state, {
      type: "bonus",
      id: "jezyk-obcy-francuski",
      points: 10,
    });
    state = editorReducer(state, {
      type: "removeSpecialization",
      id: "jezyk-obcy-francuski",
    });
    expect(state.extra).toHaveLength(1);
    expect(state.bonus).toEqual({});
  });

  it("caps the archetype bonus at 100 points", () => {
    let state = edit(
      { type: "bonus", id: "historia", points: 70 },
      { type: "bonus", id: "unik", points: 50 },
    );
    expect(state.bonus).toEqual({ historia: 70, unik: 30 });
    expect(pointsLeft(state)).toBe(0);
    state = editorReducer(state, { type: "bonus", id: "unik", points: -5 });
    expect(state.bonus.unik).toBe(0);
    expect(pointsLeft(state)).toBe(30);
  });

  it("chooses up to two talents and gives them back", () => {
    const pick = (id: string): EditorAction => ({ type: "talent", id });
    const state = edit(pick("twardziel"), pick("czujnosc"), pick("cien"));
    expect(state.character.talentIds).toEqual(["twardziel", "czujnosc"]);
    expect(editorReducer(state, pick("twardziel")).character.talentIds).toEqual(
      ["czujnosc"],
    );
  });

  it("takes a step's choices back, or everything", () => {
    const chosen = edit(
      { type: "talent", id: "a" },
      { type: "bonus", id: "historia", points: 10 },
    );
    const cleared = [
      { type: "clear", part: "bonus" },
      { type: "clear", part: "talents" },
    ] as const;
    const empty = cleared.reduce(editorReducer, chosen);
    expect(empty.bonus).toEqual({});
    expect(empty.character.talentIds).toEqual([]);
    const restarted = editorReducer(chosen, {
      type: "restart",
      character: character(),
    });
    expect(restarted).toEqual(startEditing(character()));
  });

  it("drops a talent's skill and points with the talent", () => {
    const chosen = edit(
      { type: "talent", id: "moc-parapsychiczna" },
      {
        type: "addSpecialization",
        baseId: "moc-parapsychiczna",
        name: "medium",
        value: 1,
      },
      { type: "bonus", id: "moc-parapsychiczna-medium", points: 10 },
    );
    const without = editorReducer(chosen, {
      type: "talent",
      id: "moc-parapsychiczna",
    });
    expect(without.extra).toEqual(edit().extra);
    expect(without.bonus["moc-parapsychiczna-medium"]).toBeUndefined();
  });

  it("keeps what goes with a talent only as long as the talent", () => {
    const chosen = edit(
      { type: "talent", id: "gadzet" },
      { type: "talentChoice", id: "gadzet", choice: "Plecak odrzutowy" },
    );
    expect(chosen.character.talentChoices).toEqual({
      gadzet: "Plecak odrzutowy",
    });
    const without = editorReducer(chosen, { type: "talent", id: "gadzet" });
    expect(without.character.talentChoices).toEqual({});
  });

  it("recognises a talent typed by name earlier", () => {
    const state = startEditing(
      character({ talentIds: ["żelazna kondycja", "Coś innego"] }),
    );
    expect(state.character.talentIds).toEqual([
      "zelazna-kondycja",
      "Coś innego",
    ]);
  });
});

describe("finishEditing", () => {
  it("rebuilds the skills with the bonus and drops blanks", () => {
    const done = finishEditing(
      edit(
        { type: "field", patch: { name: "  Jan  " } },
        { type: "bonus", id: "unik", points: 10 },
        { type: "talent", id: "twardziel" },
      ),
    );
    expect(done.name).toBe("Jan");
    expect(done.skills).toContainEqual({ id: "unik", value: 50, ticked: true });
    expect(done.talentIds).toEqual(["twardziel"]);
  });
});

describe("a weapon on a veteran's sheet", () => {
  const weapon = {
    name: "Nóż",
    skill: 40,
    damage: "",
    range: "",
    attacks: "",
    ammo: "",
    malfunction: "",
  };

  it("follows its skill where that is known, and keeps its value where not", () => {
    const start = character({
      skills: [{ id: "unik", value: 50 }],
      weapons: [
        { ...weapon, name: " Unik ", skillId: "unik" },
        weapon,
        { ...weapon, name: " " },
      ],
    });
    const state = editorReducer(startEditing(start), {
      type: "bonus",
      id: "unik",
      points: 20,
    });
    expect(finishEditing(state).weapons).toEqual([
      { ...weapon, name: "Unik", skill: 70, skillId: "unik" },
      weapon,
    ]);
  });
});

describe("oldSheet", () => {
  it("shows the values from before the upgrade", () => {
    const start = character({ skills: [{ id: "unik", value: 50 }] });
    const actions: EditorAction[] = [
      { type: "field", patch: { coreCharacteristic: "ZR" } },
      { type: "bonus", id: "unik", points: 20 },
    ];
    const state = actions.reduce(editorReducer, startEditing(start));
    const old = oldSheet(state);
    expect(old.characteristics).toEqual(start.characteristics);
    expect(old.skills.find((s) => s.id === "unik")?.value).toBe(50);
    expect(old.coreCharacteristic).toBeNull();
  });
});

describe("editing again", () => {
  const reopen = (...actions: EditorAction[]) =>
    startEditing(finishEditing(edit(...actions)));

  it("doesn't grant the archetype points twice", () => {
    const state = reopen(
      { type: "bonus", id: "unik", points: 10 },
      { type: "bonus", id: "nauka-chemia", points: 20 },
      { type: "bonus", id: "historia", points: 5 },
    );
    expect(pointsLeft(state)).toBe(65);
    expect(sheetValue(state, "unik")).toBe(40);
    expect(sheetValue(state, "nauka-chemia")).toBe(30);
    expect(sheetValue(state, "historia")).toBe(5);
    expect(finishEditing(state).skills).toEqual(
      finishEditing(
        edit(
          { type: "bonus", id: "unik", points: 10 },
          { type: "bonus", id: "nauka-chemia", points: 20 },
          { type: "bonus", id: "historia", points: 5 },
        ),
      ).skills,
    );
  });

  it("keeps a value below the base that the bonus lifts to it", () => {
    const state = reopen(
      { type: "skill", id: "historia", value: 0 },
      { type: "bonus", id: "historia", points: 5 },
    );
    expect(sheetValue(state, "historia")).toBe(0);
  });

  it("returns the points when the archetype changes", () => {
    const first: EditorAction = {
      type: "field",
      patch: { archetypeId: "pierwszy" },
    };
    const spent: EditorAction = { type: "bonus", id: "unik", points: 10 };
    expect(pointsLeft(reopen(first, spent))).toBe(90);
    const changed = editorReducer(reopen(first, spent), {
      type: "field",
      patch: { archetypeId: "drugi" },
    });
    expect(pointsLeft(changed)).toBe(100);
    expect(sheetValue(changed, "unik")).toBe(40);
  });
});

describe("core characteristic", () => {
  const core = (key: "ZR" | "KON"): EditorAction => ({
    type: "field",
    patch: { coreCharacteristic: key },
  });
  const sheet = edit().original;

  it("raises the chosen one to 90", () => {
    expect(edit(core("ZR")).character.characteristics.ZR).toBe(90);
  });

  it("never lowers a higher value", () => {
    const start = character();
    start.characteristics.ZR = 95;
    const state = editorReducer(startEditing(start), core("ZR"));
    expect(state.character.characteristics.ZR).toBe(95);
  });

  it("raises a value rolled in an earlier version", () => {
    const state = startEditing(
      character({
        coreCharacteristic: "ZR",
        coreOriginal: 55,
        characteristics: { ...character().characteristics, ZR: 75 },
      }),
    );
    expect(state.character.characteristics.ZR).toBe(90);
    expect(state.original.ZR).toBe(55);
  });

  it("restores the sheet's value when another one is chosen", () => {
    const state = edit(core("ZR"), core("KON"));
    expect(state.character.characteristics).toEqual({ ...sheet, KON: 90 });
  });

  it("restores it after saving and editing again", () => {
    const saved = finishEditing(
      edit(core("ZR"), { type: "bonus", id: "majetnosc", points: 5 }),
    );
    const state = startEditing(saved);
    expect(state.original.ZR).toBe(sheet.ZR);
    expect(state.character.characteristics.ZR).toBe(90);
    expect(editorReducer(state, core("KON")).character.characteristics).toEqual(
      { ...sheet, KON: 90 },
    );
  });

  it("lets a skill at its base follow the characteristic back", () => {
    const start = character({ skills: [] });
    const saved = finishEditing(
      [core("ZR"), { type: "bonus", id: "unik", points: 10 } as const].reduce(
        editorReducer,
        startEditing(start),
      ),
    );
    const state = editorReducer(startEditing(saved), core("KON"));
    expect(sheetValue(state, "unik")).toBe(Math.floor(sheet.ZR / 2));
  });

  describe("and a skill written in on the sheet", () => {
    const wyk: EditorAction = {
      type: "field",
      patch: { archetypeId: "a", coreCharacteristic: "WYK" },
    };
    const language = (skills: object[], ...actions: EditorAction[]) =>
      finishEditing(
        actions.reduce(editorReducer, startEditing(character({ skills }))),
      );
    const value = (sheet: Character) => skillValue(sheet, "jezyk-ojczysty");

    // At its base (WYK 75), above it, or left out: the same Język Ojczysty.
    it.each([[75], [77], [undefined]])("lifts %s to its new base", (own) => {
      const skills =
        own === undefined ? [] : [{ id: "jezyk-ojczysty", value: own }];
      const saved = language(skills, wyk);
      expect(value(saved)).toBe(90);
      // Saved again, it stays; another core characteristic takes it back.
      const state = startEditing(saved);
      expect(value(finishEditing(state))).toBe(90);
      expect(value(oldSheet(state))).toBe(own ?? 75);
      expect(value(finishEditing(editorReducer(state, core("KON"))))).toBe(
        own ?? 75,
      );
    });

    it("leaves a higher one, and one its characteristic didn't raise", () => {
      expect(value(language([{ id: "jezyk-ojczysty", value: 95 }], wyk))).toBe(
        95,
      );
      expect(
        value(language([{ id: "jezyk-ojczysty", value: 60 }], core("KON"))),
      ).toBe(60);
    });

    it("adds the archetype's points on top", () => {
      const saved = language([{ id: "jezyk-ojczysty", value: 77 }], wyk, {
        type: "bonus",
        id: "jezyk-ojczysty",
        points: 10,
      });
      expect(value(saved)).toBe(100);
      expect(value(finishEditing(startEditing(saved)))).toBe(100);
      expect(value(oldSheet(startEditing(saved)))).toBe(77);
    });
  });
});
