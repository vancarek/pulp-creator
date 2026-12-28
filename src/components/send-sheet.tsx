import { FilePdfIcon } from "@phosphor-icons/react";

import { CharacterSheet } from "@/components/character-sheet";
import { Lead } from "@/components/lead";
import { ShareButton } from "@/components/sheet/share-button";
import { Button } from "@/components/ui/button";
import type { Character } from "@/lib/character";

/**
 * The end of making or upgrading an investigator: the finished sheet goes to
 * the Game Master. The PDF is the browser's own printing of the sheet.
 */
export function SendSheet({ character }: { character: Character }) {
  return (
    <>
      <div className="flex flex-col items-center gap-4 print:hidden">
        <Lead className="max-w-md text-center text-balance lg:max-w-2xl lg:text-3xl">
          <span className="block">Twój Bohater jest gotowy.</span>
          <span className="block">
            Zapisz kartę jako <b>PDF</b> i wyślij ją <b>Mistrzowi Gry</b>.
          </span>
        </Lead>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Button variant="accent" onClick={() => window.print()}>
            <FilePdfIcon data-icon="inline-start" weight="bold" />
            Zapisz jako PDF
          </Button>
          <ShareButton character={character} changed />
        </div>
      </div>
      {/* Only on paper: what the PDF is made of. */}
      <div className="hidden print:block">
        <CharacterSheet character={character} />
      </div>
    </>
  );
}
