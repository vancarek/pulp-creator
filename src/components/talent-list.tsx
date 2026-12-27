import type { ReactNode } from "react";

import { PosterHead } from "@/components/poster-head";
import { posterPanel } from "@/lib/poster-panel";
import {
  TALENT_CATEGORIES,
  type TalentDef,
  TALENTS,
} from "@/lib/rules/talents";
import { cn } from "@/lib/utils";

/** Every talent, table by table. */
export function TalentList({
  action,
}: {
  /** What goes next to each talent, e.g. the editor's choose button. */
  action?: (talent: TalentDef) => ReactNode;
}) {
  return (
    <>
      {TALENT_CATEGORIES.map((category) => (
        <section
          key={category.id}
          className={cn(posterPanel(false), "text-left")}
        >
          <div className="flex flex-col text-center">
            <PosterHead
              as="h2"
              picked={false}
              title={`Talenty ${category.label.toLowerCase()}`}
              pill={`Tabela ${category.table}, rzut 1K10`}
            />
          </div>
          <ul className="divide-y-2 divide-navy/20 bg-card px-3">
            {TALENTS.filter((t) => t.category === category.id).map((t) => (
              <li key={t.id} className="flex flex-col gap-2 py-3">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border-4 border-double border-navy font-display text-lg font-bold text-navy tabular-nums">
                    {t.roll}
                  </span>
                  <span className="pulp-label min-w-0 text-xl leading-tight">
                    {t.name}
                  </span>
                </span>
                <span className="text-lg leading-snug font-medium">
                  {t.summary}
                </span>
                {action?.(t)}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
