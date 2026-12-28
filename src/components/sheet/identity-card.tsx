import { LabeledValue } from "@/components/labeled-value";
import { EditLink } from "@/components/sheet/edit-link";
import { PortraitUpload } from "@/components/sheet/portrait-upload";
import { UpgradeLink } from "@/components/sheet/upgrade-link";
import { Sunburst } from "@/components/sunburst";
import { Card } from "@/components/ui/card";
import type { Character } from "@/lib/character";
import { findArchetype } from "@/lib/rules/archetypes";
import { cn } from "@/lib/utils";

/** Whether a part of the name would break mid-word at the usual size. */
const hasLongWord = (name: string) =>
  name.split(/[\s-]+/).some((word) => word.length > 15);

export function IdentityCard({
  character,
  onPortraitChange,
  editable = false,
  baseEditable = false,
}: {
  character: Character;
  onPortraitChange?: (portrait: string | null) => Promise<void>;
  /** Whether the archetype leads to the step that changes it. */
  editable?: boolean;
  /** Whether the rest, copied for a veteran, does too. */
  baseEditable?: boolean;
}) {
  const archetype = findArchetype(character.archetypeId);
  const calling = [character.occupation, archetype?.name]
    .filter(Boolean)
    .join(" / ");
  return (
    <Card className="gap-0 overflow-hidden py-0 lg:absolute lg:inset-0">
      <div className="relative bg-chrome py-1 text-center font-display text-xl font-bold tracking-[0.3em] text-chrome-foreground italic [text-shadow:var(--print-shadow)]">
        1937
        {baseEditable && (
          <EditLink
            of="Metryka"
            part="identity"
            className="size-8 text-chrome-foreground hover:bg-white/15 hover:text-chrome-foreground"
          />
        )}
      </div>
      {/* The poster cards' hover look, always on behind the face and name. */}
      <div className="relative isolate flex flex-col gap-3 overflow-hidden bg-pulp-red p-4 sm:flex-row sm:items-center lg:min-h-0 lg:flex-1 lg:flex-col lg:justify-center lg:gap-4 lg:text-center">
        {/* Centred on the portrait. */}
        <Sunburst x={88} y={104} className="fill-navy lg:hidden" />
        <Sunburst x="50%" y="40%" className="hidden fill-navy lg:block" />
        <PortraitUpload character={character} onChange={onPortraitChange} />
        <div className="flex min-w-0 flex-col items-start gap-2 lg:items-center">
          <h1
            className={cn(
              "pulp-heading pulp-halo leading-tight tracking-normal wrap-anywhere [--halo:var(--card)]",
              hasLongWord(character.name)
                ? "text-[1.65rem] sm:text-4xl"
                : "text-4xl sm:text-5xl",
            )}
          >
            {character.name}
          </h1>
          {calling && (
            // Said again below, among the fields: here it's the name's caption.
            <p className="pulp-label rounded-xl bg-navy px-3 py-1 wrap-anywhere text-chrome-foreground uppercase ring-4 ring-card">
              {calling}
            </p>
          )}
        </div>
      </div>
      <div className="@container p-4">
        {/* Three in a row only where the longest archetype fits with its pencil. */}
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:@min-[29.5rem]:grid-cols-3">
          <LabeledValue large label="Profesja">
            {character.occupation}
          </LabeledValue>
          <LabeledValue large label="Wiek">
            {character.age}
          </LabeledValue>
          <LabeledValue large label="Płeć">
            {character.sex}
          </LabeledValue>
          <LabeledValue large label="Archetyp">
            {archetype && editable ? (
              <span className="flex items-center gap-1">
                {archetype.name}
                <EditLink
                  of="Archetyp"
                  part="archetype"
                  className="relative top-auto right-auto size-8 shrink-0 translate-y-0 text-navy hover:bg-navy"
                />
              </span>
            ) : editable ? (
              <UpgradeLink part="archetype" inline>
                Wybierz archetyp
              </UpgradeLink>
            ) : (
              archetype?.name
            )}
          </LabeledValue>
          <LabeledValue large label="Miejsce zamieszkania">
            {character.residence}
          </LabeledValue>
          <LabeledValue large label="Miejsce urodzenia">
            {character.birthplace}
          </LabeledValue>
        </dl>
      </div>
    </Card>
  );
}
