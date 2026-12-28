import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";

import { AreaField } from "./fields";
import type { OptionalProps } from "./step-optional";

const FIELDS: [keyof Character["backstory"], string][] = [
  ["past", "Co robisz od 1921 roku?"],
  ["description", "Opis postaci"],
  ["ideology", "Ideologia/Przekonania"],
  ["significantPeople", "Ważne osoby"],
  ["meaningfulLocations", "Znaczące miejsca"],
  ["treasuredPossessions", "Rzeczy osobiste"],
  ["traits", "Przymioty"],
  ["injuries", "Urazy/Blizny"],
  ["phobias", "Fobie/Manie"],
  ["arcaneTomes", "Tajemne księgi, zaklęcia i artefakty"],
  ["encounters", "Spotkania z dziwnymi istotami"],
];

export function StoryCard({ value, onChange }: OptionalProps) {
  return (
    <Card id="historia" className="scroll-mt-20">
      <SectionHeading band>Historia Bohatera</SectionHeading>
      {/* Two columns, as on the sheet; what they did since the twenties first. */}
      <CardContent className="grid gap-3 md:grid-cols-2 md:[&>:first-child]:col-span-2">
        {FIELDS.map(([field, label]) => (
          <AreaField
            key={field}
            label={label}
            value={value.backstory[field]}
            onValue={(text) =>
              onChange({ backstory: { ...value.backstory, [field]: text } })
            }
          />
        ))}
      </CardContent>
    </Card>
  );
}
