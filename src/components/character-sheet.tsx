import { type ReactNode, type TouchEvent, useRef, useState } from "react";

import { BackstoryCard } from "@/components/sheet/backstory-card";
import { CharacteristicsCard } from "@/components/sheet/characteristics-card";
import { CombatCard } from "@/components/sheet/combat-card";
import { IdentityCard } from "@/components/sheet/identity-card";
import { Possessions } from "@/components/sheet/possessions";
import { SheetFooter, SheetToolbar } from "@/components/sheet/sheet-footer";
import { SkillsCard } from "@/components/sheet/skills-card";
import { TrackersCard } from "@/components/sheet/trackers-card";
import { UpgradeAlert } from "@/components/sheet/upgrade-alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Character } from "@/lib/character";
import { isPulp } from "@/lib/pulp";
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
  baseEditable = false,
  actions,
  below,
}: {
  character: Character;
  onPortraitChange?: (portrait: string | null) => Promise<void>;
  /**
   * Whether the card's own values can be changed too: a veteran's are the Game
   * Master's, copied from the Call of Cthulhu sheet.
   */
  baseEditable?: boolean;
  /** What can be done with the sheet, next to the way back in the bottom bar. */
  actions?: ReactNode;
  /** What closes the sheet, under either page. */
  below?: ReactNode;
}) {
  const derived = derive(character);
  // Only a sheet that can be changed leads to the creator's steps.
  const editable = !!onPortraitChange;
  const untouched =
    !isPulp(character) &&
    character.talentIds.length === 0 &&
    Object.keys(character.archetypeBonus ?? {}).length === 0;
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
    <Tabs
      value={page}
      onValueChange={(value) => turn(value as Page)}
      className="gap-4"
    >
      {/* Stays under the header while the page scrolls. */}
      <div className="sticky top-[calc(4rem+5px+env(safe-area-inset-top))] z-10 full-bleed -mt-4 -mb-3 bg-chrome pt-2 sm:top-[calc(5rem+5px+env(safe-area-inset-top))] print:hidden">
        {/* A file's tabs: the open one runs into the page below. */}
        <TabsList className="gap-1.5 rounded-none border-0 bg-transparent p-0">
          <TabsTrigger
            value="investigator"
            className="h-10 rounded-t-xl rounded-b-none bg-chrome-foreground/20 text-lg text-chrome-foreground hover:text-chrome-foreground data-active:bg-paper data-active:text-navy"
          >
            Bohater
          </TabsTrigger>
          <TabsTrigger
            value="story"
            className="h-10 rounded-t-xl rounded-b-none bg-chrome-foreground/20 text-lg text-chrome-foreground hover:text-chrome-foreground data-active:bg-paper data-active:text-navy"
          >
            Historia
          </TabsTrigger>
        </TabsList>
        {/* A strip of the page, so what scrolls by doesn't run into the tabs;
            it counts into the gap below (-mb-3). */}
        <div aria-hidden="true" className="full-bleed h-3 bg-paper" />
      </div>
      {/* Above both pages. */}
      <SheetToolbar>
        {below}
        {actions}
      </SheetToolbar>
      {editable && untouched && <UpgradeAlert />}
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="overflow-x-clip print:overflow-visible"
      >
        <TabsContent
          value="investigator"
          keepMounted
          className={cn(
            "flex flex-col gap-4 data-ending-style:hidden print:break-after-page",
            page === "investigator" && slide,
          )}
        >
          {/* Side by side on a computer: who, as tall as their numbers. */}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            {/* On a computer the identity column adds no height of its own:
                it is exactly as tall as the two cards beside it. */}
            <div className="relative">
              <IdentityCard
                character={character}
                onPortraitChange={onPortraitChange}
                editable={editable}
                baseEditable={baseEditable}
              />
            </div>
            <div className="flex flex-col gap-4">
              <CharacteristicsCard
                character={character}
                derived={derived}
                editable={baseEditable}
              />
              <TrackersCard
                character={character}
                derived={derived}
                editable={baseEditable}
              />
            </div>
          </div>
          <SkillsCard character={character} editable={baseEditable} />
          <CombatCard
            character={character}
            derived={derived}
            editable={editable}
            baseEditable={baseEditable}
          />
        </TabsContent>
        <TabsContent
          value="story"
          keepMounted
          className={cn(
            "flex flex-col gap-4 data-ending-style:hidden",
            page === "story" && slide,
          )}
        >
          <BackstoryCard character={character} editable={editable} />
          <Possessions character={character} editable={editable} />
        </TabsContent>
      </div>
      {/* On a phone these close the sheet instead. */}
      <div className="flex flex-wrap justify-center gap-2 pt-3 *:flex-auto empty:hidden sm:*:flex-none lg:hidden print:hidden">
        {below}
      </div>
      <SheetFooter className="lg:hidden">{actions}</SheetFooter>
    </Tabs>
  );
}
