import { Lead } from "@/components/lead";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { findArchetype } from "@/lib/rules/archetypes";

import type { StepProps } from "./editor-props";
import { TalentSlots } from "./talent-slots";
import { TalentTabs } from "./talent-tabs";

export function StepTalents({ state, dispatch }: StepProps) {
  const { character } = state;
  const chosen = character.talentIds;
  const full = chosen.length >= TALENT_SLOTS;
  const archetype = findArchetype(character.archetypeId);
  const toggle = (id: string) => dispatch({ type: "talent", id });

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
      <TalentTabs
        chosen={chosen}
        full={full}
        onToggle={toggle}
        choices={character.talentChoices}
        onChoose={(id, choice) =>
          dispatch({ type: "talentChoice", id, choice })
        }
      />
    </div>
  );
}
