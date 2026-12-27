import type { ReactNode } from "react";

import { BackstoryCard } from "@/components/sheet/backstory-card";
import { CharacteristicsCard } from "@/components/sheet/characteristics-card";
import { CombatCard } from "@/components/sheet/combat-card";
import { IdentityCard } from "@/components/sheet/identity-card";
import { Possessions } from "@/components/sheet/possessions";
import { SheetFooter } from "@/components/sheet/sheet-footer";
import { SkillsCard } from "@/components/sheet/skills-card";
import { TrackersCard } from "@/components/sheet/trackers-card";
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import type { Character } from "@/lib/character";
import { derive } from "@/lib/rules/derived";

/**
 * The sheet's two printed pages as tabs: the investigator, then their story
 * and belongings. Both stay mounted so printing (PDF) gets everything.
 */
export function CharacterSheet({
  character,
  onPortraitChange,
  actions,
}: {
  character: Character;
  onPortraitChange?: (portrait: string | null) => Promise<void>;
  /** What can be done with the sheet, next to the way back in the bottom bar. */
  actions?: ReactNode;
}) {
  const derived = derive(character);
  return (
    // The other page starts at its top, wherever this one was scrolled to.
    <Tabs
      defaultValue="investigator"
      onValueChange={() => window.scrollTo(0, 0)}
    >
      <TabsContent
        value="investigator"
        keepMounted
        className="flex flex-col gap-4 print:break-after-page"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <IdentityCard
            character={character}
            onPortraitChange={onPortraitChange}
          />
          <CharacteristicsCard character={character} derived={derived} />
        </div>
        <TrackersCard character={character} derived={derived} />
        <SkillsCard character={character} />
        <CombatCard character={character} derived={derived} />
      </TabsContent>
      <TabsContent
        value="story"
        keepMounted
        className="flex flex-col gap-4 print:mt-4"
      >
        <BackstoryCard character={character} />
        <Possessions character={character} />
      </TabsContent>
      <SheetFooter>
        <TabsList className="order-[-1] w-full basis-full">
          <TabsTrigger value="investigator">Badacz</TabsTrigger>
          <TabsTrigger value="story">Historia</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        {actions}
      </SheetFooter>
    </Tabs>
  );
}
