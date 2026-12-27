import { type ReactNode, type TouchEvent, useRef, useState } from "react";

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
import { type Point, swipeDirection } from "@/lib/swipe";
import { cn } from "@/lib/utils";

const PAGES = ["investigator", "story"] as const;
type Page = (typeof PAGES)[number];

/**
 * The sheet's two printed pages as tabs: the investigator, then their story
 * and belongings, also turned by swiping. Both stay mounted so printing (PDF)
 * gets everything.
 */
export function CharacterSheet({
  character,
  onPortraitChange,
  actions,
  below,
}: {
  character: Character;
  onPortraitChange?: (portrait: string | null) => Promise<void>;
  /** What can be done with the sheet, next to the way back in the bottom bar. */
  actions?: ReactNode;
  /** What closes the sheet, under either page. */
  below?: ReactNode;
}) {
  const derived = derive(character);
  const [page, setPage] = useState<Page>("investigator");
  // The side the page comes in from; none until it has been turned.
  const [from, setFrom] = useState<"left" | "right">();
  const touch = useRef<Point>(null);

  function turn(next: Page) {
    if (next === page) return;
    setFrom(PAGES.indexOf(next) > PAGES.indexOf(page) ? "right" : "left");
    setPage(next);
    // The other page starts at its top, wherever this one was scrolled to.
    window.scrollTo(0, 0);
  }

  function onTouchStart({ touches }: TouchEvent) {
    // Two fingers are zooming, not turning pages.
    touch.current =
      touches.length === 1
        ? { x: touches[0].clientX, y: touches[0].clientY }
        : null;
  }

  function onTouchEnd({ changedTouches }: TouchEvent) {
    if (!touch.current) return;
    const { clientX: x, clientY: y } = changedTouches[0];
    const direction = swipeDirection(touch.current, { x, y });
    touch.current = null;
    if (direction) turn(direction === "left" ? "story" : "investigator");
  }

  const slide = from === "right" ? "pulp-from-right" : from && "pulp-from-left";

  return (
    <Tabs value={page} onValueChange={(value) => turn(value as Page)}>
      {/* Stays under the header while the page scrolls. */}
      <div className="sticky top-[calc(4rem+5px+env(safe-area-inset-top))] z-10 -mx-4 -mt-4 bg-chrome px-4 pb-3.5 sm:top-[calc(5rem+5px+env(safe-area-inset-top))] print:hidden">
        {/* Straight on the navy: two words, the open one underlined. */}
        <TabsList className="rounded-none border-0 bg-transparent p-0">
          <TabsTrigger
            value="investigator"
            className="h-8 rounded-none text-lg text-chrome-foreground/65 hover:text-chrome-foreground data-active:text-chrome-foreground"
          >
            Badacz
          </TabsTrigger>
          <TabsTrigger
            value="story"
            className="h-8 rounded-none text-lg text-chrome-foreground/65 hover:text-chrome-foreground data-active:text-chrome-foreground"
          >
            Historia
          </TabsTrigger>
          <TabsIndicator className="top-auto bottom-0 h-1 translate-y-0 rounded-full bg-salmon" />
        </TabsList>
      </div>
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="overflow-x-clip print:overflow-visible"
      >
        <TabsContent
          value="investigator"
          keepMounted
          className={cn("flex flex-col gap-4 print:break-after-page", slide)}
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
          className={cn("flex flex-col gap-4 print:mt-4", slide)}
        >
          <BackstoryCard character={character} />
          <Possessions character={character} />
        </TabsContent>
      </div>
      {below}
      <SheetFooter>{actions}</SheetFooter>
    </Tabs>
  );
}
