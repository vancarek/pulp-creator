import { CheckCircleIcon } from "@phosphor-icons/react";

import { Sunburst } from "@/components/sunburst";
import { Button } from "@/components/ui/button";
import { posterPanel } from "@/lib/poster-panel";
import type { TalentDef } from "@/lib/rules/talents";
import { cn } from "@/lib/utils";

/** A talent on a poster, its title lettered like the start view's cards. */
export function TalentCard({
  talent,
  picked,
  full,
  onToggle,
}: {
  talent: TalentDef;
  picked: boolean;
  /** Both places are taken. */
  full: boolean;
  onToggle: () => void;
}) {
  return (
    <article className={cn(posterPanel(picked), "flex w-full flex-col")}>
      <div className="relative isolate flex flex-col items-center gap-2 overflow-hidden px-3 py-4">
        <Sunburst
          x="50%"
          y={44}
          className="fill-[color-mix(in_oklab,var(--frame)_14%,transparent)]"
        />
        <span className="grid size-14 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover font-display text-2xl font-bold text-[var(--frame)] tabular-nums">
          {talent.roll}
        </span>
        {/* Room for a name on two lines, so every head is as tall. */}
        <div className="flex min-h-18 w-full items-center justify-center">
          <h3
            className={cn(
              "pulp-heading pulp-halo text-4xl leading-none text-balance text-[var(--frame)]",
              picked && "[--halo:var(--card)]",
            )}
          >
            {talent.name}
          </h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 bg-card p-4">
        <p className="text-lg leading-snug font-medium">{talent.summary}</p>
        <Button
          variant={picked ? "default" : "accent"}
          className="mt-auto h-12 w-full text-xl"
          aria-pressed={picked}
          aria-label={`Talent ${talent.name}`}
          disabled={!picked && full}
          onClick={onToggle}
        >
          {picked ? (
            <>
              <CheckCircleIcon data-icon="inline-start" weight="fill" />
              Wybrany
            </>
          ) : (
            "Biorę!"
          )}
        </Button>
      </div>
    </article>
  );
}
