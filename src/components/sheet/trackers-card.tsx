import { CloverIcon } from "@phosphor-icons/react";

import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import type { DerivedStats } from "@/lib/rules/derived";

import { Tracker } from "./tracker";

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
      <CardContent className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-2">
        <Tracker
          label="Punkty Wytrzymałości"
          current={character.currentHp ?? derived.hp}
          max={derived.hp}
          note="(KON + BC) / 5"
        />
        <Tracker
          label="Punkty Poczytalności"
          current={character.currentSanity ?? derived.sanity}
          max={derived.maxSanity}
          note="= MOC"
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
          note="Wylosujemy na sesji"
        />
      </CardContent>
    </Card>
  );
}
