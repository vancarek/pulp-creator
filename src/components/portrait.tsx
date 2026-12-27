import placeholder from "@/assets/portrait-placeholder.webp";
import type { Character } from "@/lib/character";
import { cn } from "@/lib/utils";

/** The player's own portrait, or the silhouette until they add one. */
export function Portrait({
  character,
  size,
}: {
  character: Character;
  size: "sm" | "lg";
}) {
  const own = character.portrait?.startsWith("data:image/")
    ? character.portrait
    : null;
  return (
    <div
      className={cn(
        "overflow-hidden",
        // "sm" fills whatever frames it, such as a round medallion.
        size === "lg"
          ? "h-44 w-36 shrink-0 rounded-lg border-2 border-navy shadow-[4px_4px_0_var(--navy)]"
          : "size-full rounded-full",
      )}
    >
      <img
        src={own ?? placeholder}
        alt={own ? `Portret: ${character.name}` : ""}
        className="size-full object-cover"
      />
    </div>
  );
}
