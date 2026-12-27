import { useState } from "react";

import { ArchetypeFacts, CoreFilter } from "@/components/archetype-list";
import { Card, CardContent } from "@/components/ui/card";
import type { CharacteristicKey } from "@/lib/character";
import { ARCHETYPE_POINTS, PULP_CORE_VALUE } from "@/lib/conversion";
import {
  type ArchetypeDef,
  archetypesWith,
  findArchetype,
} from "@/lib/rules/archetypes";

import { ArchetypeCarousel } from "./archetype-carousel";
import type { StepProps } from "./editor-props";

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
      <p className="px-3 py-3 text-center text-lg leading-snug font-medium">
        Archetyp mówi, jakim typem bohatera jest Twoja postać. Daje{" "}
        {ARCHETYPE_POINTS} punktów do rozdania na umiejętności i jedną cechę
        główną, którą podnosimy do {PULP_CORE_VALUE}.
      </p>
      <div className="px-2 pt-1 pb-4">
        <CoreFilter value={core} onChange={setCore} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
        {/* A filter starts the turning over. */}
        <ArchetypeCarousel
          key={core}
          shown={shown}
          chosen={chosen?.id}
          onSelect={select}
        />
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
