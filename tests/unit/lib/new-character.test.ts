import { describe, expect, it } from "vitest";

import { CHARACTERISTIC_KEYS, parseCharacter } from "@/lib/character";
import {
  createNewDrafts,
  draftBase,
  draftReducer,
  emptyDraft,
  POOL,
  poolLeft,
  skillBudget,
  skillPointsLeft,
  toCharacter,
  toEditorState,
  type Draft,
  type DraftAction,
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
  it("come from WYK and INT and can't be overspent", () => {
    const draft = rolled();
    expect(skillBudget(draft)).toBe(40 * 4 + 50 * 2);
    const spent = run(draft, { type: "spend", id: "prawo", points: 999 });
    expect(spent.spent.prawo).toBe(260);
    expect(skillPointsLeft(spent)).toBe(0);
    const back = run(spent, { type: "spend", id: "prawo", points: -5 });
    expect(back.spent.prawo).toBe(0);
  });

  it("start at nothing for a skill nobody knows", () => {
    expect(draftBase(rolled(), "zonglerka")).toBe(0);
    const draft = run(rolled(), { type: "spend", id: "zonglerka", points: 5 });
    expect(toEditorState(draft).values).toEqual({ zonglerka: 5 });
  });

  it("sit on top of a base that follows the characteristics", () => {
    const draft = run(
      rolled(),
      { type: "spend", id: "unik", points: 10 },
      {
        type: "editor",
        action: {
          type: "addSpecialization",
          baseId: "nauka",
          name: "chemia",
          value: 0,
        },
      },
      { type: "spend", id: "nauka-chemia", points: 20 },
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

  it("marks and unmarks an occupation's skill", () => {
    const marked = run(rolled(), { type: "job", id: "prawo" });
    expect(marked.jobs).toEqual(["prawo"]);
    expect(run(marked, { type: "job", id: "prawo" }).jobs).toEqual([]);
  });
});

describe("the finished hero", () => {
  it("carries the Pulp layer and the weapons' values", () => {
    const draft = run(
      rolled(),
      { type: "spend", id: "bron-krotka", points: 30 },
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
    expect(run(emptyDraft(), { type: "restart", to: hero })).toBe(hero);
  });
});
