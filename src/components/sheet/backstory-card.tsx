import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { LEAD_TEXT } from "@/lib/lead-text";
import { cn } from "@/lib/utils";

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
          <div className="border-b border-navy/60 p-2">
            <p className="pulp-label text-center text-sm text-navy">
              Lata 1921–1937
            </p>
            <p className={cn(LEAD_TEXT, "whitespace-pre-line")}>
              {character.backstory.past}
            </p>
          </div>
        )}
        <dl className="grid gap-x-4 md:grid-cols-2">
          {FIELDS.map(([field, label]) => (
            <div
              key={field}
              className="border-b border-navy/60 p-2 max-md:even:bg-navy/10 md:[&:nth-child(4n+3)]:bg-navy/10 md:[&:nth-child(4n+4)]:bg-navy/10"
            >
              <dt className="pulp-label text-center text-sm text-navy">
                {label}
              </dt>
              <dd className={cn(LEAD_TEXT, "min-h-6 whitespace-pre-line")}>
                {character.backstory[field] || (
                  <span className="text-muted-foreground">—</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
