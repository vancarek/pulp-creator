import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  EraserIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useReducer, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { routes } from "@/app/routes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Character } from "@/lib/character";
import {
  editorReducer,
  finishEditing,
  pointsLeft,
  startEditing,
  TALENT_SLOTS,
} from "@/lib/character-editor";
import { characterStore } from "@/lib/character-store";
import { ARCHETYPE_POINTS } from "@/lib/conversion";
import { type EditorDraft, editorDrafts } from "@/lib/editor-draft";
import { findArchetype } from "@/lib/rules/archetypes";
import { TALENT_CHOICES } from "@/lib/rules/talent-choices";
import { cn } from "@/lib/utils";

import { StepArchetype } from "./step-archetype";
import { StepBonus } from "./step-bonus";
import { StepCharacteristics } from "./step-characteristics";
import { StepSend } from "./step-send";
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
    title: "Talenty",
    todo: "Wybierz talenty",
    Step: StepTalents,
  },
  {
    title: "Punkty archetypu",
    todo: "Rozdaj punkty",
    Step: StepBonus,
  },
  {
    title: "Wysłanie karty",
    todo: "Wyślij kartę",
    Step: StepSend,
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
  const [chosenStep, setStep] = useState(() =>
    Math.min(
      Math.max(wanted ? wanted - 1 : (draft?.step ?? 0), 0),
      STEPS.length - 1,
    ),
  );
  const [saving, setSaving] = useState(false);
  // Asked on the page on a phone, in a window of its own on a computer. Never
  // the browser's dialog: it can be blocked, and then the button seems dead.
  const [confirming, setConfirming] = useState<"page" | "window" | null>(null);
  const left = pointsLeft(state);
  const { archetypeId, coreCharacteristic: core } = state.character;
  const archetype = findArchetype(archetypeId);
  const coreMissing =
    !!archetype && !(core && archetype.coreOptions.includes(core));
  // What each step asks for.
  const done = [
    !!archetype,
    !!archetype && !coreMissing,
    state.character.talentIds.length === TALENT_SLOTS &&
      state.character.talentIds.every(
        (id) => !TALENT_CHOICES[id] || !!state.character.talentChoices[id],
      ),
    left === 0,
    // Sending is up to the player: there's nothing to check.
    true,
  ];
  // No skipping ahead: the first step still to do is as far as one can go.
  const firstOpen = done.indexOf(false);
  const furthest = firstOpen === -1 ? STEPS.length - 1 : firstOpen;
  const step = Math.min(chosenStep, furthest);
  const { todo, Step } = STEPS[step];
  const last = step === STEPS.length - 1;

  // "Wyczyść ten krok", only on the talents and the points: the first two
  // choices take one tap to change.
  const clearers = [
    null,
    null,
    {
      empty: state.character.talentIds.length === 0,
      run: () => dispatch({ type: "clear", part: "talents" }),
    },
    {
      empty: left === ARCHETYPE_POINTS,
      run: () => dispatch({ type: "clear", part: "bonus" }),
    },
  ];
  const clear = clearers[step];
  const changed =
    JSON.stringify(finishEditing(state)) !==
    JSON.stringify(finishEditing(startEditing(character)));

  function restart() {
    dispatch({ type: "restart", character });
    go(0);
  }

  // Forgotten once used, so a reload stays on the step reached since. Done as
  // the step appears: a late replace would land on the sheet's own entry if the
  // player had already gone back.
  useLayoutEffect(() => {
    if (wanted) void navigate(pathname, { replace: true, state: null });
  }, [wanted, pathname, navigate]);

  useEffect(() => {
    void editorDrafts.save(character, {
      character: finishEditing(state),
      step,
    });
  }, [character, state, step]);

  const canSave =
    !saving && done.every(Boolean) && !!state.character.name.trim();

  function go(next: number) {
    setConfirming(null);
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
    <div className="flex flex-col gap-4 pb-24 print:pb-0">
      {/* Always in sight: whoever comes back after a break sees where they are.
          Its height is fixed, as the steps' own sticky bars sit under it. */}
      <div className="sticky top-0 z-10 full-bleed -mt-4 flex h-[calc(4rem+env(safe-area-inset-top))] flex-col justify-end bg-chrome pb-1 text-chrome-foreground print:hidden">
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
                  disabled={index > furthest}
                  onClick={() => go(index)}
                  // Taller than the line it draws, for a finger.
                  className="group flex h-6 w-full items-center outline-none"
                >
                  <span
                    className={cn(
                      "h-1.5 w-full rounded-full bg-chrome-foreground/30 group-focus-visible:ring-3 group-focus-visible:ring-ring",
                      index <= step && "bg-pulp-red",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <Step state={state} dispatch={dispatch} />
      <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center print:hidden">
        {clear && (
          <Button
            variant="outline"
            className="h-11 text-base"
            disabled={clear.empty}
            onClick={() => {
              clear.run();
              // On a phone the button is a long way below what it emptied.
              if (window.matchMedia("(max-width: 639px)").matches) {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <EraserIcon data-icon="inline-start" weight="bold" />
            Wyczyść ten krok
          </Button>
        )}
        {/* Not on the first step: that is the start already. */}
        {step > 0 && confirming !== "page" && (
          <Button
            variant="outline"
            className="h-11 border-2 border-pulp-red text-base text-pulp-red"
            disabled={!changed}
            onClick={() =>
              setConfirming(
                window.matchMedia("(min-width: 1024px)").matches
                  ? "window"
                  : "page",
              )
            }
          >
            <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
            Zacznij od nowa
          </Button>
        )}
        {step > 0 && confirming === "page" && (
          <div
            role="group"
            aria-label="Zacząć od nowa?"
            className="flex flex-col items-center gap-2"
          >
            <p className="pulp-label text-lg text-pulp-red">
              Cofnąć wszystkie zmiany?
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="h-11 text-base"
                onClick={() => setConfirming(null)}
              >
                Nie
              </Button>
              <Button
                variant="accent"
                className="h-11 text-base"
                onClick={restart}
              >
                Tak, od nowa
              </Button>
            </div>
          </div>
        )}
      </div>
      <Dialog
        open={confirming === "window"}
        onOpenChange={(open) => !open && setConfirming(null)}
      >
        <DialogContent className="max-w-md gap-4 p-6 text-center">
          <DialogTitle className="pulp-label text-2xl text-pulp-red">
            Cofnąć wszystkie zmiany?
          </DialogTitle>
          <p className="text-lg font-medium">
            Postać wróci do tego, co jest na karcie.
          </p>
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              className="h-11 text-base"
              onClick={() => setConfirming(null)}
            >
              Nie
            </Button>
            <Button
              variant="accent"
              className="h-11 text-base"
              onClick={restart}
            >
              Tak, od nowa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t-[5px] border-pulp-red bg-chrome pb-[env(safe-area-inset-bottom)] print:hidden">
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
          {last ? (
            <Button
              variant="accent"
              className={LOUD}
              disabled={!canSave}
              onClick={save}
            >
              <FloppyDiskIcon data-icon="inline-start" weight="bold" />
              Zapisz
            </Button>
          ) : (
            <Button
              variant="accent"
              className={LOUD}
              disabled={!done[step]}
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
