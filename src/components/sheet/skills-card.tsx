import type { CSSProperties } from "react";

import { SectionHeading } from "@/components/section-heading";
import { EditLink } from "@/components/sheet/edit-link";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import type { Character } from "@/lib/character";
import { rowsFor, shadedRow } from "@/lib/column-stripes";
import { sheetSkills } from "@/lib/sheet-skills";
import { cn } from "@/lib/utils";

export function SkillsCard({
  character,
  editable = false,
}: {
  character: Character;
  /** Whether it leads to the steps that change it. */
  editable?: boolean;
}) {
  const skills = sheetSkills(character);
  const rows = (columns: number) => rowsFor(skills.length, columns);
  const shaded = (index: number, columns: number) =>
    shadedRow(index, skills.length, columns);
  return (
    <Card className="[--frame:var(--navy)] print:break-before-page">
      <SectionHeading
        band
        edit={editable && <EditLink of="Umiejętności" part="skills" />}
      >
        Umiejętności
      </SectionHeading>
      <CardContent>
        <ul
          className="grid gap-x-1 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(var(--two),auto)] lg:grid-cols-3 lg:grid-rows-[repeat(var(--three),auto)] xl:grid-cols-4 xl:grid-rows-[repeat(var(--four),auto)] print:grid-cols-2 print:grid-rows-[repeat(var(--two),auto)]"
          style={
            {
              "--two": rows(2),
              "--three": rows(3),
              "--four": rows(4),
            } as CSSProperties
          }
        >
          {skills.map((skill, index) => (
            <li
              key={skill.key}
              className={cn(
                "flex items-center gap-2 px-2 py-1 print:break-inside-avoid",
                shaded(index, 1) && "bg-navy/10",
                shaded(index, 2) ? "sm:bg-navy/10" : "sm:bg-transparent",
                shaded(index, 3) ? "lg:bg-navy/10" : "lg:bg-transparent",
                shaded(index, 4) ? "xl:bg-navy/10" : "xl:bg-transparent",
              )}
            >
              <span className="pulp-label min-w-0 flex-1 text-[0.95rem] leading-tight wrap-anywhere text-ink">
                {skill.name}{" "}
                <span className="text-muted-foreground">
                  ({skill.baseLabel})
                </span>
              </span>
              <ValueBox value={skill.value} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
