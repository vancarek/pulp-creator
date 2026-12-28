import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { Fragment, useEffect, useRef, useState } from "react";

import { DialogBar } from "@/components/dialog-bar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  findOccupation,
  OCCUPATIONS,
  pointsFormula,
  slotHint,
  slotPrompt,
} from "@/lib/rules/occupations";

type PickerProps = {
  value: string;
  /** Said when another occupation is about to be taken. */
  warning?: string;
  onPick: (name: string) => void;
};

/** The occupation's line in the form, and the window it is picked in. */
export function OccupationDialog({ value, warning, onPick }: PickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-11 w-full justify-between border-2 border-input px-3 text-base"
          />
        }
      >
        {value || "Wybierz profesję"}
        <CaretDownIcon data-icon="inline-end" weight="bold" />
      </DialogTrigger>
      {/* The whole screen on a phone, a window in the middle of a bigger one. */}
      <DialogContent className="top-0 left-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 p-0 sm:top-1/2 sm:left-1/2 sm:h-[min(42rem,85dvh)] sm:w-[calc(100%-2rem)] sm:max-w-3xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl">
        <DialogBar title="Profesja" />
        <Picker
          value={value}
          warning={warning}
          onPick={(name) => {
            onPick(name);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

/** The list, what the marked one can do, and the button that takes it. */
function Picker({ value, warning, onPick }: PickerProps) {
  const listed = OCCUPATIONS.some((o) => o.name === value);
  const [marked, setMarked] = useState(listed ? value : "");
  const [own, setOwn] = useState(listed ? "" : value);
  const name = own.trim() || marked;
  const list = useRef<HTMLUListElement>(null);

  // Opened again, the list starts at the occupation picked before.
  useEffect(() => {
    list.current
      ?.querySelector("[aria-pressed=true]")
      ?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ul
          ref={list}
          aria-label="Profesje"
          className="overflow-y-auto border-r-2 border-navy"
        >
          {OCCUPATIONS.map((o) => (
            <li key={o.name} className="even:bg-navy/10">
              <button
                type="button"
                aria-pressed={o.name === name}
                className="pulp-label flex min-h-12 w-full items-center px-3 py-1 text-left text-base leading-tight outline-none hover:bg-navy/15 focus-visible:bg-navy/15 aria-pressed:bg-navy aria-pressed:text-card sm:px-4 sm:text-lg"
                onClick={() => {
                  setMarked(o.name);
                  setOwn("");
                }}
              >
                <span className="min-w-0">
                  <Breakable name={o.name} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <section
          // Another occupation is read from the top.
          key={name && !own ? name : "own"}
          aria-label="Umiejętności profesji"
          aria-live="polite"
          className="overflow-y-auto px-3 py-3 sm:px-5 sm:py-4"
        >
          {name ? (
            <Details name={name} />
          ) : (
            <p className="grid h-full place-items-center text-center text-lg text-muted-foreground">
              Wybierz profesję z listy, a zobaczysz jej umiejętności.
            </p>
          )}
        </section>
      </div>
      <form
        className="flex flex-col gap-2 border-t-2 border-navy px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
        onSubmit={(event) => {
          event.preventDefault();
          if (name) onPick(name);
        }}
      >
        {warning && name && name !== value && (
          <p className="pulp-label text-center text-pulp-red">{warning}</p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            aria-label="Inna profesja"
            placeholder="Inna, spoza listy…"
            value={own}
            onChange={(event) => setOwn(event.target.value)}
          />
          <Button
            type="submit"
            variant="accent"
            disabled={!name}
            className="h-11 text-base sm:w-56"
          >
            <CheckIcon data-icon="inline-start" weight="bold" />
            Zatwierdź
          </Button>
        </div>
      </form>
    </>
  );
}

/** "Kamerdyner/Lokaj/Pokojówka" may break at a slash. */
function Breakable({ name }: { name: string }) {
  return name.split("/").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && "/"}
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

function Details({ name }: { name: string }) {
  const occupation = findOccupation(name);
  const { credit, slots } = occupation;
  // "Dowolna umiejętność" two or three times over is one line.
  const lines = new Map<string, { hint?: string; count: number }>();
  for (const slot of slots) {
    const prompt = slotPrompt(slot);
    const count = (lines.get(prompt)?.count ?? 0) + 1;
    lines.set(prompt, { hint: slotHint(slot), count });
  }
  const facts = [
    ["Punkty", pointsFormula(occupation)],
    ["Majętność", credit ? `${credit[0]}–${credit[1]}` : "z Mistrzem Gry"],
  ];
  return (
    <>
      <h3 className="pulp-label text-xl leading-tight break-words text-navy sm:text-2xl">
        <Breakable name={name} />
      </h3>
      <dl className="mt-2 flex flex-col gap-1">
        {facts.map(([term, fact]) => (
          <div key={term} className="flex flex-wrap gap-x-2 leading-tight">
            <dt className="pulp-label text-muted-foreground">{term}</dt>
            <dd className="font-semibold">{fact}</dd>
          </div>
        ))}
      </dl>
      <h4 className="pulp-label mt-4 border-b-2 border-navy pb-1 text-navy uppercase">
        Umiejętności
      </h4>
      <ul>
        {[...lines].map(([prompt, { hint, count }]) => (
          <li
            key={prompt}
            className="pulp-label border-b border-navy/30 py-1.5 leading-tight break-words sm:text-lg"
          >
            {prompt}
            {count > 1 && <span className="text-pulp-red"> ×{count}</span>}
            {hint && (
              <span className="block font-sans text-sm font-medium text-muted-foreground">
                {hint}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
