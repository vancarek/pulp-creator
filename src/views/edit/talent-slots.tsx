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
        <span className="pulp-halo font-display text-5xl leading-none font-bold text-pulp-red tabular-nums [--halo:var(--card)]">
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
                className="pulp-label grid min-h-11 place-items-center rounded-lg border-2 border-dashed border-chrome-foreground/50 text-chrome-foreground/70"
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
              className="pulp-label flex min-h-11 items-center justify-center gap-2 rounded-lg bg-pulp-red px-2 py-1 leading-tight outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              {name}
              <XIcon aria-hidden weight="bold" className="shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
