import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Lead, LeadLine } from "@/components/lead";
import { Button } from "@/components/ui/button";
import { specializationId, specializationLabel } from "@/lib/conversion";
import {
  draftBase,
  type JobSkill,
  jobSkills,
  skillBudget,
  skillPointsLeft,
} from "@/lib/new-character";
import {
  findOccupation,
  openSkill,
  type SkillOption,
  slotPrompt,
} from "@/lib/rules/occupations";

import { SpecializationDialog } from "../edit/specialization-dialog";
import { PointsCounter } from "./points-counter";
import { LockedRow, PickRow, SkillList } from "./skill-list";
import { SkillRow } from "./skill-row";
import type { DraftStepProps } from "./step-props";

/** The occupation's points: on its own skills only. */
export function StepWork({ draft, dispatch }: DraftStepProps) {
  const occupation = findOccupation(draft.occupation);
  const { credit } = occupation;
  const left = skillPointsLeft(draft, "work");
  const { points, formula } = skillBudget(draft, "work");
  const rows: (JobSkill | null)[] = [null, ...jobSkills(draft)];

  function pick({ slot, options }: JobSkill, name: string) {
    const known = options.find((o) => o.label === name);
    const of = openSkill(occupation.slots[slot]);
    // Typed in: only where any specialization of one skill will do.
    const typed = of && {
      id: specializationId(of, name),
      label: specializationLabel(of, name),
    };
    const skill = known ?? typed;
    if (skill) dispatch({ type: "job", slot, skill });
  }

  function row(job: JobSkill, { id, label }: SkillOption, stripe: string) {
    return (
      <SkillRow
        key={job.slot}
        name={label}
        // The hobby points come on top in their own step.
        base={draftBase(draft, id)}
        spent={draft.work[id] ?? 0}
        left={left}
        className={stripe}
        onSpend={(points) =>
          dispatch({ type: "spend", pot: "work", id, points })
        }
        onRemove={
          draft.picks[job.slot]
            ? () => dispatch({ type: "job", slot: job.slot, skill: null })
            : undefined
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        <LeadLine bold>
          Rozdaj punkty na umiejętności swojej profesji: {draft.occupation}.
        </LeadLine>
        <LeadLine>
          {credit
            ? "Punkty na hobby rozdasz w następnym kroku."
            : "Nie ma jej na liście, więc wybierz je razem z Mistrzem Gry."}
        </LeadLine>
      </Lead>
      <PointsCounter left={left} of={points} formula={formula} />
      <Button
        variant="outline"
        className="h-11 self-center text-base"
        disabled={Object.values(draft.work).every((n) => !n)}
        onClick={() => dispatch({ type: "patch", patch: { work: {} } })}
      >
        <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
        Resetuj punkty
      </Button>
      <SkillList title="Umiejętności" rows={rows}>
        {(job, stripe) => {
          // Majętność is given at the table: here is just what to expect.
          if (!job) {
            return (
              <LockedRow
                key="majetnosc"
                name="Majętność"
                note={
                  credit
                    ? `Nadamy na sesji: ${credit[0]}–${credit[1]}`
                    : "Nadamy na sesji"
                }
                value={draftBase(draft, "majetnosc")}
                className={stripe}
              />
            );
          }
          if (job.skill) return row(job, job.skill, stripe);
          const slot = occupation.slots[job.slot];
          const prompt = slotPrompt(slot);
          return (
            <PickRow key={job.slot} label={prompt} className={stripe}>
              <SpecializationDialog
                label="Wybierz"
                title={prompt}
                typed={!!openSkill(slot)}
                options={job.options.map((o) => ({ name: o.label }))}
                onPick={(name) => pick(job, name)}
              />
            </PickRow>
          );
        }}
      </SkillList>
    </div>
  );
}
