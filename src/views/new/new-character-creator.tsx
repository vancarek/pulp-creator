import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  EraserIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import { type Dispatch, useEffect, useReducer, useState } from "react";
import { Link, useNavigate } from "react-router";

import { routes } from "@/app/routes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  type EditorAction,
  pointsLeft,
  TALENT_SLOTS,
} from "@/lib/character-editor";
import { characterStore } from "@/lib/character-store";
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
import { cn } from "@/lib/utils";

import { SendSheet } from "@/components/send-sheet";
import { StepArchetype } from "../edit/step-archetype";
import { StepBonus } from "../edit/step-bonus";
import { StepCharacteristics } from "../edit/step-characteristics";
import { StepTalents } from "../edit/step-talents";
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
const TITLES = [...CARD_STEPS, ...PULP_STEPS].map((s) => s.title).concat(SEND);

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

// The footer's buttons: equal shares of a phone, one width on a computer.
const LOUD = "h-12 flex-1 text-lg sm:w-40 sm:flex-none";
const QUIET = cn(
  LOUD,
  "border-2 border-chrome-foreground bg-transparent text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground",
);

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
  const [draft, dispatch] = useReducer(draftReducer, initial);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState<"page" | "window" | null>(null);

  const done = doneSteps(draft);
  // No skipping ahead: the first step still to do is as far as one can go.
  const firstOpen = done.indexOf(false);
  const furthest = firstOpen === -1 ? TITLES.length - 1 : firstOpen;
  const step = Math.min(draft.step, furthest);
  const last = step === TITLES.length - 1;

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

  function go(next: number) {
    setConfirming(null);
    dispatch({ type: "patch", patch: { step: next } });
    window.scrollTo({ top: 0 });
  }

  async function save() {
    setSaving(true);
    await characterStore.save(toCharacter(draft));
    await newDrafts.keep(draft);
    if (!hero) await newDrafts.clear();
    await navigate(routes.character(draft.slug), { replace: true });
  }

  function restart() {
    setConfirming(null);
    dispatch({ type: "restart", to: hero });
    window.scrollTo({ top: 0 });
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
  const clear = clearers[step];

  function segment(index: number) {
    return (
      <li key={TITLES[index]} className="flex-1">
        <button
          type="button"
          aria-label={`${index + 1} ${TITLES[index]}`}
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
    );
  }

  const Card = CARD_STEPS[step]?.Step;
  const Pulp = PULP_STEPS[step - CARD_STEPS.length]?.Step;

  return (
    <div className="flex flex-col gap-4 pb-24 print:pb-0">
      {/* Its height is fixed, as the steps' own sticky bars sit under it. */}
      <div className="sticky top-0 z-10 full-bleed -mt-4 flex h-[calc(4rem+env(safe-area-inset-top))] flex-col justify-end bg-chrome pb-1 text-chrome-foreground print:hidden">
        <h1 className="sr-only">{hero ? "Popraw postać" : "Nowa postać"}</h1>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="pulp-label text-xl leading-tight font-semibold whitespace-nowrap">
            {TITLES[step]}
          </h2>
          <p className="font-display text-xl leading-tight font-normal whitespace-nowrap">
            Krok {step + 1} z {TITLES.length}
          </p>
        </div>
        <nav aria-label="Kroki" className="flex items-center gap-3">
          {[
            { name: "Karta", from: 0, count: CARD_STEPS.length },
            {
              name: "Pulp",
              from: CARD_STEPS.length,
              // Sending the sheet closes the Pulp part.
              count: PULP_STEPS.length + 1,
            },
          ].map((part) => (
            <div
              key={part.name}
              className="flex items-center gap-1.5"
              style={{ flex: part.count }}
            >
              <span
                aria-hidden="true"
                className="pulp-label text-sm uppercase opacity-75"
              >
                {part.name}
              </span>
              <ol className="flex flex-1 gap-1">
                {Array.from({ length: part.count }, (_, i) =>
                  segment(part.from + i),
                )}
              </ol>
            </div>
          ))}
        </nav>
      </div>
      {Card && <Card draft={draft} dispatch={dispatch} />}
      {Pulp && <Pulp state={toEditorState(draft)} dispatch={toEditor} />}
      {TITLES[step] === SEND && <StepSend draft={draft} />}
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
        {step > 0 && confirming !== "page" && (
          <Button
            variant="outline"
            className="h-11 border-2 border-pulp-red text-base text-pulp-red"
            disabled={!!hero && choices(draft) === choices(hero)}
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
              {hero ? "Cofnąć wszystkie zmiany?" : RESTART}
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
            {hero ? "Cofnąć wszystkie zmiany?" : RESTART}
          </DialogTitle>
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
            <Link
              to={hero ? routes.character(hero.slug) : routes.appHome}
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
              disabled={saving || !done.every(Boolean)}
              onClick={() => void save()}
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
              {skipped(draft, step) ? "Pomiń" : "Dalej"}
              <CaretRightIcon data-icon="inline-end" weight="bold" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
