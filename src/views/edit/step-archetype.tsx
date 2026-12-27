import { useState } from "react";

import { ArchetypeFacts, CoreFilter } from "@/components/archetype-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CharacteristicKey } from "@/lib/character";
import { ARCHETYPE_POINTS, PULP_CORE_VALUE } from "@/lib/conversion";
import {
  type ArchetypeDef,
  archetypesWith,
  findArchetype,
} from "@/lib/rules/archetypes";

import { ArchetypeCarousel } from "./archetype-carousel";
import { ArchetypePosters } from "./archetype-posters";
import { ArchetypeTiles } from "./archetype-tiles";
import type { StepProps } from "./editor-props";

const DESIGNS = [
  { id: "1", name: "Kafelki", List: ArchetypeTiles },
  { id: "2", name: "Karuzela", List: ArchetypeCarousel },
  { id: "3", name: "Listy", List: ArchetypePosters },
];
const DESIGN_KEY = "pulp-creator:archetype-design";

export function StepArchetype({ state, dispatch }: StepProps) {
  const [core, setCore] = useState<CharacteristicKey | null>(null);
  const shown = archetypesWith(core);
  const chosen = findArchetype(state.character.archetypeId);
  // TEMPORARY: three designs to try, one of them to stay.
  const [design, setDesign] = useState(
    () => localStorage.getItem(DESIGN_KEY) ?? "1",
  );
  const List = (DESIGNS.find((d) => d.id === design) ?? DESIGNS[0]).List;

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
        Archetyp mówi, jakim typem bohatera jest Twoja postać. Daje{" "}
        {ARCHETYPE_POINTS} punktów do rozdania na umiejętności i jedną cechę
        główną, którą podnosimy do {PULP_CORE_VALUE}. Masz w niej już więcej?
        Nic nie tracisz.
      </p>
      <CoreFilter value={core} onChange={setCore} />
      <div
        role="group"
        aria-label="Wygląd listy (test)"
        className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy/50 p-2"
      >
        <span className="pulp-label text-navy">Test:</span>
        {DESIGNS.map((d) => (
          <Button
            key={d.id}
            size="sm"
            variant={d.id === design ? "default" : "outline"}
            aria-pressed={d.id === design}
            onClick={() => {
              localStorage.setItem(DESIGN_KEY, d.id);
              setDesign(d.id);
            }}
          >
            {d.id} · {d.name}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
        <List shown={shown} chosen={chosen?.id} onSelect={select} />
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
