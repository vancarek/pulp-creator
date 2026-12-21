import { useState } from "react";

import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import type { CharacteristicKey } from "@/lib/character";
import { ARCHETYPES, type ArchetypeDef } from "@/lib/rules/archetypes";
import {
  characteristicName,
  CHARACTERISTICS,
} from "@/lib/rules/characteristics";
import { TALENT_CATEGORIES, TALENTS } from "@/lib/rules/talents";

function Facts({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="pulp-label text-navy uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function ArchetypeCard({ archetype }: { archetype: ArchetypeDef }) {
  const core = archetype.coreOptions.map(characteristicName).join(" lub ");
  return (
    <Card className="border-l-8 border-l-pulp-red">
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
      </CardContent>
    </Card>
  );
}

function Archetypes() {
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
            <ArchetypeCard archetype={archetype} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Talents() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground">
        Bohater zaczyna z dwoma talentami: wybranymi albo wylosowanymi (1K4
        wybiera tabelę, 1K10 talent). Krótkie opisy własnymi słowami, pełne
        zasady są w podręczniku.
      </p>
      {TALENT_CATEGORIES.map((category) => (
        <section key={category.id} className="flex flex-col gap-3">
          <SectionHeading>
            {`Talenty ${category.label.toLowerCase()}`}
          </SectionHeading>
          <p className="text-center text-sm text-muted-foreground">
            Tabela {category.table}, rzut 1K10
          </p>
          <Card>
            <CardContent>
              <ul className="divide-y divide-navy/20">
                {TALENTS.filter((t) => t.category === category.id).map((t) => (
                  <li key={t.id} className="flex gap-3 py-2">
                    <span className="w-7 shrink-0 text-right font-display text-xl font-bold text-pulp-red tabular-nums">
                      {t.roll}
                    </span>
                    <span>
                      <span className="pulp-label block text-lg">{t.name}</span>
                      <span className="text-sm">{t.summary}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      ))}
    </div>
  );
}

export function ReferenceView() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading as="h1">Archetypy i talenty</SectionHeading>
      <p className="text-center text-muted-foreground">
        Ściąga do tworzenia i konwersji bohaterów Pulp Cthulhu.
      </p>
      <Tabs defaultValue="archetypy">
        <TabsList>
          <TabsIndicator />
          <TabsTrigger value="archetypy">
            Archetypy ({ARCHETYPES.length})
          </TabsTrigger>
          <TabsTrigger value="talenty">Talenty ({TALENTS.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="archetypy">
          <Archetypes />
        </TabsContent>
        <TabsContent value="talenty">
          <Talents />
        </TabsContent>
      </Tabs>
    </section>
  );
}
