import { CheckIcon } from "@phosphor-icons/react";

import { PosterHead } from "@/components/poster-head";
import { PULP_CORE_VALUE } from "@/lib/conversion";
import { posterPanel } from "@/lib/poster-panel";
import { findArchetype } from "@/lib/rules/archetypes";
import { characteristicName } from "@/lib/rules/characteristics";
import { cn } from "@/lib/utils";

import type { StepProps } from "./editor-props";

export function StepCharacteristics({ state, dispatch }: StepProps) {
  const { character, original } = state;
  const archetype = findArchetype(character.archetypeId);

  if (!archetype) {
    return (
      <p className="text-center text-lg leading-snug font-medium">
        Najpierw wybierz archetyp w kroku 1.
      </p>
    );
  }

  const choice = archetype.coreOptions.length > 1;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg leading-snug font-medium">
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
                posterPanel(picked),
                "flex flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              )}
            >
              <PosterHead
                picked={picked}
                title={characteristicName(key)}
                pill={`na karcie Zewu: ${original[key]}`}
              />
              <span className="flex w-full flex-col items-center gap-1 p-3">
                <span className="font-display text-3xl font-bold">
                  w Pulp: {Math.max(original[key], PULP_CORE_VALUE)}
                </span>
                <span
                  className={cn(
                    "pulp-label flex items-center gap-1 text-xl text-navy uppercase",
                    !picked && "invisible",
                  )}
                >
                  <CheckIcon weight="bold" />
                  Wybrana
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
