import { useState } from "react";

import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { findArchetype } from "@/lib/rules/archetypes";
import {
  CHARACTERISTICS,
  characteristicName,
} from "@/lib/rules/characteristics";
import { cn } from "@/lib/utils";

import { CoreResult } from "./core-result";
import type { StepProps } from "./editor-props";

export function StepCharacteristics({ state, dispatch }: StepProps) {
  const { character, original } = state;
  const [tapped, setTapped] = useState(false);
  const archetype = findArchetype(character.archetypeId);

  if (!archetype) {
    return <Lead>Najpierw wybierz archetyp w kroku 1.</Lead>;
  }

  const options = archetype.coreOptions;
  const choice = options.length > 1;
  const core = choice
    ? options.find((key) => key === character.coreCharacteristic)
    : options[0];

  return (
    <div className="flex flex-col gap-4">
      <h3 className="pulp-halo pt-3 text-center font-display text-6xl leading-none font-black text-balance text-navy uppercase italic [--halo:var(--card)]">
        {archetype.name}
      </h3>
      {/* A sentence to a line. */}
      <Lead>
        <span className="block">
          {choice
            ? "Ten archetyp ma dwie cechy główne do wyboru."
            : "Ten archetyp ma jedną cechę główną."}
        </span>
        <span className="block">
          {choice ? "Decyzja należy do Ciebie." : "Nie musisz nic wybierać."}
        </span>
      </Lead>
      {/* Side by side on a computer: the choice, and what it gives. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
        {/* Laid out as on the sheet; only the archetype's own answer. */}
        <Card>
          <SectionHeading band>Cechy</SectionHeading>
          {choice && (
            <p className="pulp-label px-4 text-center text-xl text-navy">
              Wybierz cechę na karcie
            </p>
          )}
          <CardContent
            className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3"
            role="group"
            aria-label="Cecha główna"
          >
            {CHARACTERISTICS.map(({ key }) => {
              const open = options.includes(key);
              const picked = key === core;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={!open}
                  aria-label={`${characteristicName(key)}: ${original[key]}`}
                  aria-pressed={open ? picked : undefined}
                  onClick={() => {
                    setTapped(true);
                    dispatch({
                      type: "field",
                      patch: { coreCharacteristic: key },
                    });
                  }}
                  className="flex items-center gap-2 justify-self-start text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-35"
                >
                  <span className="pulp-heading w-16 shrink-0 text-3xl font-bold">
                    {key}
                  </span>
                  <span
                    className={cn(
                      "grid h-14 w-16 place-items-center rounded-tr-lg border-2 border-[var(--frame)] bg-card font-display text-3xl font-bold tabular-nums",
                      open && "border-4 border-navy",
                      picked && "bg-navy text-card",
                    )}
                  >
                    {original[key]}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
        {core && (
          <CoreResult
            key={core}
            name={characteristicName(core)}
            was={original[core]}
            reveal={tapped}
          />
        )}
      </div>
    </div>
  );
}
