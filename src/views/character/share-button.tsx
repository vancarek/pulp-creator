import { LinkIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Character } from "@/lib/character";
import { toShareHash } from "@/lib/share-link";

/**
 * Makes the sheet's link and copies it. A changed sheet travels inside the link:
 * the address alone would open the keeper's version elsewhere.
 */
export function ShareButton({
  character,
  changed,
}: {
  character: Character;
  changed: boolean;
}) {
  const [shared, setShared] = useState<{ url: string; copied: boolean }>();

  async function share() {
    const { origin, pathname } = window.location;
    const hash = changed ? await toShareHash(character) : "";
    const url = `${origin}${pathname}${hash}`;
    let copied = true;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      copied = false;
    }
    setShared({ url, copied });
  }

  return (
    <>
      <Button
        variant="accent"
        className="h-11 px-2 max-sm:flex-1"
        onClick={() => void share()}
      >
        <LinkIcon data-icon="inline-start" weight="bold" />
        Kopiuj link
      </Button>
      {shared && (
        <div className="order-first flex basis-full flex-col gap-1">
          <p
            role="status"
            className="pulp-label text-center text-chrome-foreground"
          >
            {shared.copied ? "Link skopiowany" : "Skopiuj link z pola"}
          </p>
          <Input
            readOnly
            className="bg-popover text-popover-foreground"
            aria-label="Link do karty"
            value={shared.url}
            onFocus={(event) => event.target.select()}
          />
        </div>
      )}
    </>
  );
}
