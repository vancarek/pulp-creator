import { routes } from "@/app/routes";
import { ChoiceList, ChoiceView } from "@/components/choice-view";
import { InvestigatorBadge } from "@/components/investigator-badge";
import { NAVY_FRAME, PosterCard } from "@/components/poster-card";
import { useAsync } from "@/hooks/use-async";
import { characterStore } from "@/lib/character-store";
import { findArchetype } from "@/lib/rules/archetypes";

// What each veteran did back then, in turn: the cards shouldn't all say it alike.
const BACK_THEN = ["Dawniej", "Niegdyś", "Ongiś", "Kiedyś"];

// The card asks about today, or answers once there is an archetype.
const NOWADAYS = [
  { word: "Dzisiaj", question: "A dzisiaj?" },
  { word: "Teraz", question: "A teraz?" },
  { word: "Obecnie", question: "A obecnie?" },
  { word: "Dziś", question: "Co dziś?" },
];

export function HomeView() {
  const characters = useAsync(() => characterStore.list(), []);

  return (
    <ChoiceView
      title="Bohaterowie"
      backTo={routes.appHome}
      prompt="Wybierz swoją postać."
      about={[
        "Twoje zmiany zapisują się tylko tutaj: w przeglądarce na tym urządzeniu.",
        "Na innym telefonie czy komputerze ich nie zobaczysz.",
      ]}
    >
      {characters.status === "loading" && <p>Wczytywanie…</p>}
      {characters.status === "error" && (
        <p className="text-destructive">{characters.error}</p>
      )}
      {characters.status === "ok" && (
        <ChoiceList>
          {characters.data.map((character, index) => {
            const nowadays = NOWADAYS[index % NOWADAYS.length];
            const archetype = findArchetype(character.archetypeId);
            return (
              <li key={character.slug}>
                <PosterCard
                  to={routes.character(character.slug)}
                  frame={NAVY_FRAME}
                  row
                  followUp={
                    archetype
                      ? `${nowadays.word} ${archetype.name.toLowerCase()}`
                      : nowadays.question
                  }
                  title={character.name}
                  action={
                    // Only a veteran was anything "back then".
                    character.occupation &&
                    (character.origin === "new"
                      ? character.occupation
                      : `${BACK_THEN[index % BACK_THEN.length]} ${character.occupation.toLowerCase()}`)
                  }
                  medallionClassName="size-20 overflow-hidden lg:size-36 lg:[&_svg]:size-20"
                  medallion={<InvestigatorBadge character={character} />}
                />
              </li>
            );
          })}
        </ChoiceList>
      )}
    </ChoiceView>
  );
}
