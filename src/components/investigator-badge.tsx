import { DetectiveIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { ComponentType } from "react";

import { AmuletIcon, PyramidIcon, TrumpetIcon } from "@/components/relic-icons";
import type { Character } from "@/lib/character";

// Each veteran's keepsake; anyone else is just an investigator.
const KEEPSAKES: Record<string, ComponentType<{ className?: string }>> = {
  "allan-cooper": AmuletIcon,
  "dave-fitch": TrumpetIcon,
  "harvey-smith": PyramidIcon,
  "lawrence-oneal": (props) => (
    <MagnifyingGlassIcon weight="duotone" {...props} />
  ),
};

/** The medallion on an investigator's card: their portrait, or a keepsake. */
export function InvestigatorBadge({ character }: { character: Character }) {
  if (character.portrait?.startsWith("data:image/")) {
    return (
      <img
        src={character.portrait}
        alt=""
        className="size-full rounded-full object-cover"
      />
    );
  }
  const Keepsake = KEEPSAKES[character.slug];
  return Keepsake ? (
    <Keepsake className="size-11" />
  ) : (
    <DetectiveIcon weight="duotone" className="size-11" aria-hidden="true" />
  );
}
