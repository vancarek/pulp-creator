import { SectionHeading } from "@/components/section-heading";
import { EditLink } from "@/components/sheet/edit-link";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import type { Character } from "@/lib/character";
import { CHARACTERISTICS } from "@/lib/rules/characteristics";
import type { DerivedStats } from "@/lib/rules/derived";
import { cn } from "@/lib/utils";

const stat = "flex items-center gap-2 lg:justify-between";
const statLabel = "pulp-heading w-16 shrink-0 text-3xl leading-none font-bold";

export function CharacteristicsCard({
  character,
  derived,
  editable = false,
}: {
  character: Character;
  derived: DerivedStats;
  /** Whether it leads to the steps that change it. */
  editable?: boolean;
}) {
  return (
    <Card>
      <SectionHeading
        band
        edit={editable && <EditLink of="Cechy" part="characteristics" />}
      >
        Cechy
      </SectionHeading>
      {/* Three columns reach both edges; on a computer the names are spelled
          out, as in the creator. */}
      <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-[repeat(3,auto)] md:justify-between lg:grid-cols-3 lg:gap-x-4 xl:gap-x-6">
        {CHARACTERISTICS.map(({ key, name }) => {
          const core = character.coreCharacteristic === key;
          return (
            <div key={key} className={stat}>
              <span className="flex flex-col">
                <abbr title={name} className={cn(statLabel, "no-underline")}>
                  {key}
                </abbr>
                <span
                  aria-hidden="true"
                  className="pulp-label mt-0.5 ml-1.5 hidden text-sm leading-tight text-muted-foreground lg:block print:hidden"
                >
                  {name}
                </span>
              </span>
              <ValueBox
                value={character.characteristics[key]}
                size="lg"
                // As the editor shows the picked one.
                className={cn(core && "border-4 border-navy bg-navy text-card")}
              />
            </div>
          );
        })}
        <div className={stat}>
          <span className={statLabel}>Ruch</span>
          <span className="grid h-14 w-16 place-items-center rounded-2xl border-2 border-[var(--frame)] bg-card font-display text-3xl font-bold">
            {derived.move}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
