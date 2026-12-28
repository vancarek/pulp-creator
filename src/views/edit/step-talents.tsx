import { CheckCircleIcon } from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { TalentList } from "@/components/talent-list";
import { Button } from "@/components/ui/button";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { findArchetype } from "@/lib/rules/archetypes";
import type { TalentDef } from "@/lib/rules/talents";

import type { StepProps } from "./editor-props";
import { TalentSlots } from "./talent-slots";

export function StepTalents({ state, dispatch }: StepProps) {
  const { character } = state;
  const chosen = character.talentIds;
  const full = chosen.length >= TALENT_SLOTS;
  const archetype = findArchetype(character.archetypeId);
  const toggle = (id: string) => dispatch({ type: "talent", id });

  function action(talent: TalentDef) {
    const picked = chosen.includes(talent.id);
    return (
      <Button
        variant={picked ? "default" : "accent"}
        className="h-11 w-full text-lg"
        aria-pressed={picked}
        aria-label={`Talent ${talent.name}`}
        disabled={!picked && full}
        onClick={() => toggle(talent.id)}
      >
        {picked ? (
          <>
            <CheckCircleIcon data-icon="inline-start" weight="fill" />
            Wybrany
          </>
        ) : (
          "Biorę!"
        )}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        {/* A talent the book requires makes the choice less than free. */}
        {!archetype?.talents.startsWith("obowiązkowo") && (
          <span className="block">
            Każdy bohater Pulp może wybrać dowolne dwa talenty.
          </span>
        )}
        {archetype && archetype.talents !== "dowolne dwa" && (
          <span className="block">
            {archetype.name}: {archetype.talents}.
          </span>
        )}
      </Lead>
      <TalentSlots chosen={chosen} onRemove={toggle} />
      <TalentList action={action} />
    </div>
  );
}
