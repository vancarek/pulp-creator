import { CaretDownIcon, CheckIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { ArchetypeFacts, CoreFilter } from "@/components/archetype-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { CharacteristicKey, Characteristics } from "@/lib/character";
import { PULP_CORE_VALUE } from "@/lib/conversion";
import { posterPanel } from "@/lib/poster-panel";
import {
  type ArchetypeDef,
  archetypesWith,
  findArchetype,
} from "@/lib/rules/archetypes";
import { characteristicName } from "@/lib/rules/characteristics";
import { cn } from "@/lib/utils";

import type { StepProps } from "./editor-props";

/** The phone's way to the details the desktop shows beside the list. */
function DetailsDialog({ archetype }: { archetype: ArchetypeDef }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="link"
            className="pulp-label text-base text-navy uppercase underline lg:hidden"
            aria-label={`Szczegóły: ${archetype.name}`}
          />
        }
      >
        Szczegóły
      </DialogTrigger>
      <DialogContent>
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="pulp-heading text-2xl">
            {archetype.name}
          </DialogTitle>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label="Zamknij" />}
          >
            <XIcon weight="bold" />
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          <p className="text-lg leading-snug font-medium">
            {archetype.description}
          </p>
          <ArchetypeFacts archetype={archetype} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ArchetypeOption({
  archetype,
  sheet,
  selected,
  open,
  onToggle,
  onSelect,
}: {
  archetype: ArchetypeDef;
  /** The Call of Cthulhu characteristics. */
  sheet: Characteristics;
  selected: boolean;
  /** Whether the description shows. */
  open: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) {
  const id = `archetype-${archetype.id}`;
  return (
    <article className={cn(posterPanel(selected), "text-left")}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className={cn(
            "flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
            selected
              ? "bg-[var(--frame)] text-chrome-foreground"
              : "text-[var(--frame)]",
          )}
        >
          <span className="min-w-0 flex-1">
            <span className="block font-display text-2xl leading-none font-black uppercase italic">
              {archetype.name}
            </span>
            <span className="mt-1 block text-base leading-tight font-semibold">
              {archetype.coreOptions
                .map((key) => `${characteristicName(key)} ${sheet[key]}`)
                .join(" lub ")}
            </span>
          </span>
          {selected && (
            <CheckIcon weight="bold" aria-label="Wybrany" className="size-6" />
          )}
          <CaretDownIcon
            weight="bold"
            aria-hidden="true"
            className={cn("size-5 shrink-0", open && "rotate-180")}
          />
        </button>
      </h3>
      {open && (
        <div id={id} className="flex flex-col gap-3 bg-card p-4">
          <p className="text-lg leading-snug font-medium">
            {archetype.description}
          </p>
          {archetype.coreOptions.length > 1 && (
            <p className="pulp-label text-navy">
              Dwie cechy do wyboru: główną wskażesz w następnym kroku.
            </p>
          )}
          {!selected && (
            <Button
              variant="accent"
              className="h-12 w-full text-xl"
              aria-label={`Wybierz: ${archetype.name}`}
              onClick={onSelect}
            >
              Wybieram!
            </Button>
          )}
          <div className="flex justify-center lg:hidden">
            <DetailsDialog archetype={archetype} />
          </div>
        </div>
      )}
    </article>
  );
}

export function StepArchetype({ state, dispatch }: StepProps) {
  const [core, setCore] = useState<CharacteristicKey | null>(null);
  const shown = archetypesWith(core);
  const chosen = findArchetype(state.character.archetypeId);
  // One description at a time; the chosen one's to begin with.
  const [open, setOpen] = useState(chosen?.id ?? null);

  function select(archetype: ArchetypeDef) {
    const [first, ...others] = archetype.coreOptions;
    dispatch({
      type: "field",
      patch: {
        archetypeId: archetype.id,
        // A choice of two is the player's to make, on the next step.
        coreCharacteristic: others.length ? null : first,
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg leading-snug font-medium">
        Archetyp określa, jakim bohaterem pulpowym jest postać. Jego cecha
        główna w Pulp rośnie sama do {PULP_CORE_VALUE}.
      </p>
      <CoreFilter value={core} onChange={setCore} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <ul className="flex flex-col gap-3">
          {shown.map((archetype) => (
            <li key={archetype.id}>
              <ArchetypeOption
                archetype={archetype}
                sheet={state.original}
                selected={archetype.id === chosen?.id}
                open={archetype.id === open}
                onToggle={() =>
                  setOpen(open === archetype.id ? null : archetype.id)
                }
                onSelect={() => select(archetype)}
              />
            </li>
          ))}
        </ul>
        <section
          aria-label="Szczegóły archetypu"
          aria-live="polite"
          className="sticky top-[calc(5rem+env(safe-area-inset-top))] max-h-[calc(100dvh-11rem)] overflow-y-auto max-lg:hidden"
        >
          <Card>
            <CardContent className="flex flex-col gap-3">
              {chosen ? (
                <>
                  <h3 className="pulp-heading text-2xl">{chosen.name}</h3>
                  <p className="text-lg leading-snug font-medium">
                    {chosen.description}
                  </p>
                  <ArchetypeFacts archetype={chosen} />
                </>
              ) : (
                <p className="py-10 text-center text-muted-foreground">
                  Wybierz archetyp, żeby zobaczyć szczegóły.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
