import type { Character, CharacteristicKey, SkillValue } from "./character";
import {
  ARCHETYPE_POINTS,
  bonusSpent,
  buildSkills,
  printedValues,
  PULP_CORE_VALUE,
  type SkillValues,
  specializationId,
  specializationLabel,
  specializations,
} from "./conversion";
import { findSkill, skillBase } from "./rules/skills";
import { TALENTS } from "./rules/talents";
import { skillValue } from "./sheet-skills";

// The sheet editor's state: the character being edited, with its skills split
// into what the Call of Cthulhu sheet says (`values`, `extra`) and the Pulp
// archetype's bonus points on top (`bonus`), so the bonus can be spent and
// taken back without losing the original values.

export type EditorState = {
  character: Character;
  /** The CoC sheet's characteristics, from before the Pulp upgrade. */
  original: Character["characteristics"];
  values: SkillValues;
  extra: SkillValue[];
  bonus: SkillValues;
  ticked: Set<string>;
};

export type EditorAction =
  | { type: "field"; patch: Partial<Omit<Character, "skills">> }
  | { type: "skill"; id: string; value: number }
  | { type: "addSpecialization"; baseId: string; name: string; value: number }
  | { type: "removeSpecialization"; id: string }
  | { type: "bonus"; id: string; points: number }
  /** Chooses the talent, or gives it back when already chosen. */
  | { type: "talent"; id: string }
  /** What goes with a chosen talent. */
  | { type: "talentChoice"; id: string; choice: string }
  /** Takes back every point, or both talents. */
  | { type: "clear"; part: "bonus" | "talents" }
  /** Everything back to what the card says. */
  | { type: "restart"; character: Character };

export const TALENT_SLOTS = 2;

/** Without what a talent no longer chosen had brought. */
function withoutTalentSkills(
  state: EditorState,
  talentIds: string[],
): EditorState {
  const lost = (id: string) => {
    const talent = findSkill(id)?.talent;
    return !!talent && !talentIds.includes(talent);
  };
  return {
    ...state,
    character: {
      ...state.character,
      talentIds,
      talentChoices: Object.fromEntries(
        Object.entries(state.character.talentChoices).filter(([id]) =>
          talentIds.includes(id),
        ),
      ),
    },
    extra: state.extra.filter((s) => !lost(s.id)),
    bonus: Object.fromEntries(
      Object.entries(state.bonus).filter(([id]) => !lost(id)),
    ),
  };
}

/** The characteristics with the core one raised (never lowered). */
function raised(
  characteristics: Character["characteristics"],
  core: CharacteristicKey,
  original: number,
): Character["characteristics"] {
  return { ...characteristics, [core]: Math.max(original, PULP_CORE_VALUE) };
}

/** A talent's id, also for one typed by name in an earlier version. */
function talentId(value: string): string {
  const name = value.toLocaleLowerCase("pl");
  const known = TALENTS.find((t) => t.name.toLocaleLowerCase("pl") === name);
  return known?.id ?? value;
}

export function startEditing(character: Character): EditorState {
  // The stored skills include the bonus of earlier edits: take it back out, so
  // it isn't granted a second time.
  const bonus = { ...character.archetypeBonus };
  const values = printedValues(character.skills);
  const extra = specializations(character.skills).map((s) => ({
    ...s,
    value: Math.max(0, s.value - (bonus[s.id] ?? 0)),
  }));
  for (const [id, points] of Object.entries(bonus)) {
    const def = findSkill(id);
    // Specializations were handled above (findSkill resolves them to their base).
    if (!def || extra.some((s) => s.id === id)) continue;
    const total = values[id] ?? skillBase(def, character.characteristics);
    const value = Math.max(0, total - points);
    // Back at its base, it follows the characteristic again (Unik, a new core).
    if (value === skillBase(def, character.characteristics)) delete values[id];
    else values[id] = value;
  }
  Object.assign(values, character.skillOriginals);
  const { coreCharacteristic: core, coreOriginal } = character;
  const original = { ...character.characteristics };
  if (core && coreOriginal !== undefined) original[core] = coreOriginal;
  return {
    character: {
      ...character,
      // Saved before the raise was automatic, it may hold a rolled value.
      characteristics: core
        ? raised(character.characteristics, core, original[core])
        : character.characteristics,
      talentIds: character.talentIds.map(talentId),
    },
    original,
    values,
    extra,
    bonus,
    ticked: new Set(character.skills.filter((s) => s.ticked).map((s) => s.id)),
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(
    max,
    Math.max(min, Number.isFinite(value) ? Math.round(value) : min),
  );

/**
 * A written-in value, at least at its base where the core characteristic raised
 * that: Język Ojczysty grows with Wykształcenie, Unik with Zręczność.
 */
function lifted(state: EditorState, id: string, value: number): number {
  const def = findSkill(id);
  if (!def) return value;
  const base = skillBase(def, state.character.characteristics);
  return base > skillBase(def, state.original) ? Math.max(value, base) : value;
}

/** A skill's value before the bonus: what the CoC sheet says, or its base. */
export function sheetValue(state: EditorState, id: string): number {
  const own = state.values[id] ?? state.extra.find((s) => s.id === id)?.value;
  if (own !== undefined) return lifted(state, id, own);
  const def = findSkill(id);
  return def ? skillBase(def, state.character.characteristics) : 0;
}

export function pointsLeft(state: EditorState): number {
  return ARCHETYPE_POINTS - bonusSpent(state.bonus);
}

export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  const { character } = state;
  switch (action.type) {
    case "clear":
      return action.part === "bonus"
        ? { ...state, bonus: {} }
        : withoutTalentSkills(state, []);
    case "restart":
      return startEditing(action.character);
    case "field": {
      const { archetypeId } = action.patch;
      // Another archetype has other skills: the points are spent anew.
      const changed =
        archetypeId !== undefined && archetypeId !== character.archetypeId;
      const next = { ...character, ...action.patch };
      // A core characteristic no longer chosen goes back to the sheet's value.
      const old = character.coreCharacteristic;
      if (old && next.coreCharacteristic !== old) {
        next.characteristics = {
          ...next.characteristics,
          [old]: state.original[old],
        };
      }
      const core = next.coreCharacteristic;
      if (core) {
        next.characteristics = raised(
          next.characteristics,
          core,
          state.original[core],
        );
      }
      return {
        ...state,
        character: next,
        bonus: changed ? {} : state.bonus,
      };
    }
    case "skill": {
      const value = clamp(action.value, 0, 999);
      if (state.extra.some((s) => s.id === action.id)) {
        return {
          ...state,
          extra: state.extra.map((s) =>
            s.id === action.id ? { ...s, value } : s,
          ),
        };
      }
      return { ...state, values: { ...state.values, [action.id]: value } };
    }
    case "addSpecialization": {
      const name = action.name.trim();
      const id = specializationId(action.baseId, name);
      if (!name || state.extra.some((s) => s.id === id)) return state;
      return {
        ...state,
        extra: [
          ...state.extra,
          {
            id,
            label: specializationLabel(action.baseId, name),
            value: clamp(action.value, 0, 999),
            ticked: false,
          },
        ],
      };
    }
    case "removeSpecialization": {
      const bonus = { ...state.bonus };
      delete bonus[action.id];
      return {
        ...state,
        extra: state.extra.filter((s) => s.id !== action.id),
        bonus,
      };
    }
    case "bonus": {
      const current = state.bonus[action.id] ?? 0;
      const points = clamp(action.points, 0, current + pointsLeft(state));
      return { ...state, bonus: { ...state.bonus, [action.id]: points } };
    }
    case "talentChoice": {
      const talentChoices = {
        ...character.talentChoices,
        [action.id]: action.choice,
      };
      return { ...state, character: { ...character, talentChoices } };
    }
    case "talent": {
      const { talentIds } = character;
      if (talentIds.includes(action.id)) {
        const rest = talentIds.filter((id) => id !== action.id);
        return withoutTalentSkills(state, rest);
      }
      if (talentIds.length >= TALENT_SLOTS) return state;
      return {
        ...state,
        character: { ...character, talentIds: [...talentIds, action.id] },
      };
    }
  }
}

/** The character to save: skills rebuilt with the bonus, blanks dropped. */
export function finishEditing(state: EditorState): Character {
  const { character } = state;
  const values = Object.fromEntries(
    Object.entries(state.values).map(([id, own]) => [
      id,
      lifted(state, id, own),
    ]),
  );
  const originals = Object.entries(state.values).filter(
    ([id, own]) => values[id] !== own,
  );
  const finished: Character = {
    ...character,
    name: character.name.trim(),
    coreOriginal: character.coreCharacteristic
      ? state.original[character.coreCharacteristic]
      : undefined,
    skillOriginals: originals.length
      ? Object.fromEntries(originals)
      : undefined,
    archetypeBonus: Object.fromEntries(
      Object.entries(state.bonus).filter(([, points]) => points > 0),
    ),
    skills: buildSkills({
      values,
      extra: state.extra,
      bonus: state.bonus,
      ticked: state.ticked,
      characteristics: character.characteristics,
    }),
  };
  return {
    ...finished,
    // A weapon without a name is one the player thought better of.
    weapons: character.weapons
      .filter((w) => w.name.trim())
      .map((w) => ({
        ...w,
        name: w.name.trim(),
        skill: w.skillId ? skillValue(finished, w.skillId) : w.skill,
      })),
  };
}

/** The sheet from before the upgrade: Call of Cthulhu values only. */
export function oldSheet(state: EditorState): Character {
  return finishEditing({
    ...state,
    bonus: {},
    character: {
      ...state.character,
      characteristics: state.original,
      archetypeId: null,
      coreCharacteristic: null,
      talentIds: [],
      talentChoices: {},
    },
  });
}

/** What a player may change on any sheet, a veteran's included. */
export function optionalPart(character: Character) {
  const { weapons, backstory, equipment, spendingLevel, cash, assets } =
    character;
  return { weapons, backstory, equipment, spendingLevel, cash, assets };
}
