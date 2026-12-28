import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import type { Character } from "@/lib/character";
import { sheetSkills } from "@/lib/sheet-skills";

export function SkillsCard({ character }: { character: Character }) {
  return (
    <Card className="[--frame:var(--navy)]">
      <SectionHeading band>Umiejętności</SectionHeading>
      <CardContent>
        <ul className="gap-x-5 sm:columns-2 lg:columns-3 xl:columns-4">
          {sheetSkills(character).map((skill) => (
            <li
              key={skill.key}
              className="flex break-inside-avoid items-center gap-2 px-2 py-1"
            >
              <span className="pulp-label min-w-0 flex-1 text-[0.95rem] leading-tight text-ink">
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
