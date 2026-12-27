import { LabeledValue } from "@/components/labeled-value";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { isPulp } from "@/lib/pulp";
import { findTalent } from "@/lib/rules/talents";

function Empty() {
  return <p className="text-muted-foreground">Jeszcze nic tu nie ma.</p>;
}

export function Possessions({ character }: { character: Character }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {isPulp(character) && (
        <Card>
          <SectionHeading band>Talenty</SectionHeading>
          <CardContent>
            {character.talentIds.length === 0 ? (
              <Empty />
            ) : (
              <ul className="flex flex-col gap-2">
                {character.talentIds.map((id) => {
                  const talent = findTalent(id);
                  return (
                    <li key={id}>
                      <strong className="pulp-label">
                        {talent?.name ?? id}
                      </strong>
                      {talent && ` — ${talent.summary}`}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
      <Card className="[--frame:var(--navy)]">
        <SectionHeading band>Gotówka i Dobytek</SectionHeading>
        <CardContent>
          <dl className="flex flex-col gap-2">
            <LabeledValue label="Poziom wydatków">
              {character.spendingLevel}
            </LabeledValue>
            <LabeledValue label="Gotówka">{character.cash}</LabeledValue>
            <LabeledValue label="Dobytek">{character.assets}</LabeledValue>
          </dl>
        </CardContent>
      </Card>
      <Card className="[--frame:var(--navy)]">
        <SectionHeading band>Ekwipunek</SectionHeading>
        <CardContent className="whitespace-pre-line">
          {character.equipment || <Empty />}
        </CardContent>
      </Card>
      <Card>
        <SectionHeading band>Znajomi Bohaterowie</SectionHeading>
        <CardContent>
          {character.fellows.length === 0 ? (
            <Empty />
          ) : (
            <ul className="flex flex-col gap-1">
              {character.fellows.map((fellow) => (
                <li
                  key={`${fellow.character}-${fellow.player}`}
                  className="border-b border-navy/60 pb-1"
                >
                  {fellow.character}
                  {fellow.player && ` (${fellow.player})`}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
