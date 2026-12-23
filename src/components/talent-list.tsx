import type { ReactNode } from "react";

import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import {
  TALENT_CATEGORIES,
  type TalentDef,
  TALENTS,
} from "@/lib/rules/talents";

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
        <section key={category.id} className="flex flex-col gap-3">
          <SectionHeading>
            {`Talenty ${category.label.toLowerCase()}`}
          </SectionHeading>
          <p className="text-center text-sm text-muted-foreground">
            Tabela {category.table}, rzut 1K10
          </p>
          <Card>
            <CardContent>
              <ul className="divide-y divide-navy/20">
                {TALENTS.filter((t) => t.category === category.id).map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-2">
                    <span className="w-7 shrink-0 text-right font-display text-xl font-bold text-pulp-red tabular-nums">
                      {t.roll}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="pulp-label block text-lg">{t.name}</span>
                      <span className="text-sm">{t.summary}</span>
                    </span>
                    {action?.(t)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      ))}
    </>
  );
}
