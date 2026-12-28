import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import { specializationId } from "@/lib/conversion";
import { draftBase, skillBudget, skillPointsLeft } from "@/lib/new-character";
import { findSkill, SKILLS } from "@/lib/rules/skills";
import { PLAIN_FOR_ALL, SPECIALIZATIONS } from "@/lib/rules/specializations";
import { cn } from "@/lib/utils";

import { SpecializationDialog } from "../edit/specialization-dialog";
import type { DraftStepProps } from "./step-props";

/** The pot, in sight however far down the list one is. */
function Counter({ left, of }: { left: number; of: number }) {
  return (
    <section
      aria-label="Pozostało"
      aria-live="polite"
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-[5] full-bleed flex flex-col gap-2 bg-navy py-3 text-chrome-foreground"
    >
      <p className="flex items-center justify-between gap-8">
        <span className="pulp-halo font-display text-4xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          Pozostało
        </span>
        <span className="font-display text-5xl leading-none font-bold tabular-nums">
          {left}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="h-2 overflow-hidden rounded-full bg-chrome-foreground/25"
      >
        <div
          className="h-full bg-pulp-red transition-[width]"
          style={{ width: `${Math.max(0, (left / (of || 1)) * 100)}%` }}
        />
      </div>
      <p className="pulp-label flex justify-between gap-3 font-semibold">
        <span>
          rozdane {of - left} z {of}
        </span>
        <span>WYK×4 + INT×2</span>
      </p>
    </section>
  );
}

export function StepSkills({ draft, dispatch }: DraftStepProps) {
  const left = skillPointsLeft(draft);

  function pick(baseId: string, name: string) {
    const id = specializationId(baseId, name);
    if (draft.specials.some((s) => s.id === id)) return;
    dispatch({
      type: "editor",
      action: { type: "addSpecialization", baseId, name, value: 0 },
    });
  }

  const rows = [
    // A bare "Nauka" is not a skill to raise; plain survival is.
    ...SKILLS.filter(
      (s) => !s.talent && (!s.specialization || s.id === PLAIN_FOR_ALL),
    ).map((s) => ({ id: s.id, name: s.name, group: s.name, baseId: null })),
    ...draft.specials
      .filter((s) => !findSkill(s.id)?.talent)
      .map((s) => ({
        id: s.id,
        name: s.label,
        group: findSkill(s.id)?.name ?? s.label,
        baseId: null,
      })),
    // After a skill's specializations, the way to another one.
    ...Object.keys(SPECIALIZATIONS)
      .filter((baseId) => !findSkill(baseId)?.talent)
      .map((baseId) => {
        const name = findSkill(baseId)?.name ?? baseId;
        return { id: `add-${baseId}`, name, group: name, baseId };
      }),
  ].sort(
    (a, b) =>
      a.group.localeCompare(b.group, "pl") ||
      Number(!!a.baseId) - Number(!!b.baseId) ||
      a.name.localeCompare(b.name, "pl"),
  );

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        <span className="block">Rozdaj punkty na umiejętności.</span>
        <span className="block">
          Kratką zaznacz zawodowe: ustal je z Mistrzem Gry.
        </span>
      </Lead>
      <Counter left={left} of={skillBudget(draft)} />
      {/* Every skill's points at once; in sight even with nothing to take back. */}
      <Button
        variant="outline"
        className="h-11 self-center text-base"
        disabled={Object.values(draft.spent).every((n) => !n)}
        onClick={() => dispatch({ type: "patch", patch: { spent: {} } })}
      >
        <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
        Resetuj punkty
      </Button>
      <Card className="gap-0 pb-0 [--frame:var(--navy)]">
        <SectionHeading band>Umiejętności</SectionHeading>
        <CardContent className="px-0">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((skill) => {
              const { baseId } = skill;
              if (baseId) {
                return (
                  <li
                    key={skill.id}
                    className="flex flex-col gap-2 px-4 py-4 even:bg-navy/10"
                  >
                    <p className="pulp-label text-lg leading-tight">
                      {skill.name}
                    </p>
                    <SpecializationDialog
                      label={SPECIALIZATIONS[baseId].add}
                      title={skill.name}
                      options={SPECIALIZATIONS[baseId].names.map((name) => ({
                        name,
                        value: null,
                      }))}
                      onPick={(name) => pick(baseId, name)}
                    />
                  </li>
                );
              }
              const spent = draft.spent[skill.id] ?? 0;
              const base = draftBase(draft, skill.id);
              const def = findSkill(skill.id);
              // The Mythos is learnt in play, never bought.
              const closed = skill.id === "mity-cthulhu";
              const job = draft.jobs.includes(skill.id);
              const set = (points: number) =>
                dispatch({ type: "spend", id: skill.id, points });
              const step = (by: number) => (
                <Button
                  variant={by > 0 ? "accent" : "outline"}
                  size="icon"
                  className="size-12 text-xl"
                  aria-label={`${skill.name}: ${by > 0 ? "dodaj" : "odejmij"} ${Math.abs(by)}`}
                  disabled={by > 0 ? left <= 0 : spent === 0}
                  onClick={() => set(spent + by)}
                >
                  {by > 0 ? `+${by}` : `−${-by}`}
                </Button>
              );
              return (
                <li
                  key={skill.id}
                  className="flex flex-col gap-2.5 px-4 py-4 even:bg-navy/10"
                >
                  {closed ? (
                    <p className="flex items-center justify-between gap-2">
                      <span className="pulp-label text-lg">{skill.name}</span>
                      <ValueBox value={base} />
                    </p>
                  ) : (
                    <>
                      <p className="flex items-center gap-2">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={job}
                          aria-label={`${skill.name}: zawodowa`}
                          onClick={() =>
                            dispatch({ type: "job", id: skill.id })
                          }
                          className="-m-2 p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                        >
                          <span
                            className={cn(
                              "grid size-7 place-items-center rounded-sm border-2 border-navy",
                              job && "bg-navy text-card",
                            )}
                          >
                            {job && <CheckIcon weight="bold" />}
                          </span>
                        </button>
                        <span className="pulp-label min-w-0 flex-1 text-lg leading-tight">
                          {skill.name}
                        </span>
                        <span
                          className={cn(
                            "pulp-label w-12 shrink-0 text-right text-lg leading-tight text-pulp-red",
                            !spent && "invisible",
                          )}
                        >
                          +{spent}
                        </span>
                      </p>
                      <div
                        aria-hidden="true"
                        className="flex h-2 overflow-hidden rounded-full bg-navy/20"
                      >
                        <span
                          className="bg-navy"
                          style={{ width: `${base}%` }}
                        />
                        <span
                          className="bg-pulp-red transition-[width]"
                          style={{ width: `${spent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        {step(-5)}
                        {step(-1)}
                        <ValueBox value={base + spent} size="lg" />
                        {step(1)}
                        {step(5)}
                      </div>
                      {/* Its room is kept, so the list doesn't jump. */}
                      <div className="flex h-7 justify-center">
                        {spent > 0 && (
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
                        {!spent &&
                          def?.specialization &&
                          skill.id !== def.id && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`${skill.name}: usuń`}
                              onClick={() =>
                                dispatch({
                                  type: "editor",
                                  action: {
                                    type: "removeSpecialization",
                                    id: skill.id,
                                  },
                                })
                              }
                            >
                              <TrashIcon
                                data-icon="inline-start"
                                weight="bold"
                              />
                              Usuń
                            </Button>
                          )}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
