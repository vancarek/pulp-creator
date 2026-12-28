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
      className="flex scroll-mb-28 flex-col gap-2 rounded-xl bg-navy px-4 py-3 text-chrome-foreground"
    >
      {/* A name too long to share its line sends the value under it. */}
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="pulp-halo font-display text-5xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          {name}
        </span>
        <span className="ml-auto font-display text-5xl leading-none font-bold tabular-nums">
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
      <p className="pulp-label flex justify-between gap-3">
        <span>na karcie {was}</span>
        <span>{added ? `+${added} z Pulp` : "bez zmian"}</span>
      </p>
    </section>
  );
}
