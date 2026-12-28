import { type Icon, LightningIcon, StarIcon } from "@phosphor-icons/react";

import { routes } from "@/app/routes";
import { ChoiceList, ChoiceView } from "@/components/choice-view";
import { NAVY_FRAME, PosterCard, RED_FRAME } from "@/components/poster-card";

type Path = {
  to: string;
  years: string[];
  title: string;
  /** Who the card is for, said under it; "\n" starts a new line. */
  about: string;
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
  years: ["1920", "1937"],
  title: "Powrót bohatera",
  about:
    // The game's name stays on one line.
    "Twoja postać ma już kartę:\nz\u00a0kampanii Zew\u00a0Cthulhu albo z\u00a0tej\u00a0strony.",
  action: "To jeszcze nie koniec!",
  Icon: LightningIcon,
  frame: NAVY_FRAME,
};
const FRESH: Path = {
  to: routes.newCharacter,
  years: ["1937"],
  title: "Nowy bohater",
  about:
    "Twoja postać nie ma jeszcze karty:\nstworzysz ją tutaj krok po kroku.",
  action: "Dołączam do przygody!",
  Icon: StarIcon,
  frame: RED_FRAME,
};

export function StartView() {
  return (
    <ChoiceView title="Kim jesteś?" prompt="Wybierz swoją drogę.">
      <ChoiceList>
        {[RETURNING, FRESH].map((path) => (
          <li key={path.to} className="flex-col gap-3 max-sm:pb-4">
            <PosterCard
              to={path.to}
              frame={path.frame}
              years={path.years}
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
            <p className="px-3 text-center text-xl leading-snug font-medium text-balance whitespace-pre-line sm:text-2xl sm:leading-snug">
              {path.about}
            </p>
          </li>
        ))}
      </ChoiceList>
    </ChoiceView>
  );
}
