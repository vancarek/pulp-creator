import type { ReactNode } from "react";

import { Lead, LeadLine } from "@/components/lead";
import { CharacteristicsCard } from "@/components/sheet/characteristics-card";
import { FightCard } from "@/components/sheet/fight-card";
import { IdentityCard } from "@/components/sheet/identity-card";
import { SkillsCard } from "@/components/sheet/skills-card";
import { TrackersCard } from "@/components/sheet/trackers-card";
import { oldSheet } from "@/lib/character-editor";
import { derive } from "@/lib/rules/derived";
import { skillValue } from "@/lib/sheet-skills";

import type { StepProps } from "./editor-props";

// A veteran's first steps: what the Game Master copied from the Call of Cthulhu
// sheet. To look at, as the sheet shows it; the Pulp steps build on it.

function OldSheet({
  later,
  children,
}: {
  /** What the upgrade will do about it. */
  later: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <LeadLine bold>
          To wartości z Twojej karty Zew&nbsp;Cthulhu: tutaj ich nie zmienisz.
        </LeadLine>
        <LeadLine>{later}</LeadLine>
      </Lead>
      {children}
    </div>
  );
}

export function StepOldIdentity({ state }: StepProps) {
  return (
    <OldSheet later="Coś się nie zgadza? Powiedz Mistrzowi Gry.">
      {/* On a computer the card takes the height it is given. */}
      <div className="relative lg:h-112">
        <IdentityCard character={oldSheet(state)} />
      </div>
    </OldSheet>
  );
}

export function StepOldCharacteristics({ state }: StepProps) {
  const character = oldSheet(state);
  const derived = derive(character);
  return (
    <OldSheet later="Cechę główną podniesie Twój archetyp.">
      <div className="grid gap-4 lg:grid-cols-[6fr_5fr] lg:items-start">
        <CharacteristicsCard character={character} derived={derived} />
        <div className="flex flex-col gap-4">
          <TrackersCard character={character} derived={derived} />
          <FightCard
            derived={derived}
            last={{ label: "Unik", value: skillValue(character, "unik") }}
          />
        </div>
      </div>
    </OldSheet>
  );
}

export function StepOldSkills({ state }: StepProps) {
  return (
    <OldSheet later="Punkty archetypu dodasz do nich w jednym z następnych kroków.">
      <SkillsCard character={oldSheet(state)} />
    </OldSheet>
  );
}
