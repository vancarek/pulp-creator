import { ARCHETYPE_POINTS } from "@/lib/conversion";
import { cn } from "@/lib/utils";

/**
 * The points still to spend, dressed like the core characteristic's result: a
 * pip each, red like the buttons that spend it, faded once spent.
 */
export function PointsLeft({ left }: { left: number }) {
  return (
    <section
      aria-label="Pozostało"
      aria-live="polite"
      // Edge to edge like the stepper above it, its content in the same column.
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-[5] full-bleed flex flex-col gap-2 bg-navy py-3 text-chrome-foreground"
    >
      <p className="flex items-center justify-between gap-8">
        <span className="pulp-halo font-display text-4xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          Pozostało
        </span>
        <span className="pulp-halo font-display text-5xl leading-none font-bold text-pulp-red tabular-nums [--halo:var(--card)]">
          {left}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="grid grid-cols-25 gap-[3px] md:grid-cols-50"
      >
        {Array.from({ length: ARCHETYPE_POINTS }, (_, index) => (
          <span
            key={index}
            // One after another, so the row fills like the core's bar.
            style={{ animationDelay: `${index * 7}ms` }}
            className={cn(
              "pulp-pop h-1.5 rounded-[2px] transition-colors",
              index < left ? "bg-pulp-red" : "bg-chrome-foreground/25",
            )}
          />
        ))}
      </div>
      <p className="pulp-label flex justify-between gap-3 font-semibold">
        <span>rozdane {ARCHETYPE_POINTS - left}</span>
        <span>ze {ARCHETYPE_POINTS}</span>
      </p>
    </section>
  );
}
