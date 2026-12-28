import {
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
 * the title and a pill beside it, under a year band where the year matters.
 */
export function PosterCard({
  to,
  frame,
  year,
  medallion,
  title,
  action,
  followUp,
}: {
  to: string;
  /** `NAVY_FRAME` or `RED_FRAME`. */
  frame: string;
  year?: string;
  medallion: ReactNode;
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
      {year && (
        <span className="rounded-t-xl bg-[var(--frame)] py-0.5 font-display text-lg font-bold tracking-[0.3em] text-chrome-foreground italic">
          {year}
        </span>
      )}
      {/* Framed on its own: under a year band the frame starts where the band
          ends, so no corner is rounded twice. */}
      <span
        className={cn(
          "flex flex-1 flex-col overflow-hidden border-[5px] border-[var(--frame)] bg-[color-mix(in_oklab,var(--frame)_10%,var(--card))]",
          year ? "rounded-b-xl border-t-0" : "rounded-xl",
        )}
      >
        {/* The sheet's sunburst, right up to the frame, behind the badge.
            Tight, so a long name stays on one line on a 360px phone. */}
        <span className="relative isolate flex flex-1 items-center gap-2 overflow-hidden px-2 py-4 lg:gap-4 lg:px-4 lg:py-12 lit:bg-[var(--other)]">
          {/* Centred on the medallion, which is larger on a computer. */}
          <Sunburst x={48} y="50%" className={cn(RAYS, "lg:hidden")} />
          <Sunburst x={88} y="50%" className={cn(RAYS, "max-lg:hidden")} />
          <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] lg:size-36 lit:border-solid lit:border-[var(--other)] [&_svg]:size-11 lg:[&_svg]:size-20">
            {medallion}
          </span>
          <span className="flex min-w-0 flex-1 flex-col items-center gap-1.5 self-center lg:gap-4">
            <h2 className="pulp-heading pulp-halo text-3xl leading-none tracking-normal text-balance text-[var(--frame)] lg:text-5xl lit:[--halo:var(--card)]">
              {title}
            </h2>
            <PosterPill
              action={action}
              followUp={followUp}
              asked={picked && !!followUp}
              className="w-45 max-w-full rounded-xl px-3 py-1 text-sm lg:w-auto lg:px-6 lg:py-2 lg:text-xl"
            />
          </span>
        </span>
      </span>
    </Link>
  );
}
