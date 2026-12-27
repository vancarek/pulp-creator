import type { ReactNode } from "react";
import { Link } from "react-router";

import { Sunburst } from "@/components/sunburst";
import { cn } from "@/lib/utils";

/** A card in the navy frame, turning to the red one when pointed at. */
export const NAVY_FRAME = "[--frame:var(--navy)] [--other:var(--pulp-red)]";
export const RED_FRAME = "[--frame:var(--pulp-red)] [--other:var(--navy)]";

/**
 * A choice to tap, drawn like a poster: a sunburst behind a round medallion,
 * the title and a pill — stacked under a year band, or in a row without one,
 * the medallion to the left.
 */
export function PosterCard({
  to,
  frame,
  year,
  row = false,
  medallion,
  medallionClassName,
  title,
  action,
}: {
  to: string;
  /** `NAVY_FRAME` or `RED_FRAME`. */
  frame: string;
  year?: string;
  row?: boolean;
  medallion: ReactNode;
  medallionClassName: string;
  title: string;
  action: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "group flex w-full flex-col overflow-hidden rounded-xl border-[5px] border-[var(--frame)] bg-[color-mix(in_oklab,var(--frame)_10%,var(--card))] text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        frame,
      )}
    >
      {year && (
        <span className="bg-[var(--frame)] py-0.5 font-display text-lg font-bold tracking-[0.3em] text-chrome-foreground italic">
          {year}
        </span>
      )}
      {/* The sheet's sunburst, right up to the frame, behind the badge. */}
      <span
        className={cn(
          "relative isolate flex flex-1 items-center overflow-hidden py-4 group-hover:bg-[var(--other)] group-focus-visible:bg-[var(--other)] group-active:bg-[var(--other)]",
          // A row is tight so a long name stays on one line on a 360px phone.
          row ? "gap-2 px-2" : "flex-col gap-1.5 px-3",
        )}
      >
        {/* Centred on the medallion, wherever it sits. */}
        <Sunburst
          x={row ? 48 : "50%"}
          y={row ? "50%" : 48}
          className="fill-[color-mix(in_oklab,var(--frame)_14%,transparent)] group-hover:fill-[var(--frame)] group-focus-visible:fill-[var(--frame)] group-active:fill-[var(--frame)]"
        />
        <span
          className={cn(
            "grid shrink-0 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] group-hover:border-solid group-hover:border-[var(--other)] group-focus-visible:border-solid group-focus-visible:border-[var(--other)] group-active:border-solid group-active:border-[var(--other)]",
            medallionClassName,
          )}
        >
          {medallion}
        </span>
        <span
          className={cn(
            "flex flex-col items-center gap-1.5",
            row && "min-w-0 flex-1",
          )}
        >
          <h2
            className={cn(
              "pulp-heading pulp-halo text-3xl leading-none text-balance text-[var(--frame)] group-hover:[--halo:var(--card)] group-focus-visible:[--halo:var(--card)] group-active:[--halo:var(--card)]",
              row && "tracking-normal",
            )}
          >
            {title}
          </h2>
          <span
            className={cn(
              "pulp-label mt-1 rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase ring-4 ring-transparent group-hover:ring-card group-focus-visible:ring-card group-active:ring-card",
              row && "rounded-xl px-3 py-1 text-sm",
            )}
          >
            {action}
          </span>
        </span>
      </span>
    </Link>
  );
}
