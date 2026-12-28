import { ImageIcon, TrashIcon } from "@phosphor-icons/react";
import { type ChangeEvent, useState } from "react";

import type { Character } from "@/lib/character";
import { toPortrait } from "@/lib/portrait-image";
import { cn } from "@/lib/utils";

/**
 * The portrait on the sheet, which is also where the player adds and changes it.
 * Without `onChange` (a sheet read from a link) it only shows.
 */
export function PortraitUpload({
  character,
  onChange,
  optional = false,
}: {
  character: Character;
  onChange?: (portrait: string | null) => Promise<void>;
  /** Says on the empty box that it can be left so. */
  optional?: boolean;
}) {
  const [error, setError] = useState(false);
  const own = character.portrait?.startsWith("data:image/")
    ? character.portrait
    : null;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !onChange) return;
    setError(false);
    try {
      await onChange(await toPortrait(file));
    } catch {
      setError(true);
    }
    // So the same file can be picked again.
    input.value = "";
  }

  if (!own && !onChange) return null;

  return (
    // On a computer it takes the height the banner has to give.
    <div className="w-36 shrink-0 lg:flex lg:max-h-60 lg:min-h-0 lg:w-full lg:flex-1 lg:justify-center">
      <div className="group relative h-44 overflow-hidden rounded-lg border-2 border-navy bg-card shadow-[4px_4px_0_var(--navy)] lg:aspect-[4/5] lg:h-full">
        {own && (
          <img
            src={own}
            alt={`Portret: ${character.name}`}
            className="size-full object-cover"
          />
        )}
        {onChange && (
          <label className="absolute inset-0 flex cursor-pointer items-end justify-end p-1.5 has-focus-visible:ring-3 has-focus-visible:ring-ring has-focus-visible:ring-inset print:hidden">
            <span
              className={cn(
                "pulp-label absolute inset-0 grid place-content-center justify-items-center gap-1 text-center",
                own
                  ? "bg-chrome/80 text-chrome-foreground opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden"
                  : "text-navy hover:bg-navy/10",
              )}
            >
              <ImageIcon weight="bold" className="size-9" aria-hidden="true" />
              <span className="leading-tight">
                {own ? "Zmień portret" : "Dodaj portret"}
                {!own && optional && (
                  <>
                    <br />
                    (opcjonalnie)
                  </>
                )}
              </span>
            </span>
            {own && (
              <span className="hidden size-9 place-items-center rounded-full bg-chrome text-chrome-foreground [@media(hover:none)]:grid">
                <ImageIcon
                  weight="bold"
                  className="size-5"
                  aria-hidden="true"
                />
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              aria-label={own ? "Zmień portret" : "Dodaj portret"}
              className="sr-only"
              onChange={upload}
            />
          </label>
        )}
        {own && onChange && (
          <button
            type="button"
            aria-label="Usuń portret"
            onClick={() => void onChange(null)}
            className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-pulp-red text-chrome-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring print:hidden [@media(hover:none)]:opacity-100"
          >
            <TrashIcon weight="bold" className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          Nie udało się wczytać tego pliku.
        </p>
      )}
    </div>
  );
}
