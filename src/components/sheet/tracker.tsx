import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One of the sheet's point boxes: a name, a value and where it comes from. */
export function Tracker({
  label,
  current,
  max,
  note,
  className,
}: {
  label: string;
  current: ReactNode;
  max?: number;
  /** How the value comes about. */
  note: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-sm border-2 border-ink/30 bg-card px-3 py-2",
        className,
      )}
    >
      <span className="pulp-label text-xs text-navy uppercase">{label}</span>
      {/* As tall as a line of digits, so an icon sits where a number would. */}
      <span className="flex h-9 items-baseline font-display text-3xl font-bold tabular-nums">
        {current}
        {max !== undefined && (
          <span className="text-lg text-muted-foreground">/{max}</span>
        )}
      </span>
      <span className="pulp-label mt-auto pt-1 text-sm leading-tight text-muted-foreground">
        {note}
      </span>
    </div>
  );
}
