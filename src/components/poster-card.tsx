import { CaretRightIcon } from "@phosphor-icons/react";
import {
  Fragment,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router";

import { PosterPill } from "@/components/poster-pill";
import { Sunburst } from "@/components/sunburst";
import { cn } from "@/lib/utils";

/** A card in the navy frame, turning to the red one when pointed at. */
export const NAVY_FRAME = "[--frame:var(--navy)] [--other:var(--pulp-red)]";
export const RED_FRAME = "[--frame:var(--pulp-red)] [--other:var(--navy)]";

const RAYS =
  "fill-[color-mix(in_oklab,var(--frame)_14%,transparent)] lit:fill-[var(--frame)]";

/** How long a picked card stays lit, asking its question, before it opens. */
const PICKED_MS = 1500;

/**
 * A choice to tap, drawn like a poster: a sunburst behind a round medallion,
 * the title and a pill — stacked under a year band, or in a row without one,
 * the medallion to the left.
 */
export function PosterCard({
  to,
  frame,
  years,
  row = false,
  medallion,
  medallionClassName,
  title,
  action,
  followUp,
}: {
  to: string;
  /** `NAVY_FRAME` or `RED_FRAME`. */
  frame: string;
  /** On the band across the top: one, or from one to another. */
  years?: string[];
  row?: boolean;
  medallion: ReactNode;
  medallionClassName: string;
  title: string;
  action: string;
  /** A question the pill asks on the way, after the card is picked. */
  followUp?: string;
}) {
  const navigate = useNavigate();
  const card = useRef<HTMLAnchorElement>(null);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => void navigate(to), PICKED_MS);
    // Tapping another card in the meantime changes the choice.
    function changeMind(event: Event) {
      if (!card.current?.contains(event.target as Node)) setPicked(false);
    }
    document.addEventListener("click", changeMind);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", changeMind);
    };
  }, [picked, navigate, to]);

  function pick(event: MouseEvent) {
    // A new tab or window opens straight away.
    const elsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (elsewhere) return;
    event.preventDefault();
    setPicked(true);
  }

  return (
    <Link
      ref={card}
      to={to}
      onClick={pick}
      data-picked={picked || undefined}
      className={cn(
        "group flex w-full flex-col rounded-xl text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        frame,
      )}
    >
      {years && (
        <span className="flex items-center justify-center gap-2 rounded-t-xl bg-[var(--frame)] py-0.5 font-display text-lg font-bold text-chrome-foreground">
          {years.map((year, index) => (
            <Fragment key={year}>
              {index > 0 && (
                <>
                  <CaretRightIcon weight="bold" aria-hidden="true" />
                  <span className="sr-only">do</span>
                </>
              )}
              {/* The last digit's own spacing would push it off the middle. */}
              <span className="-mr-[0.3em] tracking-[0.3em] italic">
                {year}
              </span>
            </Fragment>
          ))}
        </span>
      )}
      {/* Framed on its own: under a year band the frame starts where the band
          ends, so no corner is rounded twice. */}
      <span
        className={cn(
          "flex flex-1 flex-col overflow-hidden border-[5px] border-[var(--frame)] bg-[color-mix(in_oklab,var(--frame)_10%,var(--card))]",
          years ? "rounded-b-xl border-t-0" : "rounded-xl",
        )}
      >
        {/* The sheet's sunburst, right up to the frame, behind the badge. */}
        <span
          className={cn(
            "relative isolate flex flex-1 items-center overflow-hidden py-4 lit:bg-[var(--other)]",
            // A row is tight so a long name stays on one line on a 360px phone.
            row
              ? "gap-2 px-2 lg:gap-4 lg:px-4 lg:py-12"
              : "flex-col gap-1.5 px-3",
          )}
        >
          {/* Centred on the medallion, wherever it sits. */}
          <Sunburst
            x={row ? 48 : "50%"}
            y={row ? "50%" : 48}
            className={cn(RAYS, row && "lg:hidden")}
          />
          {/* A computer's row has a larger medallion, so its middle is
              further in. */}
          {row && (
            <Sunburst x={88} y="50%" className={cn(RAYS, "max-lg:hidden")} />
          )}
          <span
            className={cn(
              "grid shrink-0 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] lit:border-solid lit:border-[var(--other)]",
              // The icon's body, a tint at most until now, turns to gold.
              "lit:[&_[opacity]]:fill-gold lit:[&_[opacity]]:opacity-100",
              medallionClassName,
            )}
          >
            {medallion}
          </span>
          <span
            className={cn(
              "flex flex-col items-center gap-1.5",
              row && "min-w-0 flex-1 self-center lg:gap-4",
            )}
          >
            <h2
              className={cn(
                "pulp-heading pulp-halo leading-none text-balance wrap-anywhere text-[var(--frame)] lit:[--halo:var(--card)]",
                row ? "text-3xl tracking-normal lg:text-5xl" : "text-4xl",
              )}
            >
              {title}
            </h2>
            <PosterPill
              action={action}
              followUp={followUp}
              asked={picked && !!followUp}
              className={cn(
                "px-4 py-1 text-sm",
                row &&
                  "w-45 max-w-full rounded-xl px-3 lg:w-auto lg:px-6 lg:py-2 lg:text-xl",
              )}
            />
          </span>
        </span>
      </span>
    </Link>
  );
}
