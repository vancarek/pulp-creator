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
        "shrink-0 overflow-hidden border-2 border-navy",
        size === "lg"
          ? "h-44 w-36 rounded-lg shadow-[4px_4px_0_var(--navy)]"
          : "h-20 w-16 rounded-md",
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
