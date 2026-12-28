import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import { pointsLeft, sheetValue } from "@/lib/character-editor";
import { ARCHETYPE_POINTS } from "@/lib/conversion";
import { findArchetype } from "@/lib/rules/archetypes";
import { findSkill, skillBase, SKILLS } from "@/lib/rules/skills";
import { printedBase } from "@/lib/sheet-skills";
import { cn } from "@/lib/utils";

import type { StepProps } from "./editor-props";
import { PointsLeft } from "./points-left";

export function StepBonus({ state, dispatch }: StepProps) {
  const archetype = findArchetype(state.character.archetypeId);
  const left = pointsLeft(state);
  // The archetype's own skills; a specialization counts as its base skill.
  const allowed = archetype?.skills.length ? new Set(archetype.skills) : null;
  const skills = [
    ...SKILLS.map((s) => ({ id: s.id, name: s.name })),
    ...state.extra.map((s) => ({ id: s.id, name: s.label ?? s.id })),
  ]
    .filter((s) => !allowed || allowed.has(findSkill(s.id)?.id ?? s.id))
    .sort((a, b) => a.name.localeCompare(b.name, "pl"));

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        Archetyp daje Ci <b>{ARCHETYPE_POINTS} punktów</b> na przypisane do
        niego umiejętności. Dodajesz je do tego, co już masz na karcie. Rozdaj
        wszystkie, żeby móc zapisać postać.
        {!allowed && " Wybierz archetyp, żeby zobaczyć jego umiejętności."}
      </Lead>
      <PointsLeft left={left} />
      <Card className="[--frame:var(--navy)]">
        <SectionHeading band>Umiejętności</SectionHeading>
        <CardContent>
          <ul className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => {
              const bonus = state.bonus[skill.id] ?? 0;
              const def = findSkill(skill.id);
              const base = def
                ? skillBase(def, state.character.characteristics)
                : 0;
              const value = sheetValue(state, skill.id) + bonus;
              const set = (points: number) =>
                dispatch({ type: "bonus", id: skill.id, points });
              const step = (by: number) => (
                <Button
                  variant={by > 0 ? "accent" : "outline"}
                  size="icon"
                  className="size-12 text-xl"
                  aria-label={`${skill.name}: ${by > 0 ? "dodaj" : "odejmij"} ${Math.abs(by)}`}
                  disabled={by > 0 ? left === 0 : bonus === 0}
                  onClick={() => set(bonus + by)}
                >
                  {by > 0 ? `+${by}` : `−${-by}`}
                </Button>
              );
              return (
                <li
                  key={skill.id}
                  className="flex flex-col gap-1.5 px-2 py-2 even:bg-navy/10"
                >
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="pulp-label min-w-0 text-lg leading-tight">
                      {skill.name}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({printedBase(def, base)})
                      </span>
                    </span>
                    {bonus > 0 && (
                      <span className="pulp-label text-lg text-pulp-red">
                        +{bonus}
                      </span>
                    )}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    {step(-5)}
                    {step(-1)}
                    <ValueBox
                      value={value}
                      size="lg"
                      className={cn(
                        value > base &&
                          "bg-[color-mix(in_oklab,var(--navy)_16%,var(--card))]",
                      )}
                    />
                    {step(1)}
                    {step(5)}
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
