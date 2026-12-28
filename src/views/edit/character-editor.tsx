import { useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router";

import { routes } from "@/app/routes";
import type { Character } from "@/lib/character";
import {
  editorReducer,
  finishEditing,
  optionalPart,
  pointsLeft,
  startEditing,
  TALENT_SLOTS,
} from "@/lib/character-editor";
import { characterStore } from "@/lib/character-store";
import { ARCHETYPE_POINTS } from "@/lib/conversion";
import type { SheetPart } from "@/lib/edit-target";
import { type EditorDraft, editorDrafts } from "@/lib/editor-draft";
import { isPulp } from "@/lib/pulp";
import { findArchetype } from "@/lib/rules/archetypes";
import { TALENT_CHOICES } from "@/lib/rules/talent-choices";

import { CreatorShell } from "./creator-shell";
import { StepArchetype } from "./step-archetype";
import { StepBonus } from "./step-bonus";
import { StepCharacteristics } from "./step-characteristics";
import { StepOldOptional } from "./step-old-optional";
import {
  StepOldCharacteristics,
  StepOldIdentity,
  StepOldSkills,
} from "./step-old-sheet";
import { StepSend } from "./step-send";
import { StepTalents } from "./step-talents";
import { useEditTarget } from "./use-edit-target";

// The same way a new hero goes, but the card is filled in already: its values
// come from the keeper's JSON files and only the optional step can be changed.
const PARTS = [
  { name: "Karta", steps: ["Metryka", "Cechy", "Umiejętności", "Opcjonalne"] },
  {
    name: "Pulp",
    steps: [
      "Archetyp",
      "Cecha główna",
      "Talenty",
      "Punkty archetypu",
      "Wyślij kartę",
    ],
  },
];
const STEPS = [
  StepOldIdentity,
  StepOldCharacteristics,
  StepOldSkills,
  StepOldOptional,
  StepArchetype,
  StepCharacteristics,
  StepTalents,
  StepBonus,
  StepSend,
];
/** Where the upgrade starts: the card before it is there to go back to. */
const PULP = 4;
/** The step that changes each part of the sheet; the copied ones have none. */
const STEP_OF: Partial<Record<SheetPart, number>> = {
  optional: 3,
  archetype: PULP,
  talents: PULP + 2,
};

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export function CharacterEditor({
  character,
  draft,
  original,
}: {
  character: Character;
  draft: EditorDraft | null;
  /** The Game Master's version, without the player's changes. */
  original: Character | null;
}) {
  const navigate = useNavigate();
  const target = useEditTarget();
  const [state, dispatch] = useReducer(
    editorReducer,
    draft?.character ?? character,
    startEditing,
  );
  const [chosenStep, setStep] = useState(() =>
    target
      ? (STEP_OF[target.part] ?? PULP)
      : Math.min(Math.max(PULP + (draft?.step ?? 0), 0), STEPS.length - 1),
  );
  const [saving, setSaving] = useState(false);
  const left = pointsLeft(state);
  const { archetypeId, coreCharacteristic: core } = state.character;
  const archetype = findArchetype(archetypeId);
  // What each step asks for; the card's ask for nothing.
  const done = [
    true,
    true,
    true,
    true,
    !!archetype,
    !!archetype && !!core && archetype.coreOptions.includes(core),
    state.character.talentIds.length === TALENT_SLOTS &&
      state.character.talentIds.every(
        (id) => !TALENT_CHOICES[id] || !!state.character.talentChoices[id],
      ),
    left === 0,
    // Sending is up to the player: there's nothing to check.
    true,
  ];
  const firstOpen = done.indexOf(false);
  const furthest = firstOpen === -1 ? STEPS.length - 1 : firstOpen;
  const step = Math.min(chosenStep, furthest);
  const Step = STEPS[step];

  // "Wyczyść ten krok", only on the talents and the points: the first two
  // choices take one tap to change.
  const clearers: Record<number, { empty: boolean; run: () => void }> = {
    [PULP + 2]: {
      empty: state.character.talentIds.length === 0,
      run: () => dispatch({ type: "clear", part: "talents" }),
    },
    [PULP + 3]: {
      empty: left === ARCHETYPE_POINTS,
      run: () => dispatch({ type: "clear", part: "bonus" }),
    },
  };

  const edited = finishEditing(state);
  const before = finishEditing(startEditing(character));
  const changed = !same(edited, before);
  const complete = done.every(Boolean);
  // With the upgrade not finished, the optional things can still be saved:
  // they are the card's, not the upgrade's.
  const cardOnly = !complete && step < PULP;

  useEffect(() => {
    void editorDrafts.save(character, {
      character: finishEditing(state),
      step: step - PULP,
    });
  }, [character, state, step]);

  async function save() {
    setSaving(true);
    if (cardOnly) {
      // From the start, so a weapon's value is the saved sheet's.
      const card = finishEditing(
        startEditing({ ...character, ...optionalPart(state.character) }),
      );
      const saved = await characterStore.save(card);
      await editorDrafts.clear(character.slug);
      // The upgrade begun waits where it was left, on the sheet as it is now.
      if (!same(edited, card)) {
        await editorDrafts.save(saved, {
          character: edited,
          step: furthest - PULP,
        });
      }
    } else {
      await characterStore.save(edited);
      await editorDrafts.clear(character.slug);
    }
    await navigate(routes.character(character.slug));
  }

  return (
    <CreatorShell
      heading="Czas na Pulp!"
      parts={PARTS}
      step={step}
      furthest={furthest}
      onStep={setStep}
      stepDone={done[step]}
      back={{ to: routes.character(character.slug), label: "Wróć do karty" }}
      clear={clearers[step]}
      restart={
        // Not on the upgrade's first step: that is the start already.
        step > PULP
          ? {
              question: "Cofnąć wszystkie zmiany?",
              note: "Postać wróci do tego, co jest na karcie.",
              disabled: !changed,
              run: () => {
                dispatch({ type: "restart", character });
                setStep(PULP);
              },
            }
          : undefined
      }
      save={{
        run: () => void save(),
        disabled:
          saving || !state.character.name.trim() || !(complete || cardOnly),
        // A first upgrade goes to the end, where the sheet is sent.
        early: cardOnly
          ? !same(optionalPart(edited), optionalPart(before))
          : changed && complete && (step < PULP || isPulp(character)),
      }}
    >
      <Step state={state} dispatch={dispatch} original={original} />
    </CreatorShell>
  );
}
