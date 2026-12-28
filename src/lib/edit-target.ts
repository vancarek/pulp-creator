/**
 * A part of the sheet as its edit button names it. Each kind of character has
 * its own steps for changing them, so the creator says which step that is.
 */
export type SheetPart =
  | "identity"
  | "characteristics"
  | "skills"
  | "optional"
  | "archetype"
  | "talents";

/** Where an edit button leads: passed along with the address, not in it. */
export type EditTarget = {
  part: SheetPart;
  /** The card's id on a step that has several. */
  card?: OptionalCard;
};

/** The optional step's cards, by their ids. */
export type OptionalCard = "uzbrojenie" | "historia" | "dobytek" | "ekwipunek";
