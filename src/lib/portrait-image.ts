// The player's own portrait: cropped to the frame on the sheet and shrunk, so
// it fits in the character record on their device.

export const PORTRAIT_WIDTH = 480;
export const PORTRAIT_HEIGHT = 587;

/** The middle part of a picture that has the portrait's shape. */
export function coverCrop(width: number, height: number) {
  const scale = Math.min(width / PORTRAIT_WIDTH, height / PORTRAIT_HEIGHT);
  const sw = PORTRAIT_WIDTH * scale;
  const sh = PORTRAIT_HEIGHT * scale;
  return { sx: (width - sw) / 2, sy: (height - sh) / 2, sw, sh };
}

/** The picture as a JPEG data URL; rejects when the file isn't an image. */
export async function toPortrait(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = PORTRAIT_WIDTH;
  canvas.height = PORTRAIT_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas niedostępny");
  const { sx, sy, sw, sh } = coverCrop(bitmap.width, bitmap.height);
  // JPEG has no transparency: give see-through pictures a paper-white ground.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, PORTRAIT_WIDTH, PORTRAIT_HEIGHT);
  context.drawImage(
    bitmap,
    sx,
    sy,
    sw,
    sh,
    0,
    0,
    PORTRAIT_WIDTH,
    PORTRAIT_HEIGHT,
  );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
