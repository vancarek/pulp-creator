import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { Button } from "@/components/ui/button";
import { ValueBox } from "@/components/value-box";
import { specializationId } from "@/lib/conversion";
import { draftBase, skillBudget, skillPointsLeft } from "@/lib/new-character";
import { findSkill, SKILLS } from "@/lib/rules/skills";
import { PLAIN_FOR_ALL, SPECIALIZATIONS } from "@/lib/rules/specializations";
import { cn } from "@/lib/utils";

import { SpecializationDialog } from "../edit/specialization-dialog";
import { PointsCounter } from "./points-counter";
import { PickRow, SkillList } from "./skill-list";
import { SkillRow } from "./skill-row";
import type { DraftStepProps } from "./step-props";

/** The hobby points: on any skill, the occupation's included. */
export function StepHobby({ draft, dispatch }: DraftStepProps) {
  const left = skillPointsLeft(draft, "spent");
  const { points, formula } = skillBudget(draft, "spent");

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
        <span className="block">
          Teraz <b>hobby</b>: rozdaj punkty na dowolne umiejętności.
        </span>
        <span className="block">
          Dodajesz je do tego, co masz już z profesji.
        </span>
      </Lead>
      <PointsCounter left={left} of={points} formula={formula} />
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
      <SkillList title="Umiejętności" rows={rows}>
        {({ id, name, baseId }, stripe) => {
          if (baseId) {
            return (
              <PickRow key={id} label={name} className={stripe}>
                <SpecializationDialog
                  label={SPECIALIZATIONS[baseId].add}
                  title={name}
                  options={SPECIALIZATIONS[baseId].names.map((name) => ({
                    name,
                  }))}
                  onPick={(name) => pick(baseId, name)}
                />
              </PickRow>
            );
          }
          const work = draft.work[id] ?? 0;
          const base = draftBase(draft, id) + work;
          // The Mythos is learnt in play, never bought.
          if (id === "mity-cthulhu") {
            return (
              <li
                key={id}
                className={cn("px-4 py-4 lg:px-2 lg:py-1 lg:pr-24", stripe)}
              >
                <p className="flex items-center justify-between gap-2">
                  <span className="pulp-label text-lg lg:text-base">
                    {name}
                  </span>
                  <ValueBox value={base} />
                </p>
              </li>
            );
          }
          // The occupation's own are taken back in the step before.
          const own =
            draft.specials.some((s) => s.id === id) &&
            !work &&
            !Object.values(draft.picks).includes(id);
          return (
            <SkillRow
              key={id}
              name={name}
              base={base}
              spent={draft.spent[id] ?? 0}
              left={left}
              className={stripe}
              onSpend={(points) =>
                dispatch({ type: "spend", pot: "spent", id, points })
              }
              onRemove={
                own
                  ? () =>
                      dispatch({
                        type: "editor",
                        action: { type: "removeSpecialization", id },
                      })
                  : undefined
              }
            />
          );
        }}
      </SkillList>
    </div>
  );
}
