import {
  ArrowLeftIcon,
  CaretLeftIcon,
  CaretRightIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import { useEffect, useReducer, useState } from "react";
import { Link, useNavigate } from "react-router";

import { routes } from "@/app/routes";
import { Button } from "@/components/ui/button";
import type { Character } from "@/lib/character";
import {
  editorReducer,
  finishEditing,
  pointsLeft,
  startEditing,
} from "@/lib/character-editor";
import { characterStore } from "@/lib/character-store";
import { type EditorDraft, editorDrafts } from "@/lib/editor-draft";
import { findArchetype } from "@/lib/rules/archetypes";
import { cn } from "@/lib/utils";

import { StepArchetype } from "./step-archetype";
import { StepBonus } from "./step-bonus";
import { StepCharacteristics } from "./step-characteristics";
import { StepTalents } from "./step-talents";

// Only the Pulp upgrade: the Call of Cthulhu values come ready from the keeper's
// JSON files and players can't retype them.
const STEPS = [
  { title: "Archetyp", Step: StepArchetype },
  { title: "Cechy archetypu", Step: StepCharacteristics },
  { title: "Punkty archetypu", Step: StepBonus },
  { title: "Talenty", Step: StepTalents },
];

export function CharacterEditor({
  character,
  draft,
}: {
  character: Character;
  draft: EditorDraft | null;
}) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(
    editorReducer,
    draft?.character ?? character,
    startEditing,
  );
  const [step, setStep] = useState(() =>
    Math.min(Math.max(draft?.step ?? 0, 0), STEPS.length - 1),
  );
  const [saving, setSaving] = useState(false);
  const { title, Step } = STEPS[step];
  const last = step === STEPS.length - 1;
  const left = pointsLeft(state);
  const { archetypeId, coreCharacteristic: core } = state.character;
  const archetype = findArchetype(archetypeId);
  const coreMissing =
    !!archetype && !(core && archetype.coreOptions.includes(core));
  const hints = [
    coreMissing && "wybierz cechę główną",
    left > 0 && `rozdaj punkty archetypu (zostało ${left})`,
  ].filter(Boolean);

  useEffect(() => {
    void editorDrafts.save(character, {
      character: finishEditing(state),
      step,
    });
  }, [character, state, step]);

  function go(next: number) {
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  async function save() {
    setSaving(true);
    await characterStore.save(finishEditing(state));
    await editorDrafts.clear(character.slug);
    navigate(routes.character(character.slug));
  }

  return (
    <div className="flex flex-col gap-4 pb-24">
      {/* Always in sight: whoever comes back after a break sees where they are.
          Its height is fixed, as the steps' own sticky bars sit under it. */}
      <div className="sticky top-[calc(4rem+5px+env(safe-area-inset-top))] z-10 -mx-4 -mt-4 flex h-36 flex-col justify-center gap-1 bg-chrome px-4 text-center text-chrome-foreground sm:top-[calc(5rem+5px+env(safe-area-inset-top))]">
        <h1 className="pulp-logo text-2xl leading-none">
          <b>C</b>zas <b>n</b>a <b>P</b>ulp!
        </h1>
        <p className="pulp-label leading-none">{state.character.name}</p>
        <h2 className="leading-none">
          Krok {step + 1} z {STEPS.length}: <b>{title}</b>
        </h2>
        <nav aria-label="Kroki" className="mt-1">
          <ol className="mx-auto flex max-w-md gap-2">
            {STEPS.map((s, index) => (
              <li key={s.title} className="flex-1">
                <button
                  type="button"
                  aria-label={`${index + 1} ${s.title}`}
                  aria-current={index === step ? "step" : undefined}
                  onClick={() => go(index)}
                  className={cn(
                    "h-10 w-full rounded-md border-2 border-chrome-foreground/50 font-display text-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    index === step &&
                      "border-chrome-foreground bg-chrome-foreground text-navy",
                  )}
                >
                  {index + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <Step state={state} dispatch={dispatch} />
      <div className="fixed inset-x-0 bottom-0 z-10 border-t-[5px] border-pulp-red bg-chrome pb-[env(safe-area-inset-bottom)]">
        {hints.length > 0 && (
          <p
            id="save-hint"
            className="px-4 pt-2 text-center text-sm text-chrome-foreground"
          >
            Żeby zapisać, {hints.join(" i ")}.
          </p>
        )}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 max-[22rem]:gap-1 max-[22rem]:px-1">
          <Link
            to={routes.character(character.slug)}
            aria-label="Wróć do karty"
            className="inline-flex h-11 min-w-11 items-center justify-center rounded-md text-chrome-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring sm:mr-auto"
          >
            <ArrowLeftIcon
              weight="bold"
              className="size-6"
              aria-hidden="true"
            />
          </Link>
          <Button
            variant="ghost"
            className="text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground max-[22rem]:px-1"
            disabled={step === 0}
            onClick={() => go(step - 1)}
          >
            <CaretLeftIcon data-icon="inline-start" weight="bold" />
            Wstecz
          </Button>
          <Button
            variant={last ? "accent" : "outline"}
            className={cn(!last && "border-chrome-foreground/50")}
            disabled={
              saving || hints.length > 0 || !state.character.name.trim()
            }
            aria-describedby={hints.length > 0 ? "save-hint" : undefined}
            onClick={save}
          >
            <FloppyDiskIcon
              data-icon="inline-start"
              weight="bold"
              className="max-sm:hidden"
            />
            Zapisz
          </Button>
          {!last && (
            <Button variant="accent" onClick={() => go(step + 1)}>
              Dalej
              <CaretRightIcon data-icon="inline-end" weight="bold" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
