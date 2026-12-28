import { XIcon } from "@phosphor-icons/react";

import { TALENT_SLOTS } from "@/lib/character-editor";
import { findTalent } from "@/lib/rules/talents";

/** What is picked so far, always in sight: a place for each talent. */
export function TalentSlots({
  chosen,
  onRemove,
}: {
  chosen: string[];
  onRemove: (id: string) => void;
}) {
  return (
    <section
      aria-label="Wybrane talenty"
      aria-live="polite"
      // Edge to edge like the points' counter.
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-[5] full-bleed flex flex-col gap-2 bg-navy py-3 text-chrome-foreground"
    >
      <p className="flex items-center justify-between gap-8">
        <span className="pulp-halo font-display text-4xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
          Talenty
        </span>
        <span className="font-display text-5xl leading-none font-bold tabular-nums">
          {chosen.length}/{TALENT_SLOTS}
        </span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: TALENT_SLOTS }, (_, index) => {
          const id = chosen[index];
          if (!id) {
            return (
              <span
                key={index}
                className="pulp-label grid min-h-20 place-items-center rounded-lg border-2 border-dashed border-chrome-foreground/50 text-chrome-foreground/70 lg:min-h-12"
              >
                wolne miejsce
              </span>
            );
          }
          const name = findTalent(id)?.name ?? id;
          return (
            <button
              key={id}
              type="button"
              aria-label={`Usuń talent ${name}`}
              onClick={() => onRemove(id)}
              className="pulp-label flex min-h-20 items-stretch overflow-hidden rounded-lg bg-pulp-red text-lg leading-tight font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-xl lg:min-h-12"
            >
              {/* Two parts: what is picked, and the way to drop it. */}
              <span className="grid min-w-0 flex-1 place-items-center px-1.5 py-1 sm:px-2">
                {name}
              </span>
              <span className="grid w-9 shrink-0 place-items-center border-l-2 border-chrome-foreground sm:w-11">
                <XIcon aria-hidden weight="bold" className="size-6" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
