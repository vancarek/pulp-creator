import { CaretDownIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ValueBox } from "@/components/value-box";

/** A button and the list it opens: one pick, from the list or typed in. */
export function SpecializationDialog({
  label,
  title,
  options,
  onPick,
  typed = true,
  otherLabel = "Inna specjalizacja",
  field = false,
}: {
  label: string;
  title: string;
  /** With the investigator's value for the ones they have already. */
  options: { name: string; value?: number | null; hint?: string }[];
  onPick: (name: string) => void;
  /** Whether something off the list can be typed in. */
  typed?: boolean;
  /** What the typed-in entry is called. */
  otherLabel?: string;
  /** A line of a form holding the pick, not a button that adds one. */
  field?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState("");

  function pick(name: string) {
    onPick(name);
    setOwn("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className={
              field
                ? "h-11 w-full justify-between border-2 border-input px-3 text-base"
                : "w-full border-2 border-dashed border-navy text-navy"
            }
          />
        }
      >
        {!field && <PlusIcon data-icon="inline-start" weight="bold" />}
        {label}
        {field && <CaretDownIcon data-icon="inline-end" weight="bold" />}
      </DialogTrigger>
      {/* A sheet from the foot of the screen. */}
      <DialogContent className="top-auto bottom-0 left-0 flex max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none rounded-t-2xl border-0 p-0 transition-transform duration-300 data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none sm:left-1/2 sm:max-w-md sm:-translate-x-1/2">
        <div className="flex items-center justify-between gap-3 rounded-t-2xl bg-navy py-2 pr-2 pl-4">
          <DialogTitle className="pulp-halo font-display text-2xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
            {title}
          </DialogTitle>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Zamknij"
                className="text-card hover:bg-transparent hover:text-pulp-red"
              />
            }
          >
            <XIcon weight="bold" className="size-6" />
          </DialogClose>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {options.map(({ name, value = null, hint }) => (
            <li key={name} className="even:bg-navy/10">
              <button
                type="button"
                className="pulp-label flex min-h-12 w-full items-center justify-between px-4 text-left text-lg outline-none hover:bg-navy/15 focus-visible:bg-navy/15"
                onClick={() => pick(name)}
              >
                <span className="flex flex-col py-1 leading-tight">
                  {name}
                  {hint && (
                    <span className="font-sans text-base font-medium">
                      {hint}
                    </span>
                  )}
                </span>
                {value === null ? (
                  <PlusIcon
                    aria-hidden
                    weight="bold"
                    className="text-pulp-red"
                  />
                ) : (
                  <ValueBox value={value} />
                )}
              </button>
            </li>
          ))}
        </ul>
        {typed && (
          <form
            className="flex gap-2 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
            onSubmit={(event) => {
              event.preventDefault();
              if (own.trim()) pick(own.trim());
            }}
          >
            <Input
              aria-label={otherLabel}
              placeholder="Inna…"
              value={own}
              onChange={(event) => setOwn(event.target.value)}
            />
            <Button type="submit" variant="accent" disabled={!own.trim()}>
              Dodaj
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
