import type { ReactNode } from "react";

/** One of the sheet's point boxes: a name, a value and where it comes from. */
export function Tracker({
  label,
  current,
  max,
  note,
}: {
  label: string;
  current: ReactNode;
  max?: number;
  /** How the value comes about. */
  note: string;
}) {
  return (
    <div className="flex flex-col rounded-sm border-2 border-ink/30 bg-card px-3 py-2 max-sm:px-2">
      <span className="pulp-label text-sm text-navy uppercase max-[380px]:text-xs lg:text-base">
        {label}
      </span>
      {/* As tall as a line of digits, so an icon sits where a number would. */}
      <span className="flex h-10 items-baseline font-display text-4xl font-bold tabular-nums">
        {current}
        {max !== undefined && (
          <span className="text-xl text-muted-foreground">/{max}</span>
        )}
      </span>
      <span className="pulp-label mt-auto pt-1 text-sm leading-tight text-muted-foreground">
        {note}
      </span>
    </div>
  );
}
