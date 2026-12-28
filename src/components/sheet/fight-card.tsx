import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { DerivedStats } from "@/lib/rules/derived";
import { cn } from "@/lib/utils";

import { CombatStat } from "./combat-stat";

/** The sheet's "Walka" box: what the characteristics give, and one more. */
export function FightCard({
  derived,
  last,
  narrow = false,
}: {
  derived: DerivedStats;
  /** What stands beside Krzepa. */
  last: { label: string; value: number };
  /** One under another on a computer, beside the weapons. */
  narrow?: boolean;
}) {
  return (
    <Card className={cn(narrow && "lg:w-52")}>
      <SectionHeading band>Walka</SectionHeading>
      <CardContent
        className={cn(
          "grid grid-cols-2 items-stretch gap-2",
          narrow && "lg:grid-cols-1",
        )}
      >
        {/* The long name has a row to itself. */}
        <div className={cn("col-span-2", narrow && "lg:col-span-1")}>
          <CombatStat label="Modyfikator Obrażeń" value={derived.damageBonus} />
        </div>
        <CombatStat label="Krzepa" value={String(derived.build)} />
        <CombatStat label={last.label} value={String(last.value)} />
      </CardContent>
    </Card>
  );
}
