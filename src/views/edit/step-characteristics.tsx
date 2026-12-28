import { useState } from "react";

import { Lead } from "@/components/lead";
import { Button } from "@/components/ui/button";
import { PULP_CORE_VALUE } from "@/lib/conversion";
import { findArchetype } from "@/lib/rules/archetypes";
import {
  CHARACTERISTICS,
  characteristicName,
} from "@/lib/rules/characteristics";
import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

import { CoreResult } from "./core-result";
import type { StepProps } from "./editor-props";

export function StepCharacteristics({ state, dispatch }: StepProps) {
  const { character, original } = state;
  const [tapped, setTapped] = useState(false);
  // TEMPORARY: the head's two backgrounds to try, one of them to stay.
  const [tone, setTone] = useState("red");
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
      <div
        role="group"
        aria-label="Tło nagłówka (test)"
        className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy/50 p-2"
      >
        <span className="pulp-label text-navy">Test:</span>
        {[
          ["red", "Czerwone"],
          ["navy", "Fioletowe"],
        ].map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={id === tone ? "default" : "outline"}
            aria-pressed={id === tone}
            onClick={() => setTone(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div
        className={cn(
          "flex flex-col items-start gap-3 rounded-xl p-4",
          tone === "red" ? "bg-pulp-red" : "bg-navy",
        )}
      >
        <h3 className="pulp-halo font-display text-4xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          {archetype.name}
        </h3>
        <p className="pulp-label rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase ring-4 ring-card">
          {coreNames(archetype)}
        </p>
      </div>
      <Lead className="text-left">
        {archetype.name}{" "}
        {choice
          ? `ma do wyboru dwie cechy główne. Wybrana rośnie w Pulp do ${PULP_CORE_VALUE}.`
          : `ma jedną cechę główną. W Pulp rośnie do ${PULP_CORE_VALUE}.`}{" "}
        Jeśli masz w niej więcej, zostaje bez zmian.
      </Lead>
      {choice && (
        <>
          <p className="pulp-label text-lg text-navy uppercase">
            Dotknij cechy na karcie
          </p>
          {/* Laid out as on the sheet; only the archetype's two answer. */}
          <div
            className="grid grid-cols-2 gap-x-4 gap-y-3 border-2 border-pulp-red bg-card p-4 md:grid-cols-3"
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
                  className="flex items-center gap-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-35"
                >
                  <span className="pulp-heading w-16 shrink-0 text-3xl font-bold">
                    {key}
                  </span>
                  <span
                    className={cn(
                      "grid h-14 w-16 place-items-center rounded-tr-lg border-2 border-pulp-red bg-card font-display text-3xl font-bold tabular-nums",
                      open && "border-4 border-navy",
                      picked && "border-pulp-red bg-pulp-red text-card",
                    )}
                  >
                    {original[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {core && (
        <CoreResult
          key={core}
          name={characteristicName(core)}
          was={original[core]}
          reveal={tapped}
        />
      )}
    </div>
  );
}
