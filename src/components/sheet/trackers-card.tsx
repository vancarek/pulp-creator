import { DiceSixIcon } from "@phosphor-icons/react";

import { SectionHeading } from "@/components/section-heading";
import { EditLink } from "@/components/sheet/edit-link";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import type { DerivedStats } from "@/lib/rules/derived";

import { Tracker } from "./tracker";

export function TrackersCard({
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
        edit={editable && <EditLink of="Punkty" part="characteristics" />}
      >
        Punkty
      </SectionHeading>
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
          note="= MOC (max to 99 - Mity Cthulhu)"
        />
        <Tracker
          label="Punkty Magii"
          current={character.currentMp ?? derived.mp}
          max={derived.mp}
          note="MOC / 5"
        />
        <Tracker
          label="Szczęście"
          // Rolled at the table: until then, how.
          current={character.currentLuck ?? (character.luck || <LuckRoll />)}
          note="Wylosujemy na sesji"
        />
      </CardContent>
    </Card>
  );
}

/** (2K6 + 6) × 5, with a die for the "K6". */
function LuckRoll() {
  return (
    <span
      role="img"
      aria-label="(2K6 + 6) × 5"
      className="inline-flex items-center self-center text-2xl whitespace-nowrap max-[380px]:text-xl"
    >
      (2
      <DiceSixIcon weight="fill" className="mx-1 size-7 text-navy" />+ 6) × 5
    </span>
  );
}
