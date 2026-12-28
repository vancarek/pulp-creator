import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import { pointsLeft, sheetValue } from "@/lib/character-editor";
import { ARCHETYPE_POINTS } from "@/lib/conversion";
import { findArchetype } from "@/lib/rules/archetypes";
import { findSkill, skillBase, SKILLS } from "@/lib/rules/skills";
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
        niego umiejętności. Dodajesz je do tego, co już masz na karcie.
        {!allowed && " Wybierz archetyp, żeby zobaczyć jego umiejętności."}
      </Lead>
      <PointsLeft left={left} />
      {/* The rows reach the frame, so the card adds no room of its own. */}
      <Card className="gap-0 pb-0 [--frame:var(--navy)]">
        <SectionHeading band>Umiejętności</SectionHeading>
        <CardContent className="px-0">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => {
              const bonus = state.bonus[skill.id] ?? 0;
              const def = findSkill(skill.id);
              const base = def
                ? skillBase(def, state.character.characteristics)
                : 0;
              const own = sheetValue(state, skill.id);
              const value = own + bonus;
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
                  className="flex flex-col gap-2.5 px-4 py-4 even:bg-navy/10"
                >
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="pulp-label min-w-0 text-lg leading-tight">
                      {skill.name}
                    </span>
                    {/* Always there, if unseen: an empty one would move the
                        row when it filled. */}
                    <span
                      className={cn(
                        "pulp-label w-12 shrink-0 text-right text-lg leading-tight text-pulp-red",
                        !bonus && "invisible",
                      )}
                    >
                      +{bonus}
                    </span>
                  </p>
                  {/* What the sheet says and what is added, out of 100. */}
                  <div
                    aria-hidden="true"
                    className="flex h-2 overflow-hidden rounded-full bg-navy/20"
                  >
                    <span className="bg-navy" style={{ width: `${own}%` }} />
                    <span
                      className="bg-pulp-red transition-[width]"
                      style={{ width: `${bonus}%` }}
                    />
                  </div>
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
                  {/* Its room is kept, so the list doesn't jump when it shows. */}
                  <div className="flex h-7 justify-center">
                    {bonus > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`${skill.name}: reset`}
                        onClick={() => set(0)}
                      >
                        <ArrowCounterClockwiseIcon
                          data-icon="inline-start"
                          weight="bold"
                        />
                        Reset
                      </Button>
                    )}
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
