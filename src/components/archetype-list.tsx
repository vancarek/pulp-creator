import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CharacteristicKey } from "@/lib/character";
import { ARCHETYPES, type ArchetypeDef } from "@/lib/rules/archetypes";
import {
  characteristicName,
  CHARACTERISTICS,
} from "@/lib/rules/characteristics";
import { cn } from "@/lib/utils";

function Facts({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="pulp-label text-navy uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function ArchetypeCard({
  archetype,
  selected,
  children,
}: {
  archetype: ArchetypeDef;
  selected: boolean;
  children?: ReactNode;
}) {
  const core = archetype.coreOptions.map(characteristicName).join(" lub ");
  return (
    <Card
      className={cn(
        "h-full border-l-8 border-l-pulp-red",
        selected && "ring-3 ring-navy",
      )}
    >
      <CardContent className="flex flex-col gap-3">
        <details className="group">
          <summary className="flex cursor-pointer list-none flex-col items-start gap-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-row sm:justify-between sm:gap-3">
            <span>
              <span className="pulp-heading block text-2xl">
                {archetype.name}
              </span>
              <span className="block text-sm text-muted-foreground">
                {archetype.description}
              </span>
            </span>
            <span className="shrink-0 rounded-md bg-navy px-2 py-1 font-display text-lg leading-none font-bold text-paper">
              {core}
            </span>
          </summary>
          <dl className="mt-3 flex flex-col gap-2 border-t-2 border-dotted border-navy/40 pt-3">
            <Facts label="Cecha podstawowa">
              {archetype.coreOptions.length > 1 ? `do wyboru: ${core}` : core}
            </Facts>
            <Facts label="Umiejętności (100 punktów)">
              {archetype.skillLabels.join(", ")}
            </Facts>
            {archetype.note && <Facts label="Uwaga">{archetype.note}</Facts>}
            <Facts label="Talenty">{archetype.talents}</Facts>
            <Facts label="Sugerowane zawody">
              {archetype.occupations.join(", ")}
            </Facts>
            <Facts label="Sugerowane przymioty">
              {archetype.traits.join(", ")}
            </Facts>
          </dl>
        </details>
        {children}
      </CardContent>
    </Card>
  );
}

/** Every archetype, filterable by core characteristic. */
export function ArchetypeList({
  selectedId,
  actions,
}: {
  selectedId?: string | null;
  /** What goes under each card, e.g. the editor's choose button. */
  actions?: (archetype: ArchetypeDef) => ReactNode;
}) {
  const [core, setCore] = useState<CharacteristicKey | null>(null);
  const shown = core
    ? ARCHETYPES.filter((a) => a.coreOptions.includes(core))
    : ARCHETYPES;
  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Cecha podstawowa"
      >
        <span className="pulp-label text-navy uppercase">Cecha:</span>
        <Button
          size="sm"
          variant={core === null ? "default" : "outline"}
          aria-pressed={core === null}
          onClick={() => setCore(null)}
        >
          Wszystkie
        </Button>
        {CHARACTERISTICS.map((c) => (
          <Button
            key={c.key}
            size="sm"
            variant={core === c.key ? "default" : "outline"}
            aria-pressed={core === c.key}
            onClick={() => setCore(core === c.key ? null : c.key)}
          >
            {c.name}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {shown.length} z {ARCHETYPES.length} archetypów. Kliknij archetyp, żeby
        zobaczyć umiejętności, zawody i przymioty.
      </p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {shown.map((archetype) => (
          <li key={archetype.id}>
            <ArchetypeCard
              archetype={archetype}
              selected={archetype.id === selectedId}
            >
              {actions?.(archetype)}
            </ArchetypeCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
