import { ArchetypeList } from "@/components/archetype-list";
import { SectionHeading } from "@/components/section-heading";
import { TalentList } from "@/components/talent-list";
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ARCHETYPES } from "@/lib/rules/archetypes";
import { TALENTS } from "@/lib/rules/talents";

function Talents() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground">
        Bohater zaczyna z dwoma talentami: wybranymi albo wylosowanymi (1K4
        wybiera tabelę, 1K10 talent). Krótkie opisy własnymi słowami, pełne
        zasady są w podręczniku.
      </p>
      <TalentList />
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
          <ArchetypeList />
        </TabsContent>
        <TabsContent value="talenty">
          <Talents />
        </TabsContent>
      </Tabs>
    </section>
  );
}
