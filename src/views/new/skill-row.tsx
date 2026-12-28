import { ArrowCounterClockwiseIcon, TrashIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ValueBox } from "@/components/value-box";
import { cn } from "@/lib/utils";

/** A skill to put points in: fives and ones either side of its value. */
export function SkillRow({
  name,
  note,
  base,
  spent,
  left,
  className,
  onSpend,
  onRemove,
}: {
  name: string;
  /** A line under the name. */
  note?: ReactNode;
  /** The value without this step's points. */
  base: number;
  /** This step's points in it. */
  spent: number;
  /** Points still to hand out. */
  left: number;
  className?: string;
  onSpend: (points: number) => void;
  /** Takes the skill off the list; offered while it has no points. */
  onRemove?: () => void;
}) {
  const step = (by: number) => (
    <Button
      variant={by > 0 ? "accent" : "outline"}
      size="icon"
      className="size-12 text-xl lg:size-10 lg:text-base"
      aria-label={`${name}: ${by > 0 ? "dodaj" : "odejmij"} ${Math.abs(by)}`}
      disabled={by > 0 ? left <= 0 : spent === 0}
      onClick={() => onSpend(spent + by)}
    >
      {by > 0 ? `+${by}` : `−${-by}`}
    </Button>
  );
  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 px-4 py-4 lg:flex-row lg:items-center lg:gap-2 lg:px-2 lg:py-1",
        className,
      )}
    >
      <p className="flex items-center gap-2 lg:min-w-0 lg:flex-1">
        <span className="pulp-label min-w-0 flex-1 text-lg leading-tight lg:text-base">
          {name}
          {note && <span className="block text-sm">{note}</span>}
        </span>
        <span
          className={cn(
            "pulp-label w-12 shrink-0 text-right text-lg leading-tight text-pulp-red lg:w-auto",
            !spent && "invisible",
          )}
        >
          +{spent}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="flex h-2 overflow-hidden rounded-full bg-navy/20 lg:hidden"
      >
        <span className="bg-navy" style={{ width: `${base}%` }} />
        <span
          className="bg-pulp-red transition-[width]"
          style={{ width: `${spent}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-2 lg:gap-1">
        {step(-5)}
        {step(-1)}
        <ValueBox
          value={base + spent}
          size="lg"
          className="lg:h-10 lg:w-12 lg:text-xl"
        />
        {step(1)}
        {step(5)}
      </div>
      {/* Its room is kept, so the list doesn't jump. */}
      <div className="flex h-7 justify-center lg:h-10 lg:w-20 lg:shrink-0 lg:items-center">
        {spent > 0 && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`${name}: reset`}
            onClick={() => onSpend(0)}
          >
            <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
            Reset
          </Button>
        )}
        {!spent && onRemove && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`${name}: usuń`}
            onClick={onRemove}
          >
            <TrashIcon data-icon="inline-start" weight="bold" />
            Usuń
          </Button>
        )}
      </div>
    </li>
  );
}
