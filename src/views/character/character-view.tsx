import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router";

import { routes } from "@/app/routes";
import { BackLink } from "@/components/back-link";
import { CharacterSheet } from "@/components/character-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAsync } from "@/hooks/use-async";
import type { Character } from "@/lib/character";
import { characterStore } from "@/lib/character-store";
import { isPulp } from "@/lib/pulp";
import { fromShareHash, SHARE_PREFIX } from "@/lib/share-link";

import { ShareButton } from "./share-button";

export function CharacterView() {
  const { slug = "" } = useParams();
  const { hash } = useLocation();
  return (
    <section className="flex flex-col gap-3 max-sm:pb-16">
      <BackLink to={routes.investigators} label="Wróć" atBottom />
      {hash.startsWith(SHARE_PREFIX) ? (
        <SharedSheet hash={hash} />
      ) : (
        <OwnSheet key={slug} slug={slug} />
      )}
    </section>
  );
}

/** A sheet someone sent as a link: to look at, not to change. */
function SharedSheet({ hash }: { hash: string }) {
  const character = useAsync(() => fromShareHash(hash), [hash]);

  if (character.status === "loading") return <p>Wczytywanie…</p>;
  if (character.status !== "ok" || !character.data) {
    return <p>Ten link do karty jest uszkodzony.</p>;
  }
  return (
    <>
      <p className="pulp-label text-center text-navy">
        Podgląd karty z linku, bez portretu i bez możliwości zmian.
      </p>
      <CharacterSheet character={character.data} />
    </>
  );
}

function OwnSheet({ slug }: { slug: string }) {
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

  const changed =
    edited !== null || (customized.status === "ok" && customized.data);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-2 max-sm:*:flex-auto max-sm:*:px-2 print:hidden">
        <Link to="edytuj" className={buttonVariants({ variant: "outline" })}>
          <PencilSimpleIcon data-icon="inline-start" weight="bold" />
          {isPulp(shown) ? "Edytuj" : "Przejdź do Pulpa"}
        </Link>
        {changed && (
          <Button variant="outline" onClick={reset}>
            <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
            Wróć do wersji od MG
          </Button>
        )}
        <ShareButton
          key={shown.updatedAt}
          character={shown}
          changed={changed}
        />
      </div>
      <CharacterSheet character={shown} onPortraitChange={changePortrait} />
    </div>
  );
}
