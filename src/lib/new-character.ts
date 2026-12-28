import type { KeyValueStore } from "@maat-apps/core/storage";
import { isRecord } from "@maat-apps/core/validation";
import * as v from "valibot";

import {
  BackstorySchema,
  type Character,
  CHARACTERISTIC_KEYS,
  type CharacteristicKey,
  type Characteristics,
} from "./character";
import {
  type EditorAction,
  editorReducer,
  type EditorState,
  finishEditing,
} from "./character-editor";
import { PULP_CORE_VALUE } from "./conversion";
import {
  findOccupation,
  occupationPoints,
  type SkillOption,
  slotOptions,
} from "./rules/occupations";
import { findSkill, skillBase } from "./rules/skills";
import { skillValue } from "./sheet-skills";
import { storage } from "./storage";

// A new hero in the making: what the player has chosen so far, as plain data.
// The card comes first (values from a fixed pool, the occupation's skill points
// and then the hobby ones),
// then the Pulp layer on top, which the upgrade's own editor handles.

/** The values to hand out, one to a characteristic. */
export const POOL = [80, 70, 60, 60, 50, 50, 50, 40];

const text = v.optional(v.string(), "");
const count = v.pipe(v.number(), v.integer(), v.minValue(0));
const points = v.optional(v.record(v.string(), count), {});

const DraftWeaponSchema = v.object({
  name: text,
  /** The skill it rolls against; its value is read off the finished card. */
  skillId: v.string(),
  damage: text,
  range: text,
  attacks: text,
  ammo: text,
  malfunction: text,
});
export type DraftWeapon = v.InferOutput<typeof DraftWeaponSchema>;

const DraftSchema = v.object({
  step: count,
  /** The sheet's address, fixed early: the link is sent before saving. */
  slug: text,
  name: text,
  occupation: text,
  age: count,
  sex: text,
  residence: text,
  birthplace: text,
  portrait: v.nullable(v.string()),
  characteristics: v.partial(
    v.object(v.entriesFromList([...CHARACTERISTIC_KEYS], count)),
  ),
  /** The occupation's points, by skill id. */
  work: points,
  /** What the occupation's open slots were filled with, by the slot's index. */
  picks: v.optional(v.record(v.string(), v.string()), {}),
  /** The hobby points, by skill id. */
  spent: points,
  specials: v.optional(
    v.array(v.object({ id: v.string(), label: v.string() })),
    [],
  ),
  weapons: v.optional(v.array(DraftWeaponSchema), []),
  backstory: BackstorySchema,
  equipment: text,
  spendingLevel: text,
  cash: text,
  assets: text,
  archetypeId: v.nullable(v.string()),
  coreCharacteristic: v.nullable(v.picklist(CHARACTERISTIC_KEYS)),
  bonus: points,
  talentIds: v.optional(v.array(v.string()), []),
  talentChoices: v.optional(v.record(v.string(), v.string()), {}),
});
export type Draft = v.InferOutput<typeof DraftSchema>;

export const emptyDraft = (): Draft =>
  v.parse(DraftSchema, {
    step: 0,
    age: 0,
    portrait: null,
    characteristics: {},
    backstory: {},
    archetypeId: null,
    coreCharacteristic: null,
  });

/** The pool's values not handed out yet, highest first. */
export function poolLeft(draft: Draft): number[] {
  const left = [...POOL];
  for (const value of Object.values(draft.characteristics)) {
    const index = left.indexOf(value as number);
    if (index >= 0) left.splice(index, 1);
  }
  return left;
}

/** All eight, zero where nothing has been handed out. */
export function characteristicsOf(draft: Draft): Characteristics {
  return Object.fromEntries(
    CHARACTERISTIC_KEYS.map((key) => [key, draft.characteristics[key] ?? 0]),
  ) as Characteristics;
}

/** The characteristics with the archetype's core one raised. */
function raised(draft: Draft): Characteristics {
  const all = characteristicsOf(draft);
  const core = draft.coreCharacteristic;
  return core ? { ...all, [core]: Math.max(all[core], PULP_CORE_VALUE) } : all;
}

/** Never bought: the Mythos is learnt in play, Majętność given at the table. */
export const GIVEN_IN_PLAY = ["mity-cthulhu", "majetnosc"];

/** The two pots of skill points: the occupation's, and the hobby ones. */
export type Pot = "work" | "spent";

export function skillBudget(
  draft: Draft,
  pot: Pot,
): { points: number; formula: string } {
  const all = characteristicsOf(draft);
  return pot === "work"
    ? occupationPoints(findOccupation(draft.occupation), all)
    : { points: all.INT * 2, formula: "INT×2" };
}

export function skillPointsLeft(draft: Draft, pot: Pot): number {
  const spent = Object.values(draft[pot]).reduce((sum, n) => sum + n, 0);
  return skillBudget(draft, pot).points - spent;
}

export type JobSkill = {
  slot: number;
  /** What it can be; just the one where the book leaves no choice. */
  options: SkillOption[];
  /** What it is; null until picked. */
  skill: SkillOption | null;
};

/** The occupation's skills, with what the player has picked for the open ones. */
export function jobSkills(draft: Draft): JobSkill[] {
  const slots = findOccupation(draft.occupation).slots.map((slot, index) => {
    const options = slotOptions(slot, draft.specials);
    const id = draft.picks[index];
    const skill =
      options.length === 1
        ? options[0]
        : (options.find((o) => o.id === id) ?? null);
    return { slot: index, options, skill };
  });
  // A skill counts once: what one slot has, another can't offer.
  return slots.map((job) => ({
    ...job,
    options: job.options.filter(
      (o) => !slots.some((s) => s !== job && s.skill?.id === o.id),
    ),
  }));
}

/** Without the specializations among these that nothing uses any more. */
function withoutUnused(draft: Draft, ids: string[]): Draft {
  const used = (id: string) =>
    !!draft.work[id] ||
    !!draft.spent[id] ||
    !!draft.bonus[id] ||
    Object.values(draft.picks).includes(id);
  return {
    ...draft,
    specials: draft.specials.filter((s) => !ids.includes(s.id) || used(s.id)),
  };
}

function withSpecial(draft: Draft, skill: SkillOption): Draft {
  const known =
    !findSkill(skill.id) ||
    findSkill(skill.id)?.id === skill.id ||
    draft.specials.some((s) => s.id === skill.id);
  return known ? draft : { ...draft, specials: [...draft.specials, skill] };
}

/** A skill's starting value for this hero. */
export function draftBase(draft: Draft, id: string): number {
  const def = findSkill(id);
  return def ? skillBase(def, raised(draft)) : 0;
}

export type DraftAction =
  | { type: "patch"; patch: Partial<Draft> }
  /** Hands the next value to a characteristic, or takes its value back. */
  | { type: "pick"; key: CharacteristicKey }
  | { type: "spend"; pot: Pot; id: string; points: number }
  /** Fills one of the occupation's open slots, or empties it. */
  | { type: "job"; slot: number; skill: SkillOption | null }
  /** The upgrade's own steps speak the editor's language. */
  | { type: "editor"; action: EditorAction }
  /** Back to nothing, or, correcting a saved hero, to what was saved. */
  | { type: "restart"; to?: Draft };

/** The draft as the upgrade's editor sees it. */
export function toEditorState(draft: Draft): EditorState {
  const characteristics = raised(draft);
  const bought = (id: string) => (draft.work[id] ?? 0) + (draft.spent[id] ?? 0);
  const total = (id: string) => draftBase(draft, id) + bought(id);
  const specials = new Set(draft.specials.map((s) => s.id));
  return {
    original: characteristicsOf(draft),
    values: Object.fromEntries(
      Object.keys({ ...draft.work, ...draft.spent })
        .filter((id) => bought(id) > 0 && !specials.has(id))
        .map((id) => [id, total(id)]),
    ),
    extra: draft.specials.map((s) => ({
      ...s,
      value: total(s.id),
      ticked: false,
    })),
    bonus: draft.bonus,
    ticked: new Set(),
    character: {
      slug: draft.slug || "nowa",
      origin: "new",
      name: draft.name,
      player: "",
      occupation: draft.occupation,
      archetypeId: draft.archetypeId,
      coreCharacteristic: draft.coreCharacteristic,
      age: draft.age,
      sex: draft.sex,
      residence: draft.residence,
      birthplace: draft.birthplace,
      characteristics,
      luck: 0,
      majorWound: false,
      temporaryInsanity: false,
      indefiniteInsanity: false,
      skills: [],
      weapons: [],
      talentIds: draft.talentIds,
      talentChoices: draft.talentChoices,
      portrait: draft.portrait,
      backstory: draft.backstory,
      equipment: draft.equipment,
      spendingLevel: draft.spendingLevel,
      cash: draft.cash,
      assets: draft.assets,
      fellows: [],
      notes: "",
      updatedAt: new Date(0).toISOString(),
    },
  };
}

export function draftReducer(draft: Draft, action: DraftAction): Draft {
  switch (action.type) {
    case "patch": {
      let next = { ...draft, ...action.patch };
      // Another occupation has other skills: its points are spent anew.
      if (next.occupation !== draft.occupation) {
        next = { ...next, work: {}, picks: {} };
      }
      if (next.work === draft.work && next.picks === draft.picks) return next;
      return withoutUnused(next, [
        ...Object.keys(draft.work),
        ...Object.values(draft.picks),
      ]);
    }
    case "restart":
      return action.to ?? emptyDraft();
    case "pick": {
      const characteristics = { ...draft.characteristics };
      if (characteristics[action.key] !== undefined) {
        delete characteristics[action.key];
      } else {
        // As many values as characteristics: there is always one left.
        characteristics[action.key] = poolLeft(draft)[0];
      }
      return { ...draft, characteristics };
    }
    case "spend": {
      const { pot, id } = action;
      if (GIVEN_IN_PLAY.includes(id)) return draft;
      const current = draft[pot][id] ?? 0;
      // Never more than is left; taking back always works.
      const most = current + Math.max(0, skillPointsLeft(draft, pot));
      const points = Math.min(most, Math.max(0, action.points));
      const next = { ...draft, [pot]: { ...draft[pot], [id]: points } };
      if (pot === "spent") return next;
      // A specialization the occupation names is written in with its points.
      const skill = jobSkills(draft).find((j) => j.skill?.id === id)?.skill;
      return points && skill
        ? withSpecial(next, skill)
        : withoutUnused(next, [id]);
    }
    case "job": {
      const picks = { ...draft.picks };
      const work = { ...draft.work };
      const was = picks[action.slot];
      delete picks[action.slot];
      delete work[was];
      if (action.skill) picks[action.slot] = action.skill.id;
      const next = withoutUnused({ ...draft, picks, work }, [was]);
      return action.skill ? withSpecial(next, action.skill) : next;
    }
    case "editor": {
      const next = editorReducer(toEditorState(draft), action.action);
      const specials = next.extra.map((s) => ({
        id: s.id,
        label: s.label ?? s.id,
      }));
      const gone = draft.specials.filter(
        (s) => !specials.some((n) => n.id === s.id),
      );
      const spent = { ...draft.spent };
      const work = { ...draft.work };
      for (const s of gone) {
        delete spent[s.id];
        delete work[s.id];
      }
      return {
        ...draft,
        spent,
        work,
        specials,
        archetypeId: next.character.archetypeId,
        coreCharacteristic: next.character.coreCharacteristic,
        talentIds: next.character.talentIds,
        talentChoices: next.character.talentChoices,
        bonus: next.bonus,
      };
    }
  }
}

/** The finished hero, as the sheet and the store know them. */
export function toCharacter(draft: Draft): Character {
  const character = finishEditing(toEditorState(draft));
  return {
    ...character,
    occupation: character.occupation.trim(),
    // A weapon without a name is one the player thought better of.
    weapons: draft.weapons
      .filter((w) => w.name.trim())
      .map(({ skillId, name, ...weapon }) => ({
        ...weapon,
        name: name.trim(),
        skill: skillValue(character, skillId),
      })),
  };
}

const KEY = "new-character-draft";
/** What a saved hero was made of, so it can be corrected. */
const heroKey = (slug: string) => `hero:${slug}`;
/** A correction not saved yet. */
const correctionKey = (slug: string) => `hero-correction:${slug}`;

/** The choices behind a hero, kept on the device across reloads. */
export function createNewDrafts(storage: KeyValueStore) {
  async function read(key: string): Promise<Draft | null> {
    let stored = await storage.get<unknown>(key);
    // From when there was one pot: nobody can tell whose its points were, so
    // both pots start full.
    if (isRecord(stored) && !("work" in stored)) {
      stored = { ...stored, spent: {} };
    }
    const result = v.safeParse(DraftSchema, stored);
    return result.success ? result.output : null;
  }
  return {
    /** The hero still being made. */
    load: async (): Promise<Draft> => (await read(KEY)) ?? emptyDraft(),
    save: (draft: Draft): Promise<void> => storage.set(KEY, draft),
    clear: (): Promise<void> => storage.delete(KEY),
    /** A saved hero's choices; null for anyone not made here. */
    hero: (slug: string) => read(heroKey(slug)),
    correction: (slug: string) => read(correctionKey(slug)),
    saveCorrection: (draft: Draft): Promise<void> =>
      storage.set(correctionKey(draft.slug), draft),
    /** On saving: these are the hero's choices from now on. */
    async keep(draft: Draft): Promise<void> {
      await storage.set(heroKey(draft.slug), { ...draft, step: 0 });
      await storage.delete(correctionKey(draft.slug));
    },
    /** The hero is deleted, and their choices with them. */
    async forget(slug: string): Promise<void> {
      await storage.delete(heroKey(slug));
      await storage.delete(correctionKey(slug));
    },
  };
}

export const newDrafts = createNewDrafts(storage);
