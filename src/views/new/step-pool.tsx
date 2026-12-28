import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { characteristicsOf, poolLeft } from "@/lib/new-character";
import { CHARACTERISTICS } from "@/lib/rules/characteristics";
import { buildAndDamageBonus, move, pulpHp } from "@/lib/rules/derived";
import { cn } from "@/lib/utils";

import type { DraftStepProps } from "./step-props";

export function StepPool({ draft, dispatch }: DraftStepProps) {
  const [next, ...then] = poolLeft(draft);
  const all = characteristicsOf(draft);
  const { build, damageBonus } = buildAndDamageBonus(all);
  const derived = [
    ["PW", pulpHp(all)],
    ["PM", Math.floor(all.MOC / 5)],
    ["Poczytalność", all.MOC],
    ["Ruch", move(all, draft.age)],
    ["Krzepa", build],
    ["Mod. obrażeń", damageBonus],
  ];

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <span className="block">Stukaj cechy od najważniejszej.</span>
        <span className="block">
          Każda dostaje kolejną liczbę. Stuknij jeszcze raz, żeby ją cofnąć.
        </span>
      </Lead>
      {/* Side by side on a computer: the choice, and what it gives. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
        {/* Its height is kept, so the cards don't move under the finger. */}
        <div
          aria-live="polite"
          className="flex h-40 flex-col items-center justify-center lg:col-start-1 lg:row-start-1"
        >
          {next === undefined ? (
            <p className="pulp-label text-2xl text-navy uppercase">
              Cała pula rozdana
            </p>
          ) : (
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
        <div
          role="group"
          aria-label="Cechy"
          className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:grid-cols-2"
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
                className={cn(
                  "flex h-20 items-center gap-2 rounded-tr-xl border-2 border-pulp-red bg-card px-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  set && "bg-navy text-card",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "text-3xl",
                      set ? "font-display font-black italic" : "pulp-heading",
                    )}
                  >
                    {key}
                  </span>
                  <span className="pulp-label text-sm leading-tight">
                    {name}
                  </span>
                </span>
                <span className="font-display text-4xl font-bold tabular-nums">
                  {value}
                </span>
              </button>
            );
          })}
        </div>
        {next === undefined && (
          <Card className="lg:col-start-1 lg:row-start-2">
            <SectionHeading band>Z cech wynika</SectionHeading>
            <CardContent>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {derived.map(([name, value]) => (
                  <div
                    key={name}
                    className="border-2 border-[var(--frame)] py-1"
                  >
                    <dt className="pulp-label text-sm">{name}</dt>
                    <dd className="font-display text-2xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
