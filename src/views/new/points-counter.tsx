/** The pot, in sight however far down the list one is. */
export function PointsCounter({
  left,
  of,
  formula,
}: {
  left: number;
  of: number;
  /** How the points come about: "WYK×4". */
  formula: string;
}) {
  return (
    <section
      aria-label="Pozostało"
      aria-live="polite"
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-[5] full-bleed flex flex-col gap-2 bg-navy py-3 text-chrome-foreground"
    >
      <p className="flex items-center justify-between gap-8">
        <span className="pulp-halo font-display text-4xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          Pozostało
        </span>
        <span className="font-display text-5xl leading-none font-bold tabular-nums">
          {left}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="h-2 overflow-hidden rounded-full bg-chrome-foreground/25 lg:h-4"
      >
        <div
          className="h-full bg-pulp-red transition-[width]"
          style={{ width: `${Math.max(0, (left / (of || 1)) * 100)}%` }}
        />
      </div>
      <p className="pulp-label flex justify-between gap-3 font-semibold">
        <span>
          rozdane {of - left} z {of}
        </span>
        <span>{formula}</span>
      </p>
    </section>
  );
}
