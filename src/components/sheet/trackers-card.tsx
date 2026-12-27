import { CloverIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { isPulp } from "@/lib/pulp";
import type { DerivedStats } from "@/lib/rules/derived";

function Tracker({
  label,
  current,
  max,
  note,
}: {
  label: string;
  current: ReactNode;
  max?: number;
  /** How the value comes about. */
  note: string;
}) {
  return (
    <div className="flex flex-col rounded-sm border-2 border-ink/30 bg-card px-3 py-2">
      <span className="pulp-label text-xs text-navy uppercase">{label}</span>
      {/* As tall as a line of digits, so an icon sits where a number would. */}
      <span className="flex h-9 items-baseline font-display text-3xl font-bold tabular-nums">
        {current}
        {max !== undefined && (
          <span className="text-lg text-muted-foreground">/{max}</span>
        )}
      </span>
      <span className="pulp-label mt-auto pt-1 text-sm leading-tight text-muted-foreground">
        {note}
      </span>
    </div>
  );
}

export function TrackersCard({
  character,
  derived,
}: {
  character: Character;
  derived: DerivedStats;
}) {
  return (
    <Card>
      <SectionHeading band>Punkty</SectionHeading>
      <CardContent className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Tracker
          label="Punkty Wytrzymałości"
          current={character.currentHp ?? derived.hp}
          max={derived.hp}
          note={`(KON + BC) / ${isPulp(character) ? 5 : 10}`}
        />
        <Tracker
          label="Punkty Poczytalności"
          current={character.currentSanity ?? derived.sanity}
          max={derived.maxSanity}
          note="Na start tyle co MOC"
        />
        <Tracker
          label="Punkty Magii"
          current={character.currentMp ?? derived.mp}
          max={derived.mp}
          note="MOC / 5"
        />
        <Tracker
          label="Szczęście"
          // Rolled at the table: an empty box until then.
          current={
            character.currentLuck ??
            (character.luck || (
              <CloverIcon
                weight="duotone"
                role="img"
                aria-label="jeszcze nie wylosowane"
                className="size-7 self-center text-clover"
              />
            ))
          }
          note="Losujemy na sesji"
        />
      </CardContent>
    </Card>
  );
}
