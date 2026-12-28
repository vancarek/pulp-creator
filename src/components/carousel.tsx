import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { type ReactNode, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** One card at a time, turned with a finger or the arrows under it. */
export function Carousel<Item extends { id: string }>({
  items,
  render,
  previousLabel,
  nextLabel,
  itemClassName,
}: {
  items: Item[];
  render: (item: Item) => ReactNode;
  previousLabel: string;
  nextLabel: string;
  itemClassName?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const current = Math.min(at, items.length - 1);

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
        className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:px-0"
      >
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex w-[88%] max-w-md shrink-0 snap-center",
              itemClassName,
            )}
          >
            {render(item)}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-center gap-4 py-4">
        <Button
          variant="outline"
          size="icon"
          aria-label={previousLabel}
          disabled={current === 0}
          onClick={() => turn(-1)}
        >
          <CaretLeftIcon weight="bold" />
        </Button>
        <span className="pulp-label text-lg text-navy">
          {current + 1} z {items.length}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label={nextLabel}
          disabled={current === items.length - 1}
          onClick={() => turn(1)}
        >
          <CaretRightIcon weight="bold" />
        </Button>
      </div>
    </div>
  );
}
