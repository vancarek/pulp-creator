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
    const hash = changed ? await toShareHash(character) : "";
    // A browser may refuse the clipboard; there is nothing to do about it.
    await navigator.clipboard
      .writeText(`${origin}${pathname}${hash}`)
      .catch(() => undefined);
  }

  return (
    <Button
      variant="outline"
      className="h-12 border-2 border-chrome-foreground bg-transparent px-4 text-chrome-foreground hover:bg-chrome-foreground/15 hover:text-chrome-foreground"
      onClick={() => void share()}
    >
      <LinkIcon weight="bold" />
      Link
    </Button>
  );
}
