import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  CaretLeftIcon,
  CaretRightIcon,
  EraserIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// The footer's buttons: equal shares of a phone, one width on a computer.
const LOUD = "h-12 flex-1 text-lg sm:w-40 sm:flex-none";
const QUIET = cn(
  LOUD,
  "border-2 border-chrome-foreground bg-transparent text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground",
);

/**
 * What every creator has around its steps: where one is, the way on and back,
 * starting over and saving. A new hero and a veteran go through the same one;
 * only the steps differ.
 */
export function CreatorShell({
  heading,
  parts,
  step,
  furthest,
  onStep,
  stepDone,
  nextLabel = "Dalej",
  back,
  clear,
  restart,
  save,
  children,
}: {
  /** For screen readers: what is being done here. */
  heading: string;
  /** The steps' titles, under the part of the sheet they fill in. */
  parts: { name: string; steps: string[] }[];
  step: number;
  /** No skipping ahead: the first step still to do is as far as one can go. */
  furthest: number;
  onStep: (step: number) => void;
  stepDone: boolean;
  nextLabel?: string;
  /** The way out, always at hand: what was chosen is kept on the device. */
  back: { to: string; label: string };
  /** "Wyczyść ten krok", where one tap wouldn't undo it. */
  clear?: { empty: boolean; run: () => void };
  /** "Zacznij od nowa"; none where there is nothing to go back to. */
  restart?: {
    question: string;
    note?: string;
    disabled: boolean;
    run: () => void;
  };
  save: {
    run: () => void;
    disabled: boolean;
    /** Correcting a sheet: it can be saved without going to the end. */
    early: boolean;
  };
  children: ReactNode;
}) {
  // Asked on the page on a phone, in a window of its own on a computer. Never
  // the browser's dialog: it can be blocked, and then the button seems dead.
  const [confirming, setConfirming] = useState<"page" | "window" | null>(null);
  const titles = parts.flatMap((part) => part.steps);
  const last = step === titles.length - 1;
  const early = save.early && !last;

  function go(next: number) {
    setConfirming(null);
    onStep(next);
    window.scrollTo({ top: 0 });
  }

  function startOver() {
    setConfirming(null);
    restart?.run();
    window.scrollTo({ top: 0 });
  }

  function segment(index: number) {
    return (
      <li key={titles[index]} className="flex-1">
        <button
          type="button"
          aria-label={`${index + 1} ${titles[index]}`}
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

  const answers = (
    <div className="flex justify-center gap-2">
      <Button
        variant="outline"
        className="h-11 text-base"
        onClick={() => setConfirming(null)}
      >
        Nie
      </Button>
      <Button variant="accent" className="h-11 text-base" onClick={startOver}>
        Tak, od nowa
      </Button>
    </div>
  );
  // Three buttons on a phone leave no room for their icons.
  const icon = cn(early && "max-sm:hidden");
  const tight = cn(early && "max-sm:px-2");

  return (
    <div className="flex flex-col gap-4 pb-24 print:pb-0">
      {/* Always in sight: whoever comes back after a break sees where they are.
          Its height is fixed, as the steps' own sticky bars sit under it. */}
      <div className="sticky top-0 z-10 full-bleed -mt-4 flex h-[calc(4rem+env(safe-area-inset-top))] flex-col justify-end bg-chrome pb-1 text-chrome-foreground print:hidden">
        <h1 className="sr-only">{heading}</h1>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="pulp-label text-xl leading-tight font-semibold whitespace-nowrap">
            {titles[step]}
          </h2>
          <p className="font-display text-xl leading-tight font-normal whitespace-nowrap">
            Krok {step + 1} z {titles.length}
          </p>
        </div>
        <nav aria-label="Kroki" className="flex items-center gap-3">
          {parts.map((part, index) => {
            const from = parts
              .slice(0, index)
              .reduce((sum, p) => sum + p.steps.length, 0);
            return (
              <div
                key={part.name}
                className="flex items-center gap-1.5"
                style={{ flex: part.steps.length }}
              >
                <span
                  aria-hidden="true"
                  className="pulp-label text-sm uppercase opacity-75"
                >
                  {part.name}
                </span>
                <ol className="flex flex-1 gap-1">
                  {part.steps.map((_, i) => segment(from + i))}
                </ol>
              </div>
            );
          })}
        </nav>
      </div>
      {children}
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
        {restart && confirming !== "page" && (
          <Button
            variant="outline"
            className="h-11 border-2 border-pulp-red text-base text-pulp-red"
            disabled={restart.disabled}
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
        {restart && confirming === "page" && (
          <div
            role="group"
            aria-label="Zacząć od nowa?"
            className="flex flex-col items-center gap-2"
          >
            <p className="pulp-label text-lg text-pulp-red">
              {restart.question}
            </p>
            {answers}
          </div>
        )}
      </div>
      <Dialog
        open={confirming === "window"}
        onOpenChange={(open) => !open && setConfirming(null)}
      >
        <DialogContent className="max-w-md gap-4 p-6 text-center">
          <DialogTitle className="pulp-label text-2xl text-pulp-red">
            {restart?.question}
          </DialogTitle>
          {restart?.note && (
            <p className="text-lg font-medium">{restart.note}</p>
          )}
          {answers}
        </DialogContent>
      </Dialog>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t-[5px] border-pulp-red bg-chrome pb-[env(safe-area-inset-bottom)] print:hidden">
        {/* One width for all, however many there are. */}
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:justify-end">
          <Link
            to={back.to}
            aria-label={back.label}
            className={cn(
              buttonVariants({ variant: "outline" }),
              QUIET,
              // Only the arrow on a phone; apart from the steps on a computer.
              "max-sm:size-12 max-sm:flex-none max-sm:p-0 sm:mr-auto sm:w-auto sm:px-5",
            )}
          >
            <ArrowLeftIcon
              weight="bold"
              className="size-6"
              aria-hidden="true"
            />
            <span className="max-sm:hidden">{back.label}</span>
          </Link>
          {step > 0 && (
            <Button
              variant="outline"
              className={cn(QUIET, tight)}
              onClick={() => go(step - 1)}
            >
              <CaretLeftIcon
                data-icon="inline-start"
                weight="bold"
                className={icon}
              />
              Wstecz
            </Button>
          )}
          {(last || early) && (
            <Button
              variant={last ? "accent" : "outline"}
              className={cn(LOUD, tight)}
              disabled={save.disabled}
              onClick={save.run}
            >
              <FloppyDiskIcon
                data-icon="inline-start"
                weight="bold"
                className={icon}
              />
              Zapisz
            </Button>
          )}
          {!last && (
            <Button
              variant="accent"
              className={cn(LOUD, tight)}
              disabled={!stepDone}
              onClick={() => go(step + 1)}
            >
              {nextLabel}
              <CaretRightIcon
                data-icon="inline-end"
                weight="bold"
                className={icon}
              />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
