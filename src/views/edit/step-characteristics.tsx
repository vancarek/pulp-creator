import { CheckIcon } from "@phosphor-icons/react";

import { PULP_CORE_VALUE } from "@/lib/conversion";
import { findArchetype } from "@/lib/rules/archetypes";
import { characteristicName } from "@/lib/rules/characteristics";
import { cn } from "@/lib/utils";

import type { StepProps } from "./editor-props";

export function StepCharacteristics({ state, dispatch }: StepProps) {
  const { character, original } = state;
  const archetype = findArchetype(character.archetypeId);

  if (!archetype) {
    return (
      <p className="text-muted-foreground">
        Najpierw wybierz archetyp w kroku 1.
      </p>
    );
  }

  const choice = archetype.coreOptions.length > 1;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground">
        {archetype.name}:{" "}
        {choice ? "wybierz cechę główną" : "cecha główna jest jedna"}. W Pulp
        rośnie do {PULP_CORE_VALUE}, wyższa zostaje bez zmian.
      </p>
      <div
        className="grid gap-3 sm:grid-cols-2"
        role="group"
        aria-label="Cecha główna"
      >
        {archetype.coreOptions.map((key) => {
          const picked = character.coreCharacteristic === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={picked}
              onClick={() =>
                dispatch({
                  type: "field",
                  patch: { coreCharacteristic: key },
                })
              }
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg border-2 border-navy/40 bg-card p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                picked && "border-navy ring-3 ring-navy",
              )}
            >
              <span className="pulp-heading text-2xl">
                {characteristicName(key)}
              </span>
              <span className="text-sm text-muted-foreground">
                na karcie Zewu: {original[key]}
              </span>
              <span className="font-display text-xl font-bold">
                w Pulp: {Math.max(original[key], PULP_CORE_VALUE)}
              </span>
              <span
                className={cn(
                  "pulp-label flex items-center gap-1 text-navy uppercase",
                  !picked && "invisible",
                )}
              >
                <CheckIcon weight="bold" />
                Wybrana
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
