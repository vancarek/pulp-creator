import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { CombatStat } from "@/components/sheet/combat-stat";
import { Tracker } from "@/components/sheet/tracker";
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

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <span className="block">Wybierz cechy od najważniejszej.</span>
        <span className="block">
          Każda dostaje kolejną liczbę. Wybierz jeszcze raz, żeby ją cofnąć.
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
        {/* Laid out as on the sheet, with the names spelled out. */}
        <Card className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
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
        {next === undefined && (
          <Card className="lg:col-start-1 lg:row-start-2">
            <SectionHeading band>Z cech wynika</SectionHeading>
            {/* The sheet's "Punkty" and "Walka" boxes. */}
            <CardContent className="grid grid-cols-3 gap-2 max-sm:px-2.5">
              <Tracker
                className="max-sm:px-1.5"
                label="Punkty Wytrzymałości"
                current={pulpHp(all)}
                note="(Kondycja + Budowa Ciała) / 5"
              />
              <Tracker
                className="max-sm:px-1.5"
                label="Punkty Poczytalności"
                current={all.MOC}
                note="= Moc"
              />
              <Tracker
                className="max-sm:px-1.5"
                label="Punkty Magii"
                current={Math.floor(all.MOC / 5)}
                note="Moc / 5"
              />
              <CombatStat label="Modyfikator Obrażeń" value={damageBonus} />
              <CombatStat label="Krzepa" value={String(build)} />
              <CombatStat label="Ruch" value={String(move(all, draft.age))} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
