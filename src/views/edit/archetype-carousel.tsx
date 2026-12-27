import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";

import { PosterHead } from "@/components/poster-head";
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

/** Design 2: one poster at a time, turned with a finger. */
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
      <div className="flex items-center justify-center gap-4">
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
      <ul
        ref={track}
        onScroll={(event) =>
          setAt(Math.round(event.currentTarget.scrollLeft / step()))
        }
        className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] items-start gap-2.5 overflow-x-auto px-4"
      >
        {shown.map((archetype) => (
          <li
            key={archetype.id}
            className="w-[88%] max-w-md shrink-0 snap-center"
          >
            <article className={cn(posterPanel(archetype.id === chosen))}>
              <div className="flex flex-col">
                <PosterHead
                  as="h3"
                  picked={archetype.id === chosen}
                  title={archetype.name}
                  pill={coreNames(archetype)}
                />
              </div>
              <div className="flex flex-col gap-3 bg-card p-4">
                <Description archetype={archetype} />
                <PickButton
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
    </div>
  );
}
