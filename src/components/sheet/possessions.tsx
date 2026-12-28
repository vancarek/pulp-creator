import { LabeledValue } from "@/components/labeled-value";
import { SectionHeading } from "@/components/section-heading";
import { UpgradeLink } from "@/components/sheet/upgrade-link";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { LEAD_TEXT } from "@/lib/lead-text";
import { findTalent } from "@/lib/rules/talents";
import { cn } from "@/lib/utils";

function Empty() {
  return <p className={cn(LEAD_TEXT, "text-muted-foreground")}>—</p>;
}

export function Possessions({
  character,
  upgradable = false,
}: {
  character: Character;
  /** Whether missing talents can be picked from here. */
  upgradable?: boolean;
}) {
  const missing = upgradable && character.talentIds.length < TALENT_SLOTS;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <SectionHeading band>Talenty</SectionHeading>
        <CardContent className="flex flex-col gap-3">
          {character.talentIds.length > 0 && (
            <ul className={cn(LEAD_TEXT, "flex flex-col gap-3")}>
              {character.talentIds.map((id) => {
                const talent = findTalent(id);
                return (
                  <li key={id}>
                    <strong className="pulp-label">
                      {talent?.name ?? id}
                      {character.talentChoices[id] &&
                        ` (${character.talentChoices[id]})`}
                    </strong>
                    {talent && ` — ${talent.summary}`}
                  </li>
                );
              })}
            </ul>
          )}
          {missing && (
            <UpgradeLink step={3}>
              {character.talentIds.length
                ? "Dobierz talent"
                : "Wybierz talenty"}
            </UpgradeLink>
          )}
          {!missing && character.talentIds.length === 0 && <Empty />}
        </CardContent>
      </Card>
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
        <CardContent className={cn(LEAD_TEXT, "whitespace-pre-line")}>
          {character.equipment || <Empty />}
        </CardContent>
      </Card>
      <Card>
        <SectionHeading band>Znajomi Bohaterowie</SectionHeading>
        <CardContent>
          {character.fellows.length === 0 ? (
            <Empty />
          ) : (
            <ul className={cn(LEAD_TEXT, "flex flex-col gap-1")}>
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
