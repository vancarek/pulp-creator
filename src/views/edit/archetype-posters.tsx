import { useState } from "react";

import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

import {
  type ArchetypeListProps,
  Description,
  DetailsDialog,
  PickButton,
} from "./archetype-details";

/** Design 3: wanted posters, a sentence each until read on. */
export function ArchetypePosters({
  shown,
  chosen,
  onSelect,
}: ArchetypeListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <ul className="flex flex-col gap-4">
      {shown.map((archetype, index) => {
        const open = archetype.id === openId;
        const teaser = /^[^.!?]*[.!?]/.exec(archetype.description)?.[0];
        return (
          <li key={archetype.id}>
            <article
              className={cn(
                "flex flex-col gap-2 border-2 border-ink bg-card px-4 py-4 text-center outline-2 -outline-offset-8 outline-ink",
                index % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]",
              )}
            >
              <p className="font-title text-base tracking-[0.3em] text-pulp-red uppercase">
                Poszukiwany
              </p>
              <h3 className="font-title text-3xl leading-tight [font-variant:small-caps]">
                {archetype.name}
              </h3>
              <p className="pulp-label border-y-2 border-ink tracking-wider uppercase">
                {coreNames(archetype)}
              </p>
              {open ? (
                <Description archetype={archetype} />
              ) : (
                <p className="text-lg leading-snug font-medium">{teaser}</p>
              )}
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${archetype.name}: ${open ? "zwiń" : "czytaj dalej"}`}
                onClick={() => setOpenId(open ? null : archetype.id)}
                className="pulp-label min-h-9 self-center text-navy underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {open ? "Zwiń" : "Czytaj dalej"}
              </button>
              <PickButton
                archetype={archetype}
                selected={archetype.id === chosen}
                onSelect={() => onSelect(archetype)}
              />
              {open && (
                <div className="flex justify-center lg:hidden">
                  <DetailsDialog archetype={archetype} />
                </div>
              )}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
