import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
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
import { cn } from "@/lib/utils";

import { SpecializationDialog } from "../edit/specialization-dialog";
import { PointsCounter } from "./points-counter";
import { PickRow, SkillList } from "./skill-list";
import { SkillRow } from "./skill-row";
import type { DraftStepProps } from "./step-props";

const CREDIT: SkillOption = { id: "majetnosc", label: "Majętność" };

/** The occupation's points: on its own skills only, and on Majętność. */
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

  function row({ id, label }: SkillOption, stripe: string, job?: JobSkill) {
    const spent = draft.work[id] ?? 0;
    const base = draftBase(draft, id) + (draft.spent[id] ?? 0);
    const value = base + spent;
    const outside = credit && (value < credit[0] || value > credit[1]);
    return (
      <SkillRow
        key={job?.slot ?? id}
        name={label}
        note={
          !job &&
          credit && (
            <span className={cn(outside && "text-pulp-red")}>
              w tej profesji {credit[0]}–{credit[1]}
            </span>
          )
        }
        base={base}
        spent={spent}
        left={left}
        className={stripe}
        onSpend={(points) =>
          dispatch({ type: "spend", pot: "work", id, points })
        }
        onRemove={
          job && draft.picks[job.slot]
            ? () => dispatch({ type: "job", slot: job.slot, skill: null })
            : undefined
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        <span className="block">
          Rozdaj punkty na umiejętności swojej profesji:{" "}
          <b>{draft.occupation}</b>.
        </span>
        {!credit && (
          <span className="block">
            Nie ma jej na liście, więc wybierz je razem z Mistrzem Gry.
          </span>
        )}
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
          if (!job) return row(CREDIT, stripe);
          if (job.skill) return row(job.skill, stripe, job);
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
