import { type Character, parseCharacter } from "./character";

// A sheet carried in its own link, after the `#`, so it never reaches a server:
// until there is a shared repository, that's how changes leave the device.
// The portrait stays behind: a picture doesn't fit in an address.

export const SHARE_PREFIX = "#karta=";

async function pipe(
  bytes: Uint8Array<ArrayBuffer>,
  through: CompressionStream | DecompressionStream,
): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Response(bytes).body!.pipeThrough(through);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function toShareHash(character: Character): Promise<string> {
  const json = JSON.stringify({ ...character, portrait: null });
  const packed = await pipe(
    new TextEncoder().encode(json),
    new CompressionStream("deflate-raw"),
  );
  const base64 = btoa(String.fromCharCode(...packed));
  const safe = base64
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return SHARE_PREFIX + safe;
}

/** The sheet in a link's hash, or null when it can't be read. */
export async function fromShareHash(hash: string): Promise<Character | null> {
  if (!hash.startsWith(SHARE_PREFIX)) return null;
  const safe = hash.slice(SHARE_PREFIX.length);
  try {
    const binary = atob(safe.replace(/-/g, "+").replace(/_/g, "/"));
    const packed = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const bytes = await pipe(packed, new DecompressionStream("deflate-raw"));
    return parseCharacter(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
