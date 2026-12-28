import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import type { Character } from "@/lib/character";
import { CHARACTERISTICS } from "@/lib/rules/characteristics";
import type { DerivedStats } from "@/lib/rules/derived";
import { cn } from "@/lib/utils";

const statLabel = "pulp-heading w-16 shrink-0 text-3xl font-bold";

export function CharacteristicsCard({
  character,
  derived,
}: {
  character: Character;
  derived: DerivedStats;
}) {
  return (
    <Card>
      <SectionHeading band>Cechy</SectionHeading>
      <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3">
        {CHARACTERISTICS.map(({ key, name }) => {
          const core = character.coreCharacteristic === key;
          return (
            <div key={key} className="flex items-start gap-2">
              <abbr
                title={name}
                className={cn(statLabel, "leading-[3.5rem] no-underline")}
              >
                {key}
              </abbr>
              {/* The tag sits under the box: beside it there's no room on a phone. */}
              <div className="flex flex-col items-center gap-1">
                <ValueBox
                  value={character.characteristics[key]}
                  size="lg"
                  // As the editor shows the picked one.
                  className={cn(
                    core && "border-4 border-navy bg-navy text-card",
                  )}
                />
                {core && (
                  <span className="pulp-label text-xs leading-none text-navy uppercase">
                    główna
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {/* Level with its neighbours, however tall the row is with a tag. */}
        <div className="flex items-start gap-2">
          <span className={cn(statLabel, "leading-[3.5rem]")}>Ruch</span>
          <span className="grid h-14 w-16 place-items-center rounded-2xl border-2 border-[var(--frame)] bg-card font-display text-3xl font-bold">
            {derived.move}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
