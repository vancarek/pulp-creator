import { LabeledValue } from "@/components/labeled-value";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";

type Backstory = Character["backstory"];

// The two columns of the sheet's "Historia bohatera".
const FIELDS: [keyof Backstory, string][] = [
  ["description", "Opis postaci"],
  ["traits", "Przymioty"],
  ["ideology", "Ideologia/Przekonania"],
  ["injuries", "Urazy/Blizny"],
  ["significantPeople", "Ważne osoby"],
  ["phobias", "Fobie/Manie"],
  ["meaningfulLocations", "Znaczące miejsca"],
  ["arcaneTomes", "Tajemne księgi, zaklęcia i artefakty"],
  ["treasuredPossessions", "Rzeczy osobiste"],
  ["encounters", "Spotkania z dziwnymi istotami"],
];

export function BackstoryCard({ character }: { character: Character }) {
  return (
    <Card>
      <SectionHeading band>Historia Bohatera</SectionHeading>
      <CardContent>
        {/* Only a new hero is asked about these years. */}
        {character.backstory.past && (
          <dl className="p-2">
            <LabeledValue large label="Lata 1921–1937">
              {character.backstory.past}
            </LabeledValue>
          </dl>
        )}
        <dl className="grid gap-x-4 md:grid-cols-2">
          {FIELDS.map(([field, label]) => (
            <div
              key={field}
              className="flex flex-col p-2 max-md:even:bg-navy/10 md:[&:nth-child(4n+3)]:bg-navy/10 md:[&:nth-child(4n+4)]:bg-navy/10"
            >
              <LabeledValue large label={label}>
                {character.backstory[field]}
              </LabeledValue>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
