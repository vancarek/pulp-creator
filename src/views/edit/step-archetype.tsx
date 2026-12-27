import { CheckIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { ArchetypeFacts, CoreFilter } from "@/components/archetype-list";
import { PosterHead } from "@/components/poster-head";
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
  onSelect,
}: {
  archetype: ArchetypeDef;
  /** The Call of Cthulhu characteristics. */
  sheet: Characteristics;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <article className={posterPanel(selected)}>
      <div className="flex flex-col">
        <PosterHead
          as="h3"
          picked={selected}
          title={archetype.name}
          pill={archetype.coreOptions
            .map((key) => `${characteristicName(key)} ${sheet[key]}`)
            .join(" lub ")}
        />
      </div>
      <div className="flex flex-col gap-3 p-4">
        <p className="text-lg leading-snug font-medium">
          {archetype.description}
        </p>
        {archetype.coreOptions.length > 1 && (
          <p className="pulp-label text-navy">
            Dwie cechy do wyboru: główną wskażesz w następnym kroku.
          </p>
        )}
        <div aria-live="polite">
          {selected ? (
            <p className="pulp-label flex h-12 items-center justify-center gap-2 rounded-lg bg-navy text-xl text-chrome-foreground uppercase">
              <CheckIcon weight="bold" />
              Wybrany
            </p>
          ) : (
            <Button
              variant="accent"
              className="h-12 w-full text-xl"
              aria-label={`Wybierz: ${archetype.name}`}
              onClick={onSelect}
            >
              Wybieram!
            </Button>
          )}
        </div>
        <div className="flex justify-center lg:hidden">
          <DetailsDialog archetype={archetype} />
        </div>
      </div>
    </article>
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
                onSelect={() => select(archetype)}
              />
            </li>
          ))}
        </ul>
        <section
          aria-label="Szczegóły archetypu"
          aria-live="polite"
          className="sticky top-[calc(15rem+env(safe-area-inset-top))] max-h-[calc(100dvh-22rem)] overflow-y-auto max-lg:hidden"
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
