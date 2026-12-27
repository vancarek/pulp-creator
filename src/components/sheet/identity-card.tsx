import { LabeledValue } from "@/components/labeled-value";
import { PortraitUpload } from "@/components/sheet/portrait-upload";
import { Card } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { isPulp } from "@/lib/pulp";
import { findArchetype } from "@/lib/rules/archetypes";

export function IdentityCard({
  character,
  onPortraitChange,
}: {
  character: Character;
  onPortraitChange?: (portrait: string | null) => Promise<void>;
}) {
  const archetype = findArchetype(character.archetypeId);
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="bg-chrome py-1 text-center font-display text-xl font-bold tracking-[0.3em] text-chrome-foreground italic [text-shadow:var(--print-shadow)]">
        {isPulp(character) ? 1937 : 1920}
      </div>
      <div className="flex flex-col gap-4 p-4 sm:flex-row">
        <PortraitUpload character={character} onChange={onPortraitChange} />
        <div className="min-w-0 flex-1">
          <h1 className="pulp-heading mb-3 text-4xl leading-tight sm:text-5xl">
            {character.name}
          </h1>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            <LabeledValue label="Profesja">{character.occupation}</LabeledValue>
            <LabeledValue label="Wiek">{character.age}</LabeledValue>
            <LabeledValue label="Płeć">{character.sex}</LabeledValue>
            {isPulp(character) && (
              <LabeledValue label="Archetyp">{archetype?.name}</LabeledValue>
            )}
            <LabeledValue label="Miejsce zamieszkania">
              {character.residence}
            </LabeledValue>
            <LabeledValue label="Miejsce urodzenia">
              {character.birthplace}
            </LabeledValue>
          </dl>
        </div>
      </div>
    </Card>
  );
}
