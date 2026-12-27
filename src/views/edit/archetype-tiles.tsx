import { XIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

import {
  type ArchetypeListProps,
  Description,
  DetailsDialog,
  PickButton,
} from "./archetype-details";

/** Design 1: tiles two abreast, the description in a panel from the bottom. */
export function ArchetypeTiles({
  shown,
  chosen,
  onSelect,
}: ArchetypeListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = shown.find((a) => a.id === openId);
  return (
    <div className={cn(open && "pb-[55dvh]")}>
      <ul className="grid grid-cols-2 gap-2.5">
        {shown.map((archetype) => (
          <li key={archetype.id} className="flex">
            <button
              type="button"
              aria-expanded={archetype.id === openId}
              onClick={() =>
                setOpenId(archetype.id === openId ? null : archetype.id)
              }
              className={cn(
                "flex min-h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-4 border-navy bg-card px-2 py-3 text-center text-navy outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                archetype.id === openId && "ring-4 ring-navy/40",
                archetype.id === chosen &&
                  "border-pulp-red bg-pulp-red text-chrome-foreground",
              )}
            >
              <span className="font-display text-xl leading-none font-black uppercase italic">
                {archetype.name}
              </span>
              <span className="text-sm leading-tight font-semibold">
                {coreNames(archetype)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <section
          aria-label={open.name}
          className="fixed inset-x-0 bottom-[calc(4.3rem+env(safe-area-inset-bottom))] z-[9] flex max-h-[55dvh] flex-col gap-3 overflow-y-auto rounded-t-2xl border-t-[5px] border-navy bg-card px-4 pt-3 pb-4 shadow-[0_-8px_24px_rgb(0_0_0/0.25)]"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="pulp-heading text-2xl">{open.name}</h3>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Zamknij opis"
              onClick={() => setOpenId(null)}
            >
              <XIcon weight="bold" />
            </Button>
          </div>
          <Description archetype={open} />
          <PickButton
            archetype={open}
            selected={open.id === chosen}
            onSelect={() => {
              onSelect(open);
              setOpenId(null);
            }}
          />
          <div className="flex justify-center lg:hidden">
            <DetailsDialog archetype={open} />
          </div>
        </section>
      )}
    </div>
  );
}
