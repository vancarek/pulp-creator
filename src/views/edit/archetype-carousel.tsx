import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { posterPanel } from "@/lib/poster-panel";
import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

import {
  type ArchetypeListProps,
  Description,
  DetailsDialog,
  PickButton,
} from "./archetype-details";

/** One poster at a time, turned with a finger or the arrows under it. */
export function ArchetypeCarousel({
  shown,
  chosen,
  onSelect,
}: ArchetypeListProps) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const current = Math.min(at, shown.length - 1);

  const step = () => (track.current?.firstElementChild?.clientWidth ?? 1) + 10;

  function turn(by: number) {
    track.current?.scrollBy({ left: by * step(), behavior: "smooth" });
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <ul
        ref={track}
        onScroll={(event) =>
          setAt(Math.round(event.currentTarget.scrollLeft / step()))
        }
        className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-2.5 overflow-x-auto px-4"
      >
        {shown.map((archetype) => (
          <li
            key={archetype.id}
            className="flex w-[88%] max-w-md shrink-0 snap-center"
          >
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
                  "flex flex-col gap-3 p-4 text-navy",
                  archetype.id === chosen
                    ? "bg-pulp-red"
                    : "bg-[color-mix(in_oklab,var(--frame)_22%,var(--card))]",
                )}
              >
                {/* Room for a name on two lines, so every head is as tall. */}
                <div className="flex min-h-18 w-full items-center">
                  <h3
                    className={cn(
                      "pulp-halo relative w-fit font-display text-4xl leading-none font-black text-balance uppercase italic",
                      // Picked, the title moves to one edge and the tag to the
                      // other.
                      "transition-[left,translate] duration-500 motion-reduce:transition-none",
                      archetype.id === chosen
                        ? "left-0 [--halo:var(--card)]"
                        : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    {archetype.name}
                  </h3>
                </div>
                <p
                  className={cn(
                    "pulp-label relative w-fit rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase transition-[left,translate] duration-500 motion-reduce:transition-none",
                    archetype.id === chosen
                      ? "left-full -translate-x-full ring-4 ring-card"
                      : "left-1/2 -translate-x-1/2",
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
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-center gap-4 py-4">
        <Button
          variant="outline"
          size="icon"
          aria-label="Poprzedni archetyp"
          disabled={current === 0}
          onClick={() => turn(-1)}
        >
          <CaretLeftIcon weight="bold" />
        </Button>
        <span className="pulp-label text-lg text-navy">
          {current + 1} z {shown.length}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label="Następny archetyp"
          disabled={current === shown.length - 1}
          onClick={() => turn(1)}
        >
          <CaretRightIcon weight="bold" />
        </Button>
      </div>
    </div>
  );
}
