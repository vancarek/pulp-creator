import { type Dispatch, useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router";

import { routes } from "@/app/routes";
import {
  type EditorAction,
  pointsLeft,
  TALENT_SLOTS,
} from "@/lib/character-editor";
import { characterStore } from "@/lib/character-store";
import type { SheetPart } from "@/lib/edit-target";
import {
  type Draft,
  draftReducer,
  newDrafts,
  poolLeft,
  skillPointsLeft,
  toCharacter,
  toEditorState,
} from "@/lib/new-character";
import { findArchetype } from "@/lib/rules/archetypes";
import { TALENT_CHOICES } from "@/lib/rules/talent-choices";

import { SendSheet } from "@/components/send-sheet";
import { CreatorShell } from "../edit/creator-shell";
import { StepArchetype } from "../edit/step-archetype";
import { StepBonus } from "../edit/step-bonus";
import { StepCharacteristics } from "../edit/step-characteristics";
import { StepTalents } from "../edit/step-talents";
import { useEditTarget } from "../edit/use-edit-target";
import { StepHobby } from "./step-hobby";
import { StepIdentity } from "./step-identity";
import { StepOptional } from "./step-optional";
import { StepPool } from "./step-pool";
import { StepWork } from "./step-work";

// The card from top to bottom first, then the Pulp layer: the same steps a
// veteran goes through, sending the sheet included.
/** The finished sheet on its way to the Game Master, as the upgrade ends. */
function StepSend({ draft }: { draft: Draft }) {
  return <SendSheet character={toCharacter(draft)} />;
}

const CARD_STEPS = [
  { title: "Metryka", Step: StepIdentity },
  { title: "Cechy", Step: StepPool },
  { title: "Umiejętności zawodowe", Step: StepWork },
  { title: "Hobby", Step: StepHobby },
  { title: "Opcjonalne", Step: StepOptional },
];
const PULP_STEPS = [
  { title: "Archetyp", Step: StepArchetype },
  { title: "Cecha główna", Step: StepCharacteristics },
  { title: "Talenty", Step: StepTalents },
  { title: "Punkty archetypu", Step: StepBonus },
];
const SEND = "Wyślij kartę";
const RESTART = "Skasować tę postać i zacząć od nowa?";
const PARTS = [
  { name: "Karta", steps: CARD_STEPS.map((s) => s.title) },
  // Sending the sheet closes the Pulp part.
  { name: "Pulp", steps: [...PULP_STEPS.map((s) => s.title), SEND] },
];
const LAST = CARD_STEPS.length + PULP_STEPS.length;
/** The step that changes each part of the sheet. */
const STEP_OF: Record<SheetPart, number> = {
  identity: 0,
  characteristics: 1,
  skills: 2,
  optional: 4,
  archetype: 5,
  talents: 7,
};

/** What each step asks for; the card's optional one blocks nothing. */
function doneSteps(draft: Draft): boolean[] {
  const archetype = findArchetype(draft.archetypeId);
  const core = draft.coreCharacteristic;
  return [
    !!draft.name.trim() && !!draft.occupation.trim() && draft.age > 0,
    poolLeft(draft).length === 0,
    skillPointsLeft(draft, "work") === 0,
    skillPointsLeft(draft, "spent") === 0,
    true,
    !!archetype,
    !!archetype && !!core && archetype.coreOptions.includes(core),
    draft.talentIds.length === TALENT_SLOTS &&
      draft.talentIds.every(
        (id) => !TALENT_CHOICES[id] || !!draft.talentChoices[id],
      ),
    pointsLeft(toEditorState(draft)) === 0,
    // Sending is up to the player: there's nothing to check.
    true,
  ];
}

/** Whether the optional step has been left as it was. */
function skipped(draft: Draft, step: number): boolean {
  if (CARD_STEPS[step]?.Step !== StepOptional) return false;
  return (
    draft.weapons.length === 0 &&
    ![
      ...Object.values(draft.backstory),
      draft.equipment,
      draft.spendingLevel,
      draft.cash,
      draft.assets,
    ].some(Boolean)
  );
}

/** The draft without what only says where one is in it. */
const choices = (draft: Draft) => JSON.stringify({ ...draft, step: 0 });

export function NewCharacterCreator({
  draft: initial,
  hero,
}: {
  draft: Draft;
  /** The saved choices, when correcting a hero rather than making one. */
  hero?: Draft;
}) {
  const navigate = useNavigate();
  const target = useEditTarget();
  const [draft, dispatch] = useReducer(
    draftReducer,
    target ? { ...initial, step: STEP_OF[target.part] } : initial,
  );
  const [saving, setSaving] = useState(false);

  const done = doneSteps(draft);
  const firstOpen = done.indexOf(false);
  const furthest = firstOpen === -1 ? LAST : firstOpen;
  const step = Math.min(draft.step, furthest);

  useEffect(() => {
    // Also after starting over, which forgets it with the rest.
    if (!draft.slug) {
      const slug = `nowa-${Date.now().toString(36)}`;
      dispatch({ type: "patch", patch: { slug } });
    }
  }, [draft.slug]);

  useEffect(() => {
    // Nothing to keep once the hero is on their way to the store.
    if (saving) return;
    void (hero ? newDrafts.saveCorrection(draft) : newDrafts.save(draft));
  }, [draft, saving, hero]);

  async function save() {
    setSaving(true);
    await characterStore.save(toCharacter(draft));
    await newDrafts.keep(draft);
    if (!hero) await newDrafts.clear();
    await navigate(routes.character(draft.slug), { replace: true });
  }

  const toEditor: Dispatch<EditorAction> = (action) =>
    dispatch({ type: "editor", action });

  const patch = (changes: Partial<Draft>) =>
    dispatch({ type: "patch", patch: changes });
  // "Wyczyść ten krok", where one tap wouldn't undo it.
  const clearers: Record<number, { empty: boolean; run: () => void }> = {
    1: {
      empty: Object.keys(draft.characteristics).length === 0,
      run: () => patch({ characteristics: {} }),
    },
    2: {
      empty:
        Object.values(draft.work).every((n) => !n) &&
        Object.keys(draft.picks).length === 0,
      run: () => patch({ work: {}, picks: {} }),
    },
    3: {
      empty: Object.values(draft.spent).every((n) => !n),
      run: () => patch({ spent: {} }),
    },
    8: {
      empty: Object.values(draft.bonus).every((n) => !n),
      run: () => toEditor({ type: "clear", part: "bonus" }),
    },
    7: {
      empty: draft.talentIds.length === 0,
      run: () => toEditor({ type: "clear", part: "talents" }),
    },
  };
  const Card = CARD_STEPS[step]?.Step;
  const Pulp = PULP_STEPS[step - CARD_STEPS.length]?.Step;

  const changed = !hero || choices(draft) !== choices(hero);

  return (
    <CreatorShell
      heading={hero ? "Popraw postać" : "Nowa postać"}
      parts={PARTS}
      step={step}
      furthest={furthest}
      onStep={(next) => patch({ step: next })}
      stepDone={done[step]}
      nextLabel={skipped(draft, step) ? "Pomiń" : undefined}
      back={
        hero
          ? { to: routes.character(hero.slug), label: "Wróć do karty" }
          : { to: routes.investigators, label: "Wróć do Bohaterów" }
      }
      clear={clearers[step]}
      restart={
        step > 0
          ? {
              question: hero ? "Cofnąć wszystkie zmiany?" : RESTART,
              disabled: !changed,
              run: () => dispatch({ type: "restart", to: hero }),
            }
          : undefined
      }
      save={{
        run: () => void save(),
        disabled: saving || !done.every(Boolean),
        early: !!hero && changed,
      }}
    >
      {Card && <Card draft={draft} dispatch={dispatch} />}
      {Pulp && <Pulp state={toEditorState(draft)} dispatch={toEditor} />}
      {step === LAST && <StepSend draft={draft} />}
    </CreatorShell>
  );
}
