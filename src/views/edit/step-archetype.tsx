import { CheckIcon } from "@phosphor-icons/react";

import { ArchetypeList } from "@/components/archetype-list";
import { Button } from "@/components/ui/button";
import { PULP_CORE_VALUE } from "@/lib/conversion";
import type { ArchetypeDef } from "@/lib/rules/archetypes";
import { characteristicName } from "@/lib/rules/characteristics";

import type { StepProps } from "./editor-props";

export function StepArchetype({ state, dispatch }: StepProps) {
  const { character } = state;
  const core = character.coreCharacteristic;

  function actions(archetype: ArchetypeDef) {
    if (archetype.id !== character.archetypeId) {
      return (
        <Button
          variant="outline"
          className="self-start"
          aria-label={`Wybierz: ${archetype.name}`}
          onClick={() =>
            dispatch({
              type: "field",
              patch: {
                archetypeId: archetype.id,
                coreCharacteristic:
                  core && archetype.coreOptions.includes(core)
                    ? core
                    : archetype.coreOptions[0],
              },
            })
          }
        >
          Wybierz
        </Button>
      );
    }
    return (
      <div className="flex flex-col gap-2" aria-live="polite">
        <p className="pulp-label flex items-center gap-1 text-navy uppercase">
          <CheckIcon weight="bold" />
          Wybrany
        </p>
        {archetype.coreOptions.length > 1 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Cecha główna"
          >
            <span className="text-sm">Cecha główna:</span>
            {archetype.coreOptions.map((key) => (
              <Button
                key={key}
                size="sm"
                variant={core === key ? "default" : "outline"}
                aria-pressed={core === key}
                onClick={() =>
                  dispatch({
                    type: "field",
                    patch: { coreCharacteristic: key },
                  })
                }
              >
                {characteristicName(key)}
              </Button>
            ))}
          </div>
        )}
        {core && (
          <p className="text-sm">
            <b>
              {core} w Pulp: {character.characteristics[core]}
            </b>{" "}
            (na karcie Zewu: {state.original[core]})
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground">
        Archetyp określa, jakim bohaterem pulpowym jest postać. Jego cecha
        główna w Pulp rośnie sama do {PULP_CORE_VALUE}.
      </p>
      <ArchetypeList selectedId={character.archetypeId} actions={actions} />
    </div>
  );
}
