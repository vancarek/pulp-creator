import {
  ArrowCounterClockwiseIcon,
  LightningIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { Link, useLocation, useParams } from "react-router";

import { CharacterSheet } from "@/components/character-sheet";
import { SheetFooter } from "@/components/sheet/sheet-footer";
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
  return hash.startsWith(SHARE_PREFIX) ? (
    <SharedSheet hash={hash} />
  ) : (
    <OwnSheet key={slug} slug={slug} />
  );
}

/** A view with nothing to show but why, and the way back. */
function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      {children}
      <SheetFooter />
    </div>
  );
}

/** A sheet someone sent as a link: to look at, not to change. */
function SharedSheet({ hash }: { hash: string }) {
  const character = useAsync(() => fromShareHash(hash), [hash]);

  if (character.status === "loading") {
    return <Notice>Wczytywanie…</Notice>;
  }
  if (character.status !== "ok" || !character.data) {
    return <Notice>Ten link do karty jest uszkodzony.</Notice>;
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="pulp-label text-center text-navy">
        Podgląd karty z linku, bez portretu i bez możliwości zmian.
      </p>
      <CharacterSheet character={character.data} />
    </div>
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

  if (character.status === "loading") {
    return <Notice>Wczytywanie…</Notice>;
  }
  if (character.status === "error") {
    return (
      <Notice>
        <p className="text-destructive">{character.error}</p>
      </Notice>
    );
  }
  if (!shown) return <Notice>Nie ma postaci „{slug}”.</Notice>;

  const changed =
    edited !== null || (customized.status === "ok" && customized.data);

  return (
    <div className="flex flex-col gap-3">
      {changed && (
        <Button
          variant="outline"
          className="self-end print:hidden"
          onClick={reset}
        >
          <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
          Wróć do wersji od MG
        </Button>
      )}
      <CharacterSheet
        character={shown}
        onPortraitChange={changePortrait}
        actions={
          <>
            <ShareButton
              key={shown.updatedAt}
              character={shown}
              changed={changed}
            />
            {isPulp(shown) ? (
              <Link
                to="edytuj"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-12 flex-auto px-3 sm:flex-none",
                })}
              >
                <PencilSimpleIcon weight="bold" />
                Edytuj
              </Link>
            ) : (
              // The page's one big step, dressed like its header.
              <Link
                to="edytuj"
                className={buttonVariants({
                  className:
                    "pulp-cta h-12 flex-auto gap-2 bg-[color-mix(in_oklab,var(--pulp-red)_72%,var(--ink))] px-3 text-lg text-chrome-foreground ring-2 ring-chrome-foreground hover:bg-[color-mix(in_oklab,var(--pulp-red)_72%,var(--ink))] hover:brightness-110 sm:flex-none",
                })}
              >
                <LightningIcon weight="fill" />
                <span>
                  Czas na{" "}
                  <span className="pulp-logo ml-0.5 text-2xl">
                    <b>P</b>ulp!
                  </span>
                </span>
              </Link>
            )}
          </>
        }
      />
    </div>
  );
}
