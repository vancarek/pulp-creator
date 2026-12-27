import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
  PrinterIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { CharacterSheet } from "@/components/character-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAsync } from "@/hooks/use-async";
import type { Character } from "@/lib/character";
import { characterStore } from "@/lib/character-store";

export function CharacterView() {
  const { slug = "" } = useParams();
  // Bumped after a reset so the sheet and the button reload.
  const [version, setVersion] = useState(0);
  // The last save from this page, shown without reloading the sheet.
  const [saved, setSaved] = useState<Character | null>(null);
  const character = useAsync(() => characterStore.get(slug), [slug, version]);
  const customized = useAsync(
    () => characterStore.isCustomized(slug),
    [slug, version],
  );

  const loaded = character.status === "ok" ? character.data : null;
  const edited = saved?.slug === slug ? saved : null;
  const shown = edited ?? loaded;

  async function changePortrait(portrait: string | null) {
    if (!shown) return;
    setSaved(await characterStore.save({ ...shown, portrait }));
  }

  async function reset() {
    const ok = window.confirm(
      "Wrócić do wersji od MG? Twoje zmiany w tej postaci znikną z tej przeglądarki.",
    );
    if (!ok) return;
    await characterStore.reset(slug);
    setSaved(null);
    setVersion((n) => n + 1);
  }

  if (character.status === "loading") return <p>Wczytywanie…</p>;
  if (character.status === "error") {
    return <p className="text-destructive">{character.error}</p>;
  }
  if (!shown) return <p>Nie ma postaci „{slug}”.</p>;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-2 max-sm:*:flex-auto max-sm:*:px-2 print:hidden">
        <Link to="edytuj" className={buttonVariants({ variant: "outline" })}>
          <PencilSimpleIcon data-icon="inline-start" weight="bold" />
          Edytuj
        </Link>
        {(edited || (customized.status === "ok" && customized.data)) && (
          <Button variant="outline" onClick={reset}>
            <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
            Wróć do wersji od MG
          </Button>
        )}
        <Button variant="accent" onClick={() => window.print()}>
          <PrinterIcon data-icon="inline-start" weight="bold" />
          Drukuj / PDF
        </Button>
      </div>
      <CharacterSheet character={shown} onPortraitChange={changePortrait} />
    </div>
  );
}
