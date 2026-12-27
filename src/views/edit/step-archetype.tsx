import { CheckIcon, XIcon } from "@phosphor-icons/react";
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
            variant="outline"
            className="lg:hidden"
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
          <p className="text-sm">{archetype.description}</p>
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
  onSelect,
}: {
  archetype: ArchetypeDef;
  /** The Call of Cthulhu characteristics. */
  sheet: Characteristics;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      className={cn(
        "border-l-8 border-l-pulp-red",
        selected && "ring-3 ring-navy",
      )}
    >
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
          <h3 className="pulp-heading text-2xl">{archetype.name}</h3>
          <p className="shrink-0 rounded-md bg-navy px-2 py-1 font-display text-lg leading-tight font-bold text-paper">
            {archetype.coreOptions
              .map((key) => `${characteristicName(key)} ${sheet[key]}`)
              .join(" lub ")}
            <span className="block font-sans text-xs font-normal">
              na karcie Zewu
            </span>
          </p>
        </div>
        <p className="text-sm text-muted-foreground">{archetype.description}</p>
        {archetype.coreOptions.length > 1 && (
          <p className="text-sm font-medium">
            Dwie cechy do wyboru: główną wskażesz w następnym kroku.
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <DetailsDialog archetype={archetype} />
          <div className="ml-auto" aria-live="polite">
            {selected ? (
              <p className="pulp-label flex min-h-11 items-center gap-1 text-navy uppercase">
                <CheckIcon weight="bold" />
                Wybrany
              </p>
            ) : (
              <Button
                aria-label={`Wybierz: ${archetype.name}`}
                onClick={onSelect}
              >
                Wybierz
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function StepArchetype({ state, dispatch }: StepProps) {
  const [core, setCore] = useState<CharacteristicKey | null>(null);
  const shown = archetypesWith(core);
  const chosen = findArchetype(state.character.archetypeId);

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
      <p className="text-muted-foreground">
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
                onSelect={() => select(archetype)}
              />
            </li>
          ))}
        </ul>
        <section
          aria-label="Szczegóły archetypu"
          aria-live="polite"
          className="sticky top-[calc(13rem+env(safe-area-inset-top))] max-h-[calc(100dvh-20rem)] overflow-y-auto max-lg:hidden"
        >
          <Card>
            <CardContent className="flex flex-col gap-3">
              {chosen ? (
                <>
                  <h3 className="pulp-heading text-2xl">{chosen.name}</h3>
                  <p className="text-sm">{chosen.description}</p>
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
