import { type Icon, LightningIcon, StarIcon } from "@phosphor-icons/react";

import { routes } from "@/app/routes";
import { ChoiceList, ChoiceView } from "@/components/choice-view";
import { NAVY_FRAME, PosterCard, RED_FRAME } from "@/components/poster-card";
import { cn } from "@/lib/utils";

type Path = {
  to: string;
  year: string;
  title: string;
  /** The button's word. */
  action: string;
  Icon: Icon;
  /** The card's colour, and the other card's for the hover. */
  frame: string;
};

// The app's first question: go on with a character there is already, from the
// 1920s or made here, or start fresh.
const RETURNING: Path = {
  to: routes.investigators,
  year: "1920 > 1937",
  title: "Powrót bohatera",
  action: "To jeszcze nie koniec!",
  Icon: LightningIcon,
  frame: NAVY_FRAME,
};
const FRESH: Path = {
  to: routes.newCharacter,
  year: "1937",
  title: "Nowy bohater",
  action: "Dołączam do przygody",
  Icon: StarIcon,
  frame: RED_FRAME,
};

/** A card's title within a sentence, looking as it does on the card. */
function CardName({ of: { title, frame } }: { of: Path }) {
  return (
    <span
      className={cn(
        "pulp-heading pulp-halo text-[1.12em] leading-none whitespace-nowrap text-[var(--frame)]",
        frame,
      )}
    >
      {title}
    </span>
  );
}

export function StartView() {
  return (
    <ChoiceView
      title="Kim jesteś?"
      prompt="Wybierz swoją drogę."
      about={[
        "Masz już postać z kampanii Zew Cthulhu albo stworzoną na tej stronie?",
        <>
          Wybierz <CardName of={RETURNING} />
        </>,
        <>
          Tworzysz nową postać od zera? Wybierz <CardName of={FRESH} />
        </>,
      ]}
    >
      <ChoiceList>
        {[RETURNING, FRESH].map((path) => (
          <li key={path.to}>
            <PosterCard
              to={path.to}
              frame={path.frame}
              year={path.year}
              title={path.title}
              action={path.action}
              medallionClassName="size-16"
              medallion={
                <path.Icon
                  weight="duotone"
                  className="size-9"
                  aria-hidden="true"
                />
              }
            />
          </li>
        ))}
      </ChoiceList>
    </ChoiceView>
  );
}
