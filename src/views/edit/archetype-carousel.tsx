import { Carousel } from "@/components/carousel";
import { posterPanel } from "@/lib/poster-panel";
import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

import {
  type ArchetypeListProps,
  Description,
  DetailsDialog,
  PickButton,
} from "./archetype-details";

/** The archetypes' posters, one at a time. */
export function ArchetypeCarousel({
  shown,
  chosen,
  onSelect,
}: ArchetypeListProps) {
  return (
    <Carousel
      items={shown}
      previousLabel="Poprzedni archetyp"
      nextLabel="Następny archetyp"
      render={(archetype) => (
        <article
          className={cn(
            posterPanel(archetype.id === chosen),
            // One size for all of them, whatever the filter leaves.
            "flex min-h-[34rem] w-full flex-col bg-card sm:min-h-[27rem]",
          )}
        >
          {/* Solid, in the shade of the posters' darker rays; the picked
                  one in full red, its title and tag edged in cream. The title stays
                  navy either way. */}
          <div
            className={cn(
              "flex flex-col items-center gap-3 p-4 text-navy",
              archetype.id === chosen
                ? "bg-pulp-red"
                : "bg-[color-mix(in_oklab,var(--frame)_22%,var(--card))]",
            )}
          >
            {/* Room for a name on two lines, so every head is as tall. */}
            <div className="flex min-h-18 w-full items-center">
              <h3
                className={cn(
                  "pulp-halo w-full font-display text-4xl leading-none font-black text-balance uppercase italic",
                  archetype.id === chosen && "[--halo:var(--card)]",
                )}
              >
                {archetype.name}
              </h3>
            </div>
            <p
              className={cn(
                "pulp-label rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase",
                archetype.id === chosen && "ring-4 ring-card",
              )}
            >
              {coreNames(archetype)}
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <Description archetype={archetype} />
            <PickButton
              className="mt-auto"
              archetype={archetype}
              selected={archetype.id === chosen}
              onSelect={() => onSelect(archetype)}
            />
            <div className="flex justify-center lg:hidden">
              <DetailsDialog archetype={archetype} />
            </div>
          </div>
        </article>
      )}
    />
  );
}
