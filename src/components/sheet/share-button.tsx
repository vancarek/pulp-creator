import { LinkIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import type { Character } from "@/lib/character";
import { toShareHash } from "@/lib/share-link";

/**
 * Copies the sheet's link, without a word about it. A changed sheet travels
 * inside the link: the address alone would open the keeper's version elsewhere.
 */
export function ShareButton({
  character,
  changed,
}: {
  character: Character;
  changed: boolean;
}) {
  async function share() {
    const { origin, pathname } = window.location;
    // Offered from the editor and the creator too: the link is always the sheet's.
    const sheet = pathname
      .replace(/\/edytuj$/, "")
      .replace(/\/nowa$/, `/p/${character.slug}`);
    const hash = changed ? await toShareHash(character) : "";
    // A browser may refuse the clipboard; there is nothing to do about it.
    await navigator.clipboard
      .writeText(`${origin}${sheet}${hash}`)
      .catch(() => undefined);
  }

  return (
    <Button
      variant="outline"
      className="h-12 border-2 border-primary px-5 sm:self-center print:hidden"
      onClick={() => void share()}
    >
      <LinkIcon weight="bold" />
      Skopiuj link do karty
    </Button>
  );
}
