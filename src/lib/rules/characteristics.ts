import type { CharacteristicKey } from "../character";

export const CHARACTERISTICS: { key: CharacteristicKey; name: string }[] = [
  { key: "S", name: "Siła" },
  { key: "ZR", name: "Zręczność" },
  { key: "MOC", name: "Moc" },
  { key: "KON", name: "Kondycja" },
  { key: "WYG", name: "Wygląd" },
  { key: "WYK", name: "Wykształcenie" },
  { key: "BC", name: "Budowa Ciała" },
  { key: "INT", name: "Inteligencja" },
];

const NAMES = Object.fromEntries(CHARACTERISTICS.map((c) => [c.key, c.name]));

/** The full name of a characteristic ("KON" → "Kondycja"). */
export const characteristicName = (key: CharacteristicKey) => NAMES[key];
