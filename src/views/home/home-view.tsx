import { routes } from "@/app/routes";
import { Portrait } from "@/components/portrait";
import { NAVY_FRAME, PosterCard } from "@/components/poster-card";
import { ViewHeader } from "@/components/view-header";
import { useAsync } from "@/hooks/use-async";
import { characterStore } from "@/lib/character-store";
import { findArchetype } from "@/lib/rules/archetypes";

export function HomeView() {
  const characters = useAsync(() => characterStore.list(), []);

  return (
    <section className="flex flex-col gap-4 max-sm:pb-16">
      <ViewHeader
        backTo={routes.appHome}
        backLabel="Wróć"
        backAtBottom
        titleClassName="text-4xl sm:text-5xl"
      >
        Badacze
      </ViewHeader>
      <p className="text-center text-lg font-semibold">
        Wybierz swoją postać. Zmiany zapisują się tylko w tej przeglądarce;
        oryginał od Strażnika Tajemnic zostaje nietknięty.
      </p>
      {characters.status === "loading" && <p>Wczytywanie…</p>}
      {characters.status === "error" && (
        <p className="text-destructive">{characters.error}</p>
      )}
      {characters.status === "ok" && (
        <ul className="grid gap-4 sm:mx-auto sm:w-full sm:max-w-3xl sm:grid-cols-2">
          {characters.data.map((character) => (
            <li key={character.slug} className="flex">
              <PosterCard
                to={routes.character(character.slug)}
                frame={NAVY_FRAME}
                row
                title={character.name}
                action={[
                  character.occupation,
                  findArchetype(character.archetypeId)?.name,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                medallionClassName="size-24 overflow-hidden"
                medallion={<Portrait character={character} size="sm" />}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
