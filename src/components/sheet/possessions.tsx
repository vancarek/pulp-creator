import { LabeledValue } from "@/components/labeled-value";
import { SectionHeading } from "@/components/section-heading";
import { EditLink } from "@/components/sheet/edit-link";
import { UpgradeLink } from "@/components/sheet/upgrade-link";
import { Card, CardContent } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { findTalent } from "@/lib/rules/talents";

function Empty() {
  return <p className="text-2xl font-bold">—</p>;
}

export function Possessions({
  character,
  editable = false,
}: {
  character: Character;
  /** Whether it leads to the steps that change it. */
  editable?: boolean;
}) {
  const missing = editable && character.talentIds.length < TALENT_SLOTS;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <SectionHeading
          band
          edit={editable && <EditLink of="Talenty" part="talents" />}
        >
          Talenty
        </SectionHeading>
        <CardContent className="flex flex-col gap-3">
          {character.talentIds.length > 0 && (
            <dl className="flex flex-col gap-2">
              {character.talentIds.map((id) => {
                const talent = findTalent(id);
                const choice = character.talentChoices[id];
                const name = talent?.name ?? id;
                return (
                  <LabeledValue
                    key={id}
                    large
                    label={choice ? `${name} (${choice})` : name}
                  >
                    {talent?.summary}
                  </LabeledValue>
                );
              })}
            </dl>
          )}
          {missing && (
            <UpgradeLink part="talents">
              {character.talentIds.length
                ? "Dobierz talent"
                : "Wybierz talenty"}
            </UpgradeLink>
          )}
          {!missing && character.talentIds.length === 0 && <Empty />}
        </CardContent>
      </Card>
      <Card className="[--frame:var(--navy)]">
        <SectionHeading
          band
          edit={
            editable && (
              <EditLink of="Gotówka i Dobytek" part="optional" card="dobytek" />
            )
          }
        >
          Gotówka i Dobytek
        </SectionHeading>
        <CardContent>
          <dl className="flex flex-col gap-2">
            <LabeledValue large label="Poziom wydatków">
              {character.spendingLevel}
            </LabeledValue>
            <LabeledValue large label="Gotówka">
              {character.cash}
            </LabeledValue>
            <LabeledValue large label="Dobytek">
              {character.assets}
            </LabeledValue>
          </dl>
        </CardContent>
      </Card>
      <Card className="[--frame:var(--navy)]">
        <SectionHeading
          band
          edit={
            editable && (
              <EditLink of="Ekwipunek" part="optional" card="ekwipunek" />
            )
          }
        >
          Ekwipunek
        </SectionHeading>
        <CardContent className="text-2xl font-bold wrap-anywhere whitespace-pre-line">
          {character.equipment || <Empty />}
        </CardContent>
      </Card>
      <Card>
        <SectionHeading band>Znajomi Bohaterowie</SectionHeading>
        <CardContent>
          {character.fellows.length === 0 ? (
            <Empty />
          ) : (
            <ul className="flex flex-col gap-1 text-2xl font-bold">
              {character.fellows.map((fellow) => (
                <li
                  key={`${fellow.character}-${fellow.player}`}
                  className="border-b border-navy/60 pb-1 wrap-anywhere"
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
