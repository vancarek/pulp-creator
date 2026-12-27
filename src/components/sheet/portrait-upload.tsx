import { CameraIcon, TrashIcon } from "@phosphor-icons/react";
import { type ChangeEvent, useState } from "react";

import { Portrait } from "@/components/portrait";
import type { Character } from "@/lib/character";
import { toPortrait } from "@/lib/portrait-image";

/**
 * The portrait on the sheet, which is also where the player changes it: the
 * upload shows on hover, and as a small badge where there is no hover.
 */
export function PortraitUpload({
  character,
  onChange,
}: {
  character: Character;
  onChange: (portrait: string | null) => Promise<void>;
}) {
  const [error, setError] = useState(false);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError(false);
    try {
      await onChange(await toPortrait(file));
    } catch {
      setError(true);
    }
    // So the same file can be picked again.
    input.value = "";
  }

  return (
    <div className="w-36 shrink-0">
      <div className="group relative">
        <Portrait character={character} size="lg" />
        <label className="absolute inset-0 flex cursor-pointer items-end justify-end rounded-lg p-1.5 has-focus-visible:ring-3 has-focus-visible:ring-ring print:hidden">
          <span className="pulp-label absolute inset-0 grid place-content-center justify-items-center gap-1 rounded-lg bg-chrome/80 text-center text-chrome-foreground opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden">
            <CameraIcon weight="bold" className="size-7" aria-hidden="true" />
            Wgraj portret
          </span>
          <span className="hidden size-9 place-items-center rounded-full bg-chrome text-chrome-foreground [@media(hover:none)]:grid">
            <CameraIcon weight="bold" className="size-5" aria-hidden="true" />
          </span>
          <input
            type="file"
            accept="image/*"
            aria-label="Wgraj portret"
            className="sr-only"
            onChange={upload}
          />
        </label>
        {character.portrait && (
          <button
            type="button"
            aria-label="Usuń portret"
            onClick={() => void onChange(null)}
            className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-chrome text-chrome-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring print:hidden [@media(hover:none)]:opacity-100"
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
