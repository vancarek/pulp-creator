import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CharacteristicKey } from "@/lib/character";
import {
  ARCHETYPES,
  archetypesWith,
  type ArchetypeDef,
} from "@/lib/rules/archetypes";
import {
  characteristicName,
  CHARACTERISTICS,
} from "@/lib/rules/characteristics";

function Facts({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="pulp-label text-navy uppercase">{label}</dt>
      <dd className="text-lg leading-snug font-medium">{children}</dd>
    </div>
  );
}

const coreNames = (archetype: ArchetypeDef) =>
  archetype.coreOptions.map(characteristicName).join(" lub ");

/** What the book says about playing the archetype, past its description. */
export function ArchetypeFacts({ archetype }: { archetype: ArchetypeDef }) {
  const core = coreNames(archetype);
  return (
    <dl className="flex flex-col gap-2">
      <Facts label="Cecha główna">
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
      <Facts label="Sugerowane przymioty">{archetype.traits.join(", ")}</Facts>
    </dl>
  );
}

export function CoreFilter({
  value,
  onChange,
}: {
  value: CharacteristicKey | null;
  onChange: (core: CharacteristicKey | null) => void;
}) {
  return (
    <div
      className="flex flex-wrap justify-center gap-2"
      role="group"
      aria-label="Cecha główna"
    >
      <span className="pulp-label w-full text-center text-xl text-navy uppercase">
        Cecha główna
      </span>
      <Button
        size="sm"
        variant={value === null ? "default" : "outline"}
        aria-pressed={value === null}
        onClick={() => onChange(null)}
      >
        Wszystkie
      </Button>
      {CHARACTERISTICS.map((c) => (
        <Button
          key={c.key}
          size="sm"
          variant={value === c.key ? "default" : "outline"}
          aria-pressed={value === c.key}
          onClick={() => onChange(value === c.key ? null : c.key)}
        >
          {c.name}
        </Button>
      ))}
    </div>
  );
}

function ArchetypeCard({ archetype }: { archetype: ArchetypeDef }) {
  return (
    <Card className="h-full border-l-8 border-l-pulp-red">
      <CardContent>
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
              {coreNames(archetype)}
            </span>
          </summary>
          <div className="mt-3 border-t-2 border-dotted border-navy/40 pt-3">
            <ArchetypeFacts archetype={archetype} />
          </div>
        </details>
      </CardContent>
    </Card>
  );
}

/** Every archetype, filterable by core characteristic. */
export function ArchetypeList() {
  const [core, setCore] = useState<CharacteristicKey | null>(null);
  const shown = archetypesWith(core);
  return (
    <div className="flex flex-col gap-3">
      <CoreFilter value={core} onChange={setCore} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {shown.length} z {ARCHETYPES.length} archetypów. Kliknij archetyp, żeby
        zobaczyć umiejętności, zawody i przymioty.
      </p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {shown.map((archetype) => (
          <li key={archetype.id}>
            <ArchetypeCard archetype={archetype} />
          </li>
        ))}
      </ul>
    </div>
  );
}
