import { Lead, LeadLine } from "@/components/lead";

import { BelongingsCards } from "./belongings-cards";
import type { DraftStepProps } from "./step-props";
import { StoryCard } from "./story-card";
import { WeaponsCard } from "./weapons-card";

/** All that can as well be filled in at the table. */
export function StepOptional(props: DraftStepProps) {
  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <LeadLine bold>
          Ten krok jest opcjonalny: możesz go uzupełnić na sesji.
        </LeadLine>
        <LeadLine>
          Uzbrojenie, dobytek i ekwipunek potwierdź z Mistrzem Gry.
        </LeadLine>
      </Lead>
      <WeaponsCard {...props} />
      <StoryCard {...props} />
      <BelongingsCards {...props} />
    </div>
  );
}
