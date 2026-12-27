import type { ReactNode } from "react";
import { Link } from "react-router";

import { Sunburst } from "@/components/sunburst";
import { cn } from "@/lib/utils";

/** A card in the navy frame, turning to the red one when pointed at. */
export const NAVY_FRAME = "[--frame:var(--navy)] [--other:var(--pulp-red)]";
export const RED_FRAME = "[--frame:var(--pulp-red)] [--other:var(--navy)]";

// The title's outline and the button's ring come with the rays, but leave only
// once the rays are back (their fade takes 400 ms).
const AFTER_RAYS =
  "motion-safe:delay-400 motion-safe:duration-200 group-hover:delay-0 group-focus-visible:delay-0 group-active:delay-0";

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
          "relative isolate flex flex-1 items-center overflow-hidden px-3 py-4 group-hover:bg-[var(--other)] group-focus-visible:bg-[var(--other)] group-active:bg-[var(--other)] motion-safe:transition-colors motion-safe:duration-400",
          row ? "gap-3" : "flex-col gap-1.5",
        )}
      >
        {/* Centred on the medallion, wherever it sits. */}
        <Sunburst
          x={row ? 52 : "50%"}
          y={row ? "50%" : 48}
          className="fill-[color-mix(in_oklab,var(--frame)_14%,transparent)] group-hover:fill-[var(--frame)] group-focus-visible:fill-[var(--frame)] group-active:fill-[var(--frame)] motion-safe:transition-[fill] motion-safe:duration-400"
        />
        <span
          className={cn(
            "grid shrink-0 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] group-hover:border-solid group-hover:border-[var(--other)] group-focus-visible:border-solid group-focus-visible:border-[var(--other)] group-active:border-solid group-active:border-[var(--other)] motion-safe:transition-colors motion-safe:duration-400",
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
              "pulp-heading pulp-halo text-3xl leading-none text-balance text-[var(--frame)] group-hover:[--halo:var(--card)] group-focus-visible:[--halo:var(--card)] group-active:[--halo:var(--card)] motion-safe:transition-[text-shadow]",
              AFTER_RAYS,
            )}
          >
            {title}
          </h2>
          <span
            className={cn(
              "pulp-label mt-1 rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase ring-4 ring-transparent group-hover:ring-card group-focus-visible:ring-card group-active:ring-card motion-safe:transition-shadow",
              row && "rounded-xl px-3 py-1 text-sm",
              AFTER_RAYS,
            )}
          >
            {action}
          </span>
        </span>
      </span>
    </Link>
  );
}
