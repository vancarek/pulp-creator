import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

import { PULP_CORE_VALUE } from "@/lib/conversion";

/**
 * The core characteristic and what Pulp adds to it: the bar fills with the
 * sheet's value first, then with the rest of the way.
 */
export function CoreResult({
  name,
  was,
  reveal,
}: {
  name: string;
  was: number;
  /** Just picked, so scrolled to if it opened out of sight. */
  reveal: boolean;
}) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!reveal) return;
    section.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [reveal]);
  const value = Math.max(was, PULP_CORE_VALUE);
  const added = value - was;
  return (
    <section
      ref={section}
      aria-label="Twoja cecha główna"
      aria-live="polite"
      className="@container flex scroll-mb-28 flex-col gap-2 rounded-xl bg-navy px-4 py-3 text-chrome-foreground"
    >
      {/* The name shrinks with the card, so that even the longest keeps twice
          the card's padding clear of the value. */}
      <p className="flex items-start justify-between gap-8">
        <span className="pulp-halo font-display text-[length:min(3rem,calc((100cqw_-_5.25rem)/6.1))] leading-none font-black whitespace-nowrap text-navy uppercase italic [--halo:var(--card)] lg:text-3xl">
          {name}
        </span>
        <span className="font-display text-5xl leading-none font-bold tabular-nums">
          {value}
        </span>
      </p>
      {/* On a scale of a hundred, as the sheet's values are. */}
      <div
        aria-hidden="true"
        className="flex h-4 overflow-hidden rounded-full bg-chrome-foreground/20"
      >
        <span className="pulp-grow bg-card" style={{ width: `${was}%` }} />
        <span
          className="pulp-grow bg-pulp-red [animation-delay:700ms]"
          style={{ width: `${added}%` }}
        />
      </div>
      <p className="pulp-label flex items-center justify-between gap-3 font-semibold">
        <span>na karcie {was}</span>
        <span
          className={cn(
            added &&
              "rounded-full bg-pulp-red px-3 py-0.5 text-xl font-bold text-accent-foreground",
          )}
        >
          {added ? `+${added} dla Bohatera` : "bez zmian"}
        </span>
      </p>
    </section>
  );
}
