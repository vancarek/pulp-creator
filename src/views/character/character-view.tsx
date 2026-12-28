import { Lead } from "@/components/lead";
import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { routes } from "@/app/routes";
import { CharacterSheet } from "@/components/character-sheet";
import { DeleteButton } from "@/components/sheet/delete-button";
import { PdfButton } from "@/components/sheet/pdf-button";
import { ShareButton } from "@/components/sheet/share-button";
import { SheetFooter } from "@/components/sheet/sheet-footer";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAsync } from "@/hooks/use-async";
import type { Character } from "@/lib/character";
import { characterStore } from "@/lib/character-store";
import { newDrafts } from "@/lib/new-character";
import { isPulp } from "@/lib/pulp";
import { fromShareHash, SHARE_PREFIX } from "@/lib/share-link";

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
      <Lead>Podgląd karty z linku, bez portretu i bez możliwości zmian.</Lead>
      <CharacterSheet character={character.data} />
    </div>
  );
}

function OwnSheet({ slug }: { slug: string }) {
  const navigate = useNavigate();
  // Bumped after a reset so the sheet and the button reload.
  const [version, setVersion] = useState(0);
  // The last save from this page, shown without reloading the sheet.
  const [saved, setSaved] = useState<Character | null>(null);
  const character = useAsync(() => characterStore.get(slug), [slug, version]);
  const customized = useAsync(
    () => characterStore.isCustomized(slug),
    [slug, version],
  );

  const local = useAsync(() => characterStore.isLocal(slug), [slug]);
  // Made here: nothing to go back to, and its address alone opens nowhere else.
  const madeHere = local.status === "ok" && local.data;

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

  async function remove() {
    await characterStore.reset(slug);
    await newDrafts.forget(slug);
    await navigate(routes.investigators, { replace: true });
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
    madeHere ||
    edited !== null ||
    (customized.status === "ok" && customized.data);

  return (
    <div className="flex flex-col gap-3">
      <CharacterSheet
        character={shown}
        onPortraitChange={changePortrait}
        baseEditable={characterStore.original(slug) === null}
        below={
          <>
            {changed && !madeHere && (
              <Button className="h-12 px-5 print:hidden" onClick={reset}>
                <ArrowCounterClockwiseIcon
                  data-icon="inline-start"
                  weight="bold"
                />
                Wróć do wersji od MG
              </Button>
            )}
            <ShareButton
              key={shown.updatedAt}
              character={shown}
              changed={changed}
            />
            <PdfButton className="h-12 px-5 print:hidden" />
            {madeHere && <DeleteButton name={shown.name} onDelete={remove} />}
          </>
        }
        actions={
          <>
            {isPulp(shown) ? (
              <Link
                to="edytuj"
                className={buttonVariants({
                  variant: "outline",
                  // On a phone's bar dressed like the editor's "Wstecz"; on
                  // a computer filled, like the buttons beside it.
                  className:
                    "h-12 flex-auto border-2 border-chrome-foreground bg-transparent px-3 text-lg text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground sm:flex-none lg:border-0 lg:bg-primary lg:px-5 lg:text-base lg:hover:bg-primary/85",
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
                    "h-12 flex-auto gap-2 bg-pulp-red px-3 text-xl text-accent-foreground hover:bg-pulp-red hover:brightness-110 sm:flex-none lg:px-6",
                })}
              >
                <span className="pulp-logo text-xl leading-none">
                  <b>C</b>zas <b>n</b>a <b>P</b>ulp!
                </span>
              </Link>
            )}
          </>
        }
      />
    </div>
  );
}
