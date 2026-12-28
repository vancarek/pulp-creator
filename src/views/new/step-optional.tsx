import { Lead, LeadLine } from "@/components/lead";
import type { Character, Weapon } from "@/lib/character";
import { toCharacter } from "@/lib/new-character";

import { BelongingsCards } from "./belongings-cards";
import type { DraftStepProps } from "./step-props";
import { StoryCard } from "./story-card";
import { WeaponsCard } from "./weapons-card";

/** A weapon being written in: its value comes from the skill it is rolled with. */
export type FormWeapon = Omit<Weapon, "skill"> & { skill?: number };

export type OptionalValue = Pick<
  Character,
  "backstory" | "equipment" | "spendingLevel" | "cash" | "assets"
> & { weapons: FormWeapon[] };

export type OptionalProps = {
  value: OptionalValue;
  /** The finished sheet, for the skills' values. */
  card: Character;
  onChange: (patch: Partial<OptionalValue>) => void;
};

export function OptionalLead() {
  return (
    <Lead>
      <LeadLine bold>
        Ten krok jest opcjonalny: możesz go uzupełnić na sesji.
      </LeadLine>
      <LeadLine>
        Uzbrojenie, dobytek i ekwipunek potwierdź z Mistrzem Gry.
      </LeadLine>
    </Lead>
  );
}

export function OptionalCards(props: OptionalProps) {
  return (
    <>
      <WeaponsCard {...props} />
      <StoryCard {...props} />
      <BelongingsCards {...props} />
    </>
  );
}

/** What can wait: all of it can also be filled in at the table. */
export function StepOptional({ draft, dispatch }: DraftStepProps) {
  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <OptionalLead />
      <OptionalCards
        value={draft}
        card={toCharacter(draft)}
        onChange={({ weapons, ...patch }) =>
          dispatch({
            type: "patch",
            patch: {
              ...patch,
              ...(weapons && {
                weapons: weapons.map(({ skillId = "walka-wrecz", ...w }) => ({
                  ...w,
                  skillId,
                })),
              }),
            },
          })
        }
      />
    </div>
  );
}
