import { describe, expect, it } from "vitest";

import { CHARACTERISTIC_KEYS, parseCharacter } from "@/lib/character";
import {
  createNewDrafts,
  draftBase,
  draftReducer,
  emptyDraft,
  jobSkills,
  POOL,
  poolLeft,
  skillBudget,
  skillPointsLeft,
  toCharacter,
  toEditorState,
  type Draft,
  type DraftAction,
  type Pot,
} from "@/lib/new-character";

import { memoryStorage } from "../memory-storage";

const run = (draft: Draft, ...actions: DraftAction[]) =>
  actions.reduce(draftReducer, draft);

/** S 80, KON 70, BC 60, ZR 60, WYG 50, INT 50, MOC 50, WYK 40. */
const rolled = () =>
  run(
    { ...emptyDraft(), name: " Ada ", occupation: "Antykwariusz ", age: 29 },
    ...CHARACTERISTIC_KEYS.map((key) => ({ type: "pick" as const, key })),
  );

describe("the pool", () => {
  it("hands the values out highest first and takes one back", () => {
    const full = rolled();
    expect(Object.values(full.characteristics)).toEqual(POOL);
    expect(poolLeft(full)).toEqual([]);
    expect(run(full, { type: "pick", key: "S" })).toMatchObject({
      characteristics: { KON: 70 },
    });
    const again = run(
      full,
      { type: "pick", key: "S" },
      { type: "pick", key: "S" },
    );
    expect(again.characteristics.S).toBe(80);
  });

  it("keeps what one value is left when one is taken back", () => {
    expect(poolLeft(run(rolled(), { type: "pick", key: "WYK" }))).toEqual([40]);
  });
});

describe("skill points", () => {
  it("never go into what is given in play", () => {
    const draft = rolled();
    for (const id of ["majetnosc", "mity-cthulhu"]) {
      const spend = { type: "spend", id, points: 5 } as const;
      expect(run(draft, { ...spend, pot: "work" })).toBe(draft);
      expect(run(draft, { ...spend, pot: "spent" })).toBe(draft);
    }
  });

  it("come in two pots, neither of which can be overspent", () => {
    const draft = rolled();
    expect(skillBudget(draft, "work").points).toBe(40 * 4);
    expect(skillBudget(draft, "spent").points).toBe(50 * 2);
    const all = (pot: Pot, points: number): DraftAction => ({
      type: "spend",
      pot,
      id: "prawo",
      points,
    });
    const spent = run(draft, all("work", 999), all("spent", 999));
    expect([spent.work.prawo, spent.spent.prawo]).toEqual([160, 100]);
    expect(skillPointsLeft(spent, "work")).toBe(0);
    expect(skillPointsLeft(spent, "spent")).toBe(0);
    // Both count: 5 to start with, and the two pots.
    expect(toEditorState(spent).values).toEqual({ prawo: 265 });
    const back = run(spent, all("spent", -5));
    expect([back.work.prawo, back.spent.prawo]).toEqual([160, 0]);
  });

  it("start at nothing for a skill nobody knows", () => {
    expect(draftBase(rolled(), "zonglerka")).toBe(0);
    const draft = run(rolled(), {
      type: "spend",
      pot: "spent",
      id: "zonglerka",
      points: 5,
    });
    expect(toEditorState(draft).values).toEqual({ zonglerka: 5 });
  });

  it("sit on top of a base that follows the characteristics", () => {
    const draft = run(
      rolled(),
      { type: "spend", pot: "spent", id: "unik", points: 10 },
      {
        type: "editor",
        action: {
          type: "addSpecialization",
          baseId: "nauka",
          name: "chemia",
          value: 0,
        },
      },
      { type: "spend", pot: "spent", id: "nauka-chemia", points: 20 },
    );
    const state = toEditorState(draft);
    expect(state.values).toEqual({ unik: 40 });
    expect(state.extra[0].value).toBe(21);
    const removed = run(draft, {
      type: "editor",
      action: { type: "removeSpecialization", id: "nauka-chemia" },
    });
    expect(removed.specials).toEqual([]);
    expect(removed.spent["nauka-chemia"]).toBeUndefined();
  });
});

describe("the occupation's skills", () => {
  const as = (occupation: string) =>
    run(rolled(), { type: "patch", patch: { occupation } });
  const names = (draft: Draft) => jobSkills(draft).map((j) => j.skill?.id);
  const talk = (slot: number, id: string, label: string): DraftAction => ({
    type: "job",
    slot,
    skill: { id, label },
  });

  it("fill themselves in where the book leaves no choice", () => {
    expect(names(as("Fotograf"))).toEqual([
      "nauka-chemia",
      "psychologia",
      "spostrzegawczosc",
      "sztuka-rzemioslo-fotografia",
      "ukrywanie",
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("offer a skill once, and let it be given up with its points", () => {
    const draft = run(as("Oszust"), talk(6, "gadanina", "Gadanina"), {
      type: "spend",
      pot: "work",
      id: "gadanina",
      points: 10,
    });
    const [, , , , , , first, second] = jobSkills(draft);
    expect(first.skill?.label).toBe("Gadanina");
    expect(second.options.map((o) => o.id)).toEqual([
      "perswazja",
      "urok-osobisty",
      "zastraszanie",
    ]);
    const without = run(draft, { type: "job", slot: 6, skill: null });
    expect(without).toMatchObject({ picks: {}, work: {} });
  });

  it("write a named specialization in only while it has points", () => {
    const spend = (points: number): DraftAction => ({
      type: "spend",
      pot: "work",
      id: "nauka-chemia",
      points,
    });
    const draft = run(as("Fotograf"), spend(20));
    expect(draft.specials).toEqual([
      { id: "nauka-chemia", label: "Nauka (chemia)" },
    ]);
    expect(toEditorState(draft).extra[0].value).toBe(21);
    expect(run(draft, spend(0)).specials).toEqual([]);
    expect(run(draft, { type: "patch", patch: { work: {} } }).specials).toEqual(
      [],
    );
  });

  it("start over with another occupation, the hobby points staying", () => {
    const greek = { id: "jezyk-obcy-grecki", label: "Język Obcy (grecki)" };
    const draft = run(
      as("Profesor"),
      { type: "job", slot: 0, skill: greek },
      { type: "spend", pot: "work", id: greek.id, points: 30 },
      { type: "spend", pot: "spent", id: "prawo", points: 10 },
    );
    expect(draft.specials).toEqual([greek]);
    const other = run(draft, {
      type: "patch",
      patch: { occupation: "Lotnik" },
    });
    expect(other).toMatchObject({
      work: {},
      picks: {},
      specials: [],
      spent: { prawo: 10 },
    });
  });
});

describe("the finished hero", () => {
  it("carries the Pulp layer and the weapons' values", () => {
    const draft = run(
      rolled(),
      { type: "spend", pot: "spent", id: "bron-krotka", points: 30 },
      {
        type: "editor",
        action: {
          type: "field",
          patch: { archetypeId: "adventurer", coreCharacteristic: "ZR" },
        },
      },
      {
        type: "editor",
        action: { type: "bonus", id: "bron-krotka", points: 15 },
      },
      {
        type: "patch",
        patch: {
          weapons: ["Rewolwer ", " "].map((name) => ({
            name,
            skillId: "bron-krotka",
            damage: "1K8",
            range: "",
            attacks: "",
            ammo: "",
            malfunction: "",
          })),
        },
      },
    );
    const hero = toCharacter({ ...draft, slug: "nowa-1" });
    expect(parseCharacter(hero)).not.toBeNull();
    expect(hero).toMatchObject({
      slug: "nowa-1",
      origin: "new",
      name: "Ada",
      occupation: "Antykwariusz",
      coreOriginal: 60,
      archetypeBonus: { "bron-krotka": 15 },
    });
    expect(hero.characteristics.ZR).toBe(90);
    expect(hero.weapons).toEqual([
      expect.objectContaining({ name: "Rewolwer", skill: 65 }),
    ]);
  });

  it("loses a talent's skill and choice with the talent", () => {
    const talent = (id: string): DraftAction => ({
      type: "editor",
      action: { type: "talent", id },
    });
    const draft = run(
      rolled(),
      talent("moc-parapsychiczna"),
      talent("gadzet"),
      {
        type: "editor",
        action: { type: "talentChoice", id: "gadzet", choice: "Trąbka Babel" },
      },
      {
        type: "editor",
        action: {
          type: "addSpecialization",
          baseId: "moc-parapsychiczna",
          name: "medium",
          value: 0,
        },
      },
    );
    expect(toCharacter(draft).talentChoices).toEqual({
      gadzet: "Trąbka Babel",
    });
    const without = run(draft, talent("moc-parapsychiczna"), talent("gadzet"));
    expect(without).toMatchObject({ specials: [], talentChoices: {} });
  });

  it("can be thrown away", () => {
    expect(run(rolled(), { type: "restart" })).toEqual(emptyDraft());
  });
});

describe("the kept draft", () => {
  it("comes back after a reload, or starts over when unreadable", async () => {
    const storage = memoryStorage();
    const drafts = createNewDrafts(storage);
    expect(await drafts.load()).toEqual(emptyDraft());
    await drafts.save(rolled());
    expect(await drafts.load()).toEqual(rolled());
    await drafts.clear();
    expect(await drafts.load()).toEqual(emptyDraft());
    await storage.set("new-character-draft", { step: "x" });
    expect(await drafts.load()).toEqual(emptyDraft());
  });
});

describe("a draft from when there was one pot of points", () => {
  it("keeps its choices, with both pots full again", async () => {
    const storage = memoryStorage();
    const old: Partial<Draft> = { ...rolled(), spent: { perswazja: 110 } };
    delete old.work;
    await storage.set("new-character-draft", old);
    const draft = await createNewDrafts(storage).load();
    expect(draft).toEqual({ ...rolled(), work: {}, spent: {} });
    expect(skillPointsLeft(draft, "spent")).toBe(100);
  });
});

describe("a saved hero", () => {
  it("is corrected from their own choices, kept apart until saved", async () => {
    const drafts = createNewDrafts(memoryStorage());
    const hero = { ...rolled(), slug: "nowa-1", step: 7 };
    expect(await drafts.hero("nowa-1")).toBeNull();
    await drafts.keep(hero);
    expect(await drafts.hero("nowa-1")).toEqual({ ...hero, step: 0 });
    const changed = { ...hero, name: "Ada Marlowe" };
    await drafts.saveCorrection(changed);
    expect(await drafts.correction("nowa-1")).toEqual(changed);
    expect((await drafts.hero("nowa-1"))?.name).toBe(hero.name);
    await drafts.keep(changed);
    expect(await drafts.correction("nowa-1")).toBeNull();
    await drafts.forget("nowa-1");
    expect(await drafts.hero("nowa-1")).toBeNull();
    expect(run(emptyDraft(), { type: "restart", to: hero })).toBe(hero);
  });
});
