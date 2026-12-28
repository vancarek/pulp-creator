import { useState } from "react";

import { Lead, LeadLine } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { FightCard } from "@/components/sheet/fight-card";
import { TrackersCard } from "@/components/sheet/trackers-card";
import { Card, CardContent } from "@/components/ui/card";
import { poolLeft, toEditorState } from "@/lib/new-character";
import { CHARACTERISTICS } from "@/lib/rules/characteristics";
import { derive } from "@/lib/rules/derived";
import { cn } from "@/lib/utils";

import type { DraftStepProps } from "./step-props";

export function StepPool({ draft, dispatch }: DraftStepProps) {
  const [next, ...then] = poolLeft(draft);
  const { character } = toEditorState(draft);
  const derived = derive(character);

  // The columns move only when the pool runs out (or is opened again) here,
  // not when the step is come back to.
  const done = next === undefined;
  const [was, setWas] = useState(done);
  const [moved, setMoved] = useState(false);
  if (was !== done) {
    setWas(done);
    setMoved(true);
  }

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <LeadLine>Wybierz cechy od najważniejszej.</LeadLine>
        <LeadLine>
          Każda dostaje kolejną liczbę. Wybierz jeszcze raz, żeby ją cofnąć.
        </LeadLine>
      </Lead>
      {/* Side by side on a computer: the next number and the characteristics;
          with the last one given these move left, and what comes of them
          slides in on the right. */}
      <div className="flex flex-col gap-4 overflow-x-clip lg:grid lg:grid-cols-2 lg:items-start">
        {/* Its height is kept until then, so the cards don't move under the
            finger; on a phone it folds up. */}
        <div
          aria-live="polite"
          className={cn(
            "flex h-40 flex-col items-center justify-center overflow-hidden motion-safe:transition-[height,margin] motion-safe:duration-500",
            done && "-mb-4 h-0 lg:hidden",
          )}
        >
          {!done && (
            <>
              <p className="pulp-label text-lg text-navy uppercase">
                Teraz przyznajesz
              </p>
              <p className="pulp-halo font-display text-8xl leading-none font-black text-pulp-red italic [--halo:var(--card)]">
                {next}
              </p>
              <p className="pulp-label text-muted-foreground">
                {then.length ? `potem ${then.join(" · ")}` : "ostatnia"}
              </p>
            </>
          )}
        </div>
        {/* Laid out as on the sheet, with the names spelled out. */}
        <Card
          className={cn(
            !done && "lg:col-start-2",
            moved && (done ? "lg:pulp-column-left" : "lg:pulp-column-right"),
          )}
        >
          <SectionHeading band>Cechy</SectionHeading>
          <CardContent
            role="group"
            aria-label="Cechy"
            className="grid grid-cols-2 gap-x-3 gap-y-2 max-sm:px-2.5 md:grid-cols-4 lg:grid-cols-2 lg:gap-x-6"
          >
            {CHARACTERISTICS.map(({ key, name }) => {
              const value = draft.characteristics[key];
              const set = value !== undefined;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={set}
                  aria-label={set ? `${name}: ${value}` : name}
                  onClick={() => dispatch({ type: "pick", key })}
                  className="flex items-center justify-between gap-1 rounded-sm p-1 text-left outline-none hover:bg-navy/10 focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="pulp-heading text-3xl leading-none">
                      {key}
                    </span>
                    <span className="pulp-label text-sm leading-tight">
                      {name}
                    </span>
                  </span>
                  {/* An empty box waits for its number. */}
                  <span
                    className={cn(
                      "grid h-14 w-16 shrink-0 place-items-center rounded-tr-lg border-2 border-[var(--frame)] font-display text-3xl font-bold tabular-nums max-[380px]:w-13",
                      set ? "bg-card" : "border-dashed",
                    )}
                  >
                    {set && <span className="pulp-pop">{value}</span>}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
        {done && (
          // The sheet's own two cards, so they look the same there.
          <div className={cn("flex flex-col gap-4", moved && "pulp-slide-in")}>
            <TrackersCard character={character} derived={derived} />
            <FightCard
              derived={derived}
              last={{ label: "Ruch", value: derived.move }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
