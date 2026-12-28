import {
  CaretLeftIcon,
  CaretRightIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import { useEffect, useReducer, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { routes } from "@/app/routes";
import { Button, buttonVariants } from "@/components/ui/button";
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
  {
    title: "Archetyp",
    todo: "Wybierz archetyp",
    Step: StepArchetype,
  },
  {
    title: "Cechy archetypu",
    todo: "Cecha główna",
    Step: StepCharacteristics,
  },
  {
    title: "Punkty archetypu",
    todo: "Rozdaj punkty",
    Step: StepBonus,
  },
  {
    title: "Talenty",
    todo: "Wybierz talenty",
    Step: StepTalents,
  },
];

// The footer's buttons: equal shares of a phone, one width on a computer.
const LOUD = "h-12 flex-1 text-lg sm:w-40 sm:flex-none";
const QUIET = cn(
  LOUD,
  "border-2 border-chrome-foreground bg-transparent text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground",
);

export function CharacterEditor({
  character,
  draft,
}: {
  character: Character;
  draft: EditorDraft | null;
}) {
  const navigate = useNavigate();
  const { pathname, state: asked } = useLocation();
  // The step the sheet's button asked for, over the draft's.
  const wanted = (asked as { step?: number } | null)?.step;
  const [state, dispatch] = useReducer(
    editorReducer,
    draft?.character ?? character,
    startEditing,
  );
  const [step, setStep] = useState(() =>
    Math.min(
      Math.max(wanted ? wanted - 1 : (draft?.step ?? 0), 0),
      STEPS.length - 1,
    ),
  );
  const [saving, setSaving] = useState(false);
  const { todo, Step } = STEPS[step];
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

  // Forgotten once used, so a reload stays on the step reached since.
  useEffect(() => {
    if (wanted) void navigate(pathname, { replace: true, state: null });
  }, [wanted, pathname, navigate]);

  useEffect(() => {
    void editorDrafts.save(character, {
      character: finishEditing(state),
      step,
    });
  }, [character, state, step]);

  const canSave =
    !saving && hints.length === 0 && !!state.character.name.trim();
  const showHint = last && hints.length > 0;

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
      <div className="sticky top-0 z-10 full-bleed -mt-4 flex h-[calc(4rem+env(safe-area-inset-top))] flex-col justify-end bg-chrome pb-1 text-chrome-foreground">
        <h1 className="sr-only">Czas na Pulp!</h1>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="pulp-label text-xl leading-tight font-semibold whitespace-nowrap">
            {todo}
          </h2>
          <p className="font-display text-xl leading-tight font-normal whitespace-nowrap">
            Krok {step + 1} z {STEPS.length}
          </p>
        </div>
        <nav aria-label="Kroki">
          <ol className="flex gap-1.5">
            {STEPS.map((s, index) => (
              <li key={s.title} className="flex-1">
                <button
                  type="button"
                  aria-label={`${index + 1} ${s.title}`}
                  aria-current={index === step ? "step" : undefined}
                  onClick={() => go(index)}
                  // Taller than the line it draws, for a finger.
                  className="group flex h-6 w-full items-center outline-none"
                >
                  <span
                    className={cn(
                      "h-1.5 w-full rounded-full bg-chrome-foreground/30 group-focus-visible:ring-3 group-focus-visible:ring-ring",
                      index <= step && "bg-salmon",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <Step state={state} dispatch={dispatch} />
      <div className="fixed inset-x-0 bottom-0 z-10 border-t-[5px] border-pulp-red bg-chrome pb-[env(safe-area-inset-bottom)]">
        {showHint && (
          <p
            id="save-hint"
            className="px-4 pt-2 text-center text-sm text-chrome-foreground"
          >
            Żeby zapisać, {hints.join(" i ")}.
          </p>
        )}
        {/* One width for all, however many there are. */}
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:justify-end">
          {step > 0 ? (
            <Button
              variant="outline"
              className={QUIET}
              onClick={() => go(step - 1)}
            >
              <CaretLeftIcon data-icon="inline-start" weight="bold" />
              Wstecz
            </Button>
          ) : (
            // From the first step, back is the card.
            <Link
              to={routes.character(character.slug)}
              className={cn(buttonVariants({ variant: "outline" }), QUIET)}
            >
              <CaretLeftIcon data-icon="inline-start" weight="bold" />
              Wstecz
            </Link>
          )}
          {!last && canSave && (
            <Button variant="outline" className={QUIET} onClick={save}>
              <FloppyDiskIcon data-icon="inline-start" weight="bold" />
              Zapisz
            </Button>
          )}
          {last ? (
            <Button
              variant="accent"
              className={LOUD}
              disabled={!canSave}
              aria-describedby={showHint ? "save-hint" : undefined}
              onClick={save}
            >
              <FloppyDiskIcon data-icon="inline-start" weight="bold" />
              Zapisz
            </Button>
          ) : (
            <Button
              variant="accent"
              className={LOUD}
              onClick={() => go(step + 1)}
            >
              Dalej
              <CaretRightIcon data-icon="inline-end" weight="bold" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
