import type { KeyValueStore } from "@maat-apps/core/storage";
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
import { findSkill, skillBase } from "./rules/skills";
import { skillValue } from "./sheet-skills";
import { storage } from "./storage";

// A new hero in the making: what the player has chosen so far, as plain data.
// The card comes first (values from a fixed pool, one pot of skill points),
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
  /** Skill points from the card's pot, by skill id. */
  spent: points,
  /** Skills marked as the occupation's: a note for the player, no rule. */
  jobs: v.optional(v.array(v.string()), []),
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

/** The card's one pot of skill points: WYK×4 and INT×2. */
export function skillBudget(draft: Draft): number {
  const { WYK, INT } = characteristicsOf(draft);
  return WYK * 4 + INT * 2;
}

export function skillPointsLeft(draft: Draft): number {
  const spent = Object.values(draft.spent).reduce((sum, n) => sum + n, 0);
  return skillBudget(draft) - spent;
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
  | { type: "spend"; id: string; points: number }
  | { type: "job"; id: string }
  /** The upgrade's own steps speak the editor's language. */
  | { type: "editor"; action: EditorAction }
  /** Back to nothing, or, correcting a saved hero, to what was saved. */
  | { type: "restart"; to?: Draft };

/** The draft as the upgrade's editor sees it. */
export function toEditorState(draft: Draft): EditorState {
  const characteristics = raised(draft);
  const total = (id: string) => draftBase(draft, id) + (draft.spent[id] ?? 0);
  const specials = new Set(draft.specials.map((s) => s.id));
  return {
    original: characteristicsOf(draft),
    values: Object.fromEntries(
      Object.entries(draft.spent)
        .filter(([id, n]) => n > 0 && !specials.has(id))
        .map(([id]) => [id, total(id)]),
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
    case "patch":
      return { ...draft, ...action.patch };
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
      const current = draft.spent[action.id] ?? 0;
      // Never more than is left; taking back always works.
      const most = current + Math.max(0, skillPointsLeft(draft));
      const next = Math.min(most, Math.max(0, action.points));
      return { ...draft, spent: { ...draft.spent, [action.id]: next } };
    }
    case "job": {
      const jobs = draft.jobs.includes(action.id)
        ? draft.jobs.filter((id) => id !== action.id)
        : [...draft.jobs, action.id];
      return { ...draft, jobs };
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
      for (const s of gone) delete spent[s.id];
      return {
        ...draft,
        spent,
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
    const result = v.safeParse(DraftSchema, await storage.get<unknown>(key));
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
  };
}

export const newDrafts = createNewDrafts(storage);
